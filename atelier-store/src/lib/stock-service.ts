import { db } from '@/db/db';
import { stock as stockTable, products as productsTable } from '@/db/schema';
import { eq, sql } from 'drizzle-orm';

export const MAX_STOCK = 1_000_000;
export const LOW_STOCK_DEFAULT = 10;

export function validateQuantity(q: unknown): q is number {
  return typeof q === 'number' && Number.isInteger(q) && q >= 0 && q <= MAX_STOCK;
}

export function isUuid(id: unknown): id is string {
  return (
    typeof id === 'string' &&
    id.length === 36 &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
  );
}

export async function upsertStock(productId: string, quantity: number) {
  // Ensure product exists
  const [product] = await db
    .select({ id: productsTable.id })
    .from(productsTable)
    .where(eq(productsTable.id, productId))
    .limit(1);
  if (!product) throw new Error('Product not found');

  await db
    .insert(stockTable)
    .values({ productId, quantity, updatedAt: new Date() })
    .onConflictDoUpdate({
      target: stockTable.productId,
      set: { quantity, updatedAt: new Date() },
    });
  return { productId, quantity };
}

export async function decrementStock(productId: string, amount: number): Promise<boolean> {
  if (amount <= 0) return true;
  const result = await db
    .update(stockTable)
    .set({ quantity: sql`${stockTable.quantity} - ${amount}`, updatedAt: new Date() })
    .where(sql`${stockTable.productId} = ${productId} AND ${stockTable.quantity} >= ${amount}`)
    .returning({ productId: stockTable.productId });
  return result.length > 0;
}

export async function getStockQuantity(productId: string): Promise<number> {
  const [row] = await db
    .select({ quantity: stockTable.quantity })
    .from(stockTable)
    .where(eq(stockTable.productId, productId))
    .limit(1);
  return row?.quantity ?? 0;
}