import { z } from "zod";
import { nailSets } from "@/data/anvera-nails";

export const bagStorageKey = "anvera-nails-bag-v1";
export type Bag = Record<string, number>;

export function readBag(): Bag {
  try {
    const saved = JSON.parse(localStorage.getItem(bagStorageKey) || "{}");
    const bag: Bag = {};
    for (const { id } of nailSets) {
      const quantity = saved?.[id];
      if (Number.isInteger(quantity) && quantity > 0 && quantity <= 99) bag[id] = quantity;
    }
    return bag;
  } catch {
    return {};
  }
}

export function orderItems(bag: Bag) {
  return nailSets.filter(p => bag[p.id]).map(p => ({
    id: p.id, name: p.name, quantity: bag[p.id], price: p.price, photo: p.photos[0].file,
  }));
}

export function orderSubtotal(items: ReturnType<typeof orderItems>) {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

export const states = [
  "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar",
  "Chandigarh", "Chhattisgarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa",
  "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka",
  "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya",
  "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu",
  "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
] as const;

export const addressSchema = z.object({
  name: z.string().trim().min(2, "Enter the recipient’s name.").max(90),
  phone: z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number."),
  line: z.string().trim().min(5, "Enter your house number and street.").max(160),
  locality: z.string().trim().min(2, "Enter your area or locality.").max(100),
  landmark: z.string().trim().max(100),
  city: z.string().trim().min(2, "Enter a city or town.").max(80),
  state: z.enum(states, { error: "Select your state or union territory." }),
  pin: z.string().trim().regex(/^[1-9]\d{5}$/, "Enter a valid 6-digit PIN code."),
});
export type Address = z.infer<typeof addressSchema>;
export const stages = ["Received", "Confirmed", "Packed", "Shipped", "Delivered"] as const;
export const reasons = ["Cancel before dispatch", "Damaged or defective set", "Wrong or missing item", "Delivery issue", "Payment issue", "Other"] as const;
export const decisions = ["Requested", "Approved", "Declined", "Refund issued", "Resolved"] as const;
export type Claim = {
  reason: string;
  details: string;
  status: typeof decisions[number];
  date: string;
  reply?: string;
};
export type Order = {
  id: string;
  items: ReturnType<typeof orderItems>;
  address: Address;
  notes: string;
  subtotal: number; // After any offer, before shipping
  promotion?: string | null;
  shipping: number | null;
  paid: boolean;
  gateway_mode: "live" | "test" | null;
  gateway_order: string | null;
  gateway_payment: string | null;
  paid_at: string | null;
  refunded_paise: number;
  status: typeof stages[number] | "Cancelled";
  carrier: string | null;
  tracking: string | null;
  history: { status: string; date: string }[];
  claim: Claim | null;
  created_at: string;
  revision: number;
  email?: string;
};
export type Customer = { name: string; email: string; address: Address | null };
export type PaymentConfig = { mode: "test" | "live"; shipping: number | null };
export type Account = { customer: Customer | null; orders: Order[]; staff: boolean; designs?: CustomNails[]; payment?: PaymentConfig | null };
export const designStages = ["New", "Contacted", "Designing", "Completed", "Closed"] as const;
export type CustomNails = {
  id: string;
  name: string;
  phone: string;
  preferences: string;
  has_outfit: boolean;
  status: typeof designStages[number];
  revision: number;
  created_at: string;
};
export function orderDate(value: string) {
  return new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
}
