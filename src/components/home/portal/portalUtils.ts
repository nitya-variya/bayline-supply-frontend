import type { AccountTier, OrderCalculationSummary, OrderItem, ProductCatalogItem } from "./types";

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function parseOrderInput(
  rawText: string,
  catalog: Record<string, ProductCatalogItem>,
  tier: AccountTier
): OrderItem[] {
  const lines = rawText.split("\n");
  const items: OrderItem[] = [];

  lines.forEach((line, index) => {
    const trimmed = line.trim();
    if (!trimmed) return;

    // Support formats: "BL-BRK-1042, 4" or "BL-BRK-1042 4" or "BL-BRK-1042 x 4" or "BL-BRK-1042: 4"
    const match = trimmed.match(/^([A-Za-z0-9-]+)[,\s:xX]+(\d+)$/);

    if (match) {
      const sku = match[1].toUpperCase();
      const qty = parseInt(match[2], 10);
      const product = catalog[sku];

      if (product) {
        const unitPrice = +(product.listPrice * tier.multiplier).toFixed(2);
        const lineTotal = +(unitPrice * qty).toFixed(2);

        items.push({
          id: `${sku}-${index}`,
          sku: product.sku,
          name: product.name,
          qty: qty > 0 ? qty : 1,
          listUnitPrice: product.listPrice,
          unitPrice,
          lineTotal,
          stockStatus: product.stockStatus,
          inStock: product.inStock,
          isValid: true,
        });
      } else {
        // Unknown SKU in catalog: fallback with synthetic placeholder item
        const fallbackPrice = 45.0;
        const unitPrice = +(fallbackPrice * tier.multiplier).toFixed(2);
        items.push({
          id: `${sku}-${index}`,
          sku,
          name: `Custom Part (${sku})`,
          qty: qty > 0 ? qty : 1,
          listUnitPrice: fallbackPrice,
          unitPrice,
          lineTotal: +(unitPrice * qty).toFixed(2),
          stockStatus: "IN STOCK · DALLAS HUB",
          inStock: true,
          isValid: true,
        });
      }
    } else {
      // Just a SKU with implicit qty 1 or free text
      const sku = trimmed.replace(/[^A-Za-z0-9-]/g, "").toUpperCase();
      const product = catalog[sku];
      if (product) {
        const unitPrice = +(product.listPrice * tier.multiplier).toFixed(2);
        items.push({
          id: `${sku}-${index}`,
          sku: product.sku,
          name: product.name,
          qty: 1,
          listUnitPrice: product.listPrice,
          unitPrice,
          lineTotal: unitPrice,
          stockStatus: product.stockStatus,
          inStock: product.inStock,
          isValid: true,
        });
      }
    }
  });

  return items;
}

export function calculateOrderSummary(
  items: OrderItem[],
  tier: AccountTier
): OrderCalculationSummary {
  const totalUnits = items.reduce((acc, item) => acc + item.qty, 0);
  const itemCount = items.length;
  const listSubtotal = items.reduce(
    (acc, item) => acc + +(item.listUnitPrice * item.qty).toFixed(2),
    0
  );
  const subtotal = items.reduce((acc, item) => acc + item.lineTotal, 0);
  const grandTotal = subtotal;
  const discountAmount = +(listSubtotal - grandTotal).toFixed(2);
  const discountPercent = tier.discount * 100;

  return {
    totalUnits,
    itemCount,
    listSubtotal: +listSubtotal.toFixed(2),
    subtotal: +subtotal.toFixed(2),
    discountAmount: discountAmount > 0 ? discountAmount : 0,
    discountPercent,
    grandTotal: +grandTotal.toFixed(2),
  };
}

export function serializeItemsToText(items: OrderItem[]): string {
  return items.map((item) => `${item.sku}, ${item.qty}`).join("\n");
}
