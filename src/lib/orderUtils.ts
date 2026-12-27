import { promises as fs } from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { PRODUCTS, SIGNATURE_COFFEES } from "@/data/coffeeData";

export type DeliveryMethodId = "standard" | "express" | "pickup";
export type PaymentMethodId = "phonepe" | "navi" | "cod" | "razorpay";
export type OrderStatus =
  | "pending_verification"
  | "pending_payment"
  | "confirmed_cod"
  | "paid";

export interface OrderLineInput {
  key: string;
  productId: string;
  type: "signature" | "product";
  weight?: string;
  grind?: string;
  quantity: number;
}

export interface ShippingDetails {
  fullName: string;
  phone: string;
  email: string;
  addressLine: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
}

export interface ResolvedOrderLine {
  key: string;
  name: string;
  variant: string;
  unitPriceInr: number;
  quantity: number;
  lineTotalInr: number;
}

export interface StoredOrder {
  orderId: string;
  createdAt: string;
  status: OrderStatus;
  paymentMethod: PaymentMethodId;
  deliveryMethod: DeliveryMethodId;
  /** Customer-supplied reference. Never treated as proof of payment. */
  upiReference?: string;
  /** Public payee VPA shown at checkout. Not a secret. */
  upiId?: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  shipping: ShippingDetails;
  items: ResolvedOrderLine[];
  subtotalInr: number;
  shippingFeeInr: number;
  codFeeInr: number;
  totalInr: number;
  estimatedDelivery: string;
}

export const WEIGHT_MULTIPLIER: Record<string, number> = {
  "250 g": 1,
  "500 g": 1.88,
  "1 kg": 3.55,
  "600 ml Set": 1,
  "3 × 100 g": 1,
};

export const DELIVERY_OPTIONS: {
  id: DeliveryMethodId;
  label: string;
  eta: string;
  baseFeeInr: number;
  freeAboveInr?: number;
  description: string;
}[] = [
  {
    id: "standard",
    label: "Standard Pan-India Courier",
    eta: "3–5 business days",
    baseFeeInr: 120,
    freeAboveInr: 1500,
    description: "Insured courier dispatch from Odisha within 48 hrs of roasting.",
  },
  {
    id: "express",
    label: "Express Air Delivery",
    eta: "1–2 business days",
    baseFeeInr: 260,
    description: "Priority air dispatch to major Indian metros and cities.",
  },
  {
    id: "pickup",
    label: "Semiliguda Café Pickup",
    eta: "Ready same day (8 AM – 9 PM)",
    baseFeeInr: 0,
    description: "Collect fresh at NH 26, Gopabandhu Nagar, opp. Lemon Castle Hotel.",
  },
];

export const FREE_SHIPPING_THRESHOLD_INR = 1500;
export const COD_FEE_INR = 60;

