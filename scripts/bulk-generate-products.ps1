param(
  [int]$count = 25,
  [switch]$clean
)

if ($clean) {
  Write-Host "`n🗑️ Cleaning up all generated test products in WooCommerce..." -ForegroundColor Yellow
  try {
    $res = Invoke-RestMethod -Uri "http://bayline-supply.local/wp-json/bayline/v1/cleanup-test-products" -Method Post
    Write-Host "✅ $($res.message)`n" -ForegroundColor Green
  } catch {
    Write-Host "❌ Error: $($_.Exception.Message)`n" -ForegroundColor Red
  }
  return
}

Write-Host "`n⚡ Generating $count commercial B2B products across all categories..." -ForegroundColor Cyan

$body = @{ count = $count } | ConvertTo-Json

try {
  $res = Invoke-RestMethod -Uri "http://bayline-supply.local/wp-json/bayline/v1/generate-bulk-products" -Method Post -Body $body -ContentType "application/json"
  
  if ($res.success) {
    Write-Host "✅ $($res.message)" -ForegroundColor Green
    Write-Host "------------------------------------------------------------------" -ForegroundColor Gray
    Write-Host "Sample Products Generated in this Batch:" -ForegroundColor Yellow
    foreach ($item in $res.sample) {
      Write-Host "  • [$($item.sku)] $($item.name) - `$$($item.price) ($($item.category))" -ForegroundColor White
    }
    Write-Host "------------------------------------------------------------------" -ForegroundColor Gray
    Write-Host "🛒 View Live Shop Catalog:  https://bayline-supply-frontend.vercel.app/shop" -ForegroundColor Cyan
    Write-Host "🛠️ Open WP-Admin Generator: http://bayline-supply.local/wp-admin/edit.php?post_type=product&page=bayline-bulk-generator" -ForegroundColor Gray
    Write-Host ""
  }
} catch {
  Write-Host "❌ Error generating products: $($_.Exception.Message)`n" -ForegroundColor Red
}
