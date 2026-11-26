import { z } from "zod";

export const cartCookie = "autovault_cart";
export const maxCartLines = 20;
export const maxCartQuantity = 25;
export const cartSku = z.string().trim().min(1).max(64).regex(/^[A-Za-z0-9._-]+$/);
const line = z.object({ sku: cartSku, quantity: z.number().int().min(1).max(maxCartQuantity) });
const linesSchema = z.array(line).max(maxCartLines);
export type CartLine = z.infer<typeof line>;

export function readCartCookie(raw: string | undefined): CartLine[] {
  if (!raw || raw.length > 3500) return [];
  try {
    const parsed = linesSchema.safeParse(JSON.parse(raw));
    if (parsed.success && new Set(parsed.data.map(({ sku }) => sku)).size === parsed.data.length) return parsed.data;
  } catch {
    // A malformed browser cookie is treated as an empty cart.
  }
  return [];
}

export function setCartLine(lines: CartLine[], sku: string, quantity: number): CartLine[] | null {
  if (quantity === 0) return lines.filter((item) => item.sku !== sku);
  const validated = line.safeParse({ sku, quantity });
  if (!validated.success) return null;
  if (lines.some((item) => item.sku === sku)) {
    return lines.map((item) => item.sku === sku ? validated.data : item);
  }
  return lines.length < maxCartLines ? [...lines, validated.data] : null;
}
