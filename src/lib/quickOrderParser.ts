import type { Product } from "@/data/products";

export interface ParsedBulkLine {
  lineNumber: number;
  rawLine: string;
  skuInput: string;
  qty: number;
  product: Product | null;
  status: "matched" | "not_found" | "invalid_format";
}

/**
 * Normalizes a SKU string for case-insensitive exact lookups.
 */
export function normalizeSku(value: string): string {
  return value.trim().toUpperCase();
}

/**
 * Builds an uppercase SKU lookup Map from the active WooCommerce + fallback catalog.
 */
export function buildSkuLookupMap(products: Product[]): Map<string, Product> {
  const map = new Map<string, Product>();
  for (const product of products) {
    if (product.sku) {
      map.set(normalizeSku(product.sku), product);
    }
  }
  return map;
}

/**
 * Parses pasted lines or CSV rows ("SKU, Qty", "SKU Qty", "SKU x Qty", "SKU: Qty", or "SKU").
 */
export function parseBulkOrderText(
  rawText: string,
  skuMap: Map<string, Product>
): ParsedBulkLine[] {
  const lines = rawText.split(/\r?\n/);
  const results: ParsedBulkLine[] = [];

  lines.forEach((rawLine, idx) => {
    const trimmed = rawLine.trim();
    if (!trimmed) return;

    // Skip common CSV header rows automatically
    if (idx === 0 && /^sku[\s,;]+(qty|quantity)/i.test(trimmed)) {
      return;
    }

    // Match "SKU, 4", "SKU;4", "SKU 4", "SKU x 4", "SKU x4", or "SKU: 4"
    const pairMatch = trimmed.match(
      /^([A-Za-z0-9._-]+)(?:[\s,;:\t]+[xX]\s*|[\s,;:\t]+|[xX]\s*)(\d+)$/
    );
    if (pairMatch) {
      const skuInput = normalizeSku(pairMatch[1]);
      const parsedQty = Math.max(1, parseInt(pairMatch[2], 10));
      const matchedProduct = skuMap.get(skuInput) || null;
      const effectiveQty = matchedProduct
        ? Math.max(matchedProduct.moq || 1, parsedQty)
        : parsedQty;

      results.push({
        lineNumber: idx + 1,
        rawLine: trimmed,
        skuInput,
        qty: effectiveQty,
        product: matchedProduct,
        status: matchedProduct ? "matched" : "not_found",
      });
      return;
    }

    // Single SKU without explicit qty defaults to MOQ (or 1)
    const singleMatch = trimmed.match(/^([A-Za-z0-9._-]+)$/);
    if (singleMatch) {
      const skuInput = normalizeSku(singleMatch[1]);
      const matchedProduct = skuMap.get(skuInput) || null;

      results.push({
        lineNumber: idx + 1,
        rawLine: trimmed,
        skuInput,
        qty: matchedProduct ? Math.max(1, matchedProduct.moq || 1) : 1,
        product: matchedProduct,
        status: matchedProduct ? "matched" : "not_found",
      });
      return;
    }

    results.push({
      lineNumber: idx + 1,
      rawLine: trimmed,
      skuInput: trimmed,
      qty: 0,
      product: null,
      status: "invalid_format",
    });
  });

  return results;
}