export function calculateOrderTotals(
  items: OrderLineInput[],
  deliveryMethod: DeliveryMethodId,
  paymentMethod: PaymentMethodId
): {
  resolvedItems: ResolvedOrderLine[];
  subtotalInr: number;
  shippingFeeInr: number;
  codFeeInr: number;
  totalInr: number;
  estimatedDelivery: string;
} {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error("Your order bag is empty.");
  }

  const resolvedItems: ResolvedOrderLine[] = items.map((line) => {
    const qty = Math.floor(Number(line.quantity));
    if (!Number.isFinite(qty) || qty < 1 || qty > 50) {
      throw new Error("Invalid item quantity.");
    }

    if (line.type === "signature") {
      const coffee = SIGNATURE_COFFEES.find((c) => c.id === line.productId);
      if (!coffee) throw new Error(`Unknown coffee lot: ${line.productId}`);
      return {
        key: line.key,
        name: coffee.name,
        variant: `250 g · ${coffee.roast} Roast`,
        unitPriceInr: coffee.priceInr,
        quantity: qty,
        lineTotalInr: coffee.priceInr * qty,
      };
    }

    const product = PRODUCTS.find((p) => p.id === line.productId);
    if (!product) throw new Error(`Unknown product: ${line.productId}`);
    const weight =
      line.weight && product.weightOptions.includes(line.weight)
        ? line.weight
        : product.weightOptions[0];
    const grind =
      line.grind && product.grindOptions.includes(line.grind)
        ? line.grind
        : product.grindOptions[0];
    const mult = WEIGHT_MULTIPLIER[weight] ?? 1;
    const unitPrice = Math.round((product.priceInr * mult) / 10) * 10;

    return {
      key: line.key,
      name: product.name,
      variant: product.grindOptions.length > 1 ? `${weight} · ${grind}` : weight,
      unitPriceInr: unitPrice,
      quantity: qty,
      lineTotalInr: unitPrice * qty,
    };
  });

  const subtotalInr = resolvedItems.reduce((sum, i) => sum + i.lineTotalInr, 0);
  const delivery =
    DELIVERY_OPTIONS.find((d) => d.id === deliveryMethod) ?? DELIVERY_OPTIONS[0];
  const shippingFeeInr =
    delivery.freeAboveInr && subtotalInr >= delivery.freeAboveInr
      ? 0
      : delivery.baseFeeInr;
  const codFeeInr =
    paymentMethod === "cod" && deliveryMethod !== "pickup" ? COD_FEE_INR : 0;
  const totalInr = subtotalInr + shippingFeeInr + codFeeInr;

  return {
    resolvedItems,
    subtotalInr,
    shippingFeeInr,
    codFeeInr,
    totalInr,
    estimatedDelivery: delivery.eta,
  };
}

export function validateShipping(
  shipping: ShippingDetails,
  deliveryMethod: DeliveryMethodId
): string | null {
  if (!shipping.fullName?.trim() || shipping.fullName.trim().length < 2) {
    return "Please enter the recipient's full name.";
  }
  const digits = (shipping.phone || "").replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 13) {
    return "Please enter a valid 10-digit Indian mobile number.";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((shipping.email || "").trim())) {
    return "Please enter a valid email address for order confirmation.";
  }
  if (deliveryMethod !== "pickup") {
    if (!shipping.addressLine?.trim() || shipping.addressLine.trim().length < 6) {
      return "Please enter your full street address.";
    }
    if (!shipping.city?.trim()) {
      return "Please enter your city or town.";
    }
    if (!shipping.state?.trim()) {
      return "Please select or enter your state.";
    }
    if (!/^\d{6}$/.test((shipping.pincode || "").trim())) {
      return "Please enter a valid 6-digit PIN code.";
    }
  }
  return null;
}

export function generateOrderId(): string {
  const token = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `KPC-${token}`;
}

export function getRazorpayConfig(): {
  configured: boolean;
  keyId: string | null;
  keySecret: string | null;
} {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim() || null;
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim() || null;
  return {
    configured: Boolean(keyId && keySecret),
    keyId,
    keySecret,
  };
}

const ORDERS_FILE = path.join(process.cwd(), "data", "orders.json");

export async function readOrders(): Promise<StoredOrder[]> {
  try {
    const raw = await fs.readFile(ORDERS_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function saveOrder(order: StoredOrder): Promise<void> {
  await fs.mkdir(path.dirname(ORDERS_FILE), { recursive: true });
  const existing = await readOrders();
  const next = [order, ...existing.filter((o) => o.orderId !== order.orderId)];
  await fs.writeFile(ORDERS_FILE, JSON.stringify(next, null, 2), "utf8");
}

export async function markOrderPaid(
  orderId: string,
  razorpayOrderId: string,
  razorpayPaymentId: string
): Promise<StoredOrder | null> {
  const existing = await readOrders();
  const target = existing.find(
    (o) => o.orderId === orderId && o.razorpayOrderId === razorpayOrderId
  );
  if (!target) return null;
  target.status = "paid";
  target.razorpayPaymentId = razorpayPaymentId;
  await fs.writeFile(ORDERS_FILE, JSON.stringify(existing, null, 2), "utf8");
  return target;
}
