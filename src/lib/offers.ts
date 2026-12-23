export const welcome = "ANVERA5";

// These are future catalogue prices, never a claim about prior sales.
export const regularPrices: Record<number, number> = {499: 713, 699: 999, 799: 1142};

export function offer(items: {price: number; quantity: number}[], coupon = "") {
  const count = items.reduce((n, item) => n + item.quantity, 0);
  const gross = items.reduce((n, item) => n + item.price * item.quantity, 0);
  const percent = count >= 3 ? 20 : count === 2 ? 10 : count && coupon === welcome ? 5 : 0;
  const discount = Math.round(gross * percent / 100);
  const promotion = percent === 5 ? welcome : percent ? "Bundle " + percent + "%" : null;
  return { gross, count, percent, discount, promotion, subtotal: gross - discount };
}

export function welcomeAvailable(orders: {
  gateway_mode: string | null; paid: boolean; promotion?: string | null; status: string; gateway_order: string | null;
}[], mode: string | null) {
  return !orders.some(order => (order.gateway_mode === null || order.gateway_mode === mode) &&
    (order.paid || (order.promotion === welcome && !!order.gateway_order && order.status !== "Cancelled")));
}
