param(
  [string]$category = "",
  [string]$name = "",
  [double]$price = 0,
  [string]$brand = "",
  [string]$sku = ""
)

$body = @{}
if ($category) { $body.category = $category }
if ($name) { $body.name = $name }
if ($price -gt 0) { $body.price = $price }
if ($brand) { $body.brand = $brand }
if ($sku) { $body.sku = $sku }

Write-Host "`n⚡ Creating B2B Test Product in WooCommerce..." -ForegroundColor Cyan

try {
  $jsonBody = if ($body.Count -gt 0) { $body | ConvertTo-Json } else { "{}" }
  $res = Invoke-RestMethod -Uri "http://bayline-supply.local/wp-json/bayline/v1/generate-test-product" -Method Post -Body $jsonBody -ContentType "application/json"
  
  if ($res.success) {
    Write-Host "✅ Test Product Created Successfully!" -ForegroundColor Green
    Write-Host "--------------------------------------------------------" -ForegroundColor Gray
    if ($res.sample -and $res.sample.Count -gt 0) {
      $p = $res.sample[0]
      Write-Host "ID:           $($p.id)" -ForegroundColor White
      Write-Host "Name:         $($p.name)" -ForegroundColor Yellow
      Write-Host "SKU:          $($p.sku)" -ForegroundColor Cyan
      Write-Host "Brand:        $($p.brand)" -ForegroundColor White
      Write-Host "Category:     $($p.category)" -ForegroundColor White
      Write-Host "List Price:   `$$($p.price) (Guest Catalog)" -ForegroundColor Green
      Write-Host "Stock:        $($p.stock) units in stock" -ForegroundColor White
      Write-Host "Image:        $($p.image)" -ForegroundColor Cyan
    }
    Write-Host "--------------------------------------------------------" -ForegroundColor Gray
    Write-Host "🛒 View Live Shop Catalog: https://bayline-supply-frontend.vercel.app/shop" -ForegroundColor Cyan
    Write-Host ""
  }
} catch {
  Write-Host "❌ Error creating test product: $($_.Exception.Message)" -ForegroundColor Red
}
