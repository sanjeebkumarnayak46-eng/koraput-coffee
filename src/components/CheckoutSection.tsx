"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import {
  AlertCircle,
  Banknote,
  CheckCircle2,
  Clock3,
  Copy,
  Loader2,
  Lock,
  Minus,
  Plus,
  ShoppingBag,
  Smartphone,
  Store,
  Trash2,
  Truck,
} from "lucide-react";
import { formatInr, PRODUCTS, ProductItem, SIGNATURE_COFFEES, SignatureCoffee } from "@/data/coffeeData";
import { buildUpiPayUrl, UPI_METHODS, UpiMethodId } from "@/lib/upiPayments";
import { CartItem } from "./CartDrawer";

type DeliveryMethodId = "standard" | "express" | "pickup";
type PaymentMethodId = UpiMethodId | "cod";

interface OrderReceipt {
  orderId: string;
  createdAt: string;
  status: "confirmed_cod" | "paid" | "pending_payment" | "pending_verification";
  paymentMethod: PaymentMethodId | "razorpay";
  deliveryMethod: DeliveryMethodId;
  upiReference?: string;
  upiId?: string;
  razorpayPaymentId?: string;
  shipping: {
    fullName: string;
    phone: string;
    email: string;
    addressLine: string;
    landmark?: string;
    city: string;
    state: string;
    pincode: string;
  };
  items: {
    key: string;
    name: string;
    variant: string;
    quantity: number;
    lineTotalInr: number;
  }[];
  subtotalInr: number;
  shippingFeeInr: number;
  codFeeInr: number;
  totalInr: number;
  estimatedDelivery: string;
}

interface CheckoutSectionProps {
  items: CartItem[];
  onUpdateQty: (key: string, delta: number) => void;
  onRemove: (key: string) => void;
  onClear: () => void;
  onQuickAddSignature: (coffee: SignatureCoffee) => void;
  onQuickAddProduct: (
    product: ProductItem,
    weight: string,
    grind: string,
    unitPrice: number
  ) => void;
}

const FREE_SHIPPING_THRESHOLD = 1500;
const COD_FEE = 60;

const DELIVERY_METHODS: {
  id: DeliveryMethodId;
  title: string;
  eta: string;
  fee: number;
  freeAbove?: number;
  note: string;
  icon: typeof Truck;
}[] = [
  {
    id: "standard",
    title: "Standard Pan-India Courier",
    eta: "3–5 business days",
    fee: 120,
    freeAbove: FREE_SHIPPING_THRESHOLD,
    note: "Dispatched within 48 hrs of roasting from Odisha.",
    icon: Truck,
  },
  {
    id: "express",
    title: "Express Air Delivery",
    eta: "1–2 business days",
    fee: 260,
    note: "Priority air shipping across major Indian cities.",
    icon: Truck,
  },
  {
    id: "pickup",
    title: "Semiliguda Café Pickup",
    eta: "Ready same day · 8 AM – 9 PM",
    fee: 0,
    note: "NH 26, Gopabandhu Nagar, opp. Lemon Castle Hotel.",
    icon: Store,
  },
];

const INDIAN_STATES = [
  "Odisha",
  "Andhra Pradesh",
  "West Bengal",
  "Telangana",
  "Karnataka",
  "Tamil Nadu",
  "Maharashtra",
  "Delhi",
  "Gujarat",
  "Kerala",
  "Rajasthan",
  "Uttar Pradesh",
  "Madhya Pradesh",
  "Bihar",
  "Jharkhand",
  "Assam",
  "Punjab",
  "Other State / UT",
];

export function CheckoutSection({
  items,
  onUpdateQty,
  onRemove,
  onClear,
  onQuickAddSignature,
  onQuickAddProduct,
}: CheckoutSectionProps) {
  const [deliveryMethod, setDeliveryMethod] =
    useState<DeliveryMethodId>("standard");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>("phonepe");
  const [upiReference, setUpiReference] = useState("");
  const [copiedUpi, setCopiedUpi] = useState<UpiMethodId | null>(null);
  const [payHint, setPayHint] = useState<string | null>(null);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [addressLine, setAddressLine] = useState("");
  const [landmark, setLandmark] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("Odisha");
  const [pincode, setPincode] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<OrderReceipt | null>(null);

  useEffect(() => {
    if (!copiedUpi) return;
    const timer = window.setTimeout(() => setCopiedUpi(null), 1800);
    return () => window.clearTimeout(timer);
  }, [copiedUpi]);

  const subtotal = items.reduce(
    (sum, item) => sum + item.priceInr * item.quantity,
    0
  );
  const activeDelivery =
    DELIVERY_METHODS.find((m) => m.id === deliveryMethod) ?? DELIVERY_METHODS[0];
  const shippingFee =
    items.length === 0
      ? 0
      : activeDelivery.freeAbove && subtotal >= activeDelivery.freeAbove
        ? 0
        : activeDelivery.fee;
  const codFee =
    items.length > 0 && paymentMethod === "cod" && deliveryMethod !== "pickup"
      ? COD_FEE
      : 0;
  const grandTotal = subtotal + shippingFee + codFee;
  const remainingForFree = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const freeProgress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  const buildPayload = () => ({
    deliveryMethod,
    shipping: {
      fullName,
      phone,
      email,
      addressLine,
      landmark,
      city,
      state,
      pincode,
    },
    items: items.map((item) => ({
      key: item.key,
      productId: item.productId,
      type: item.type,
      weight: item.weight,
      grind: item.grind,
      quantity: item.quantity,
    })),
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (items.length === 0) {
      setError("Please add at least one coffee or vessel to your order first.");
      return;
    }

    if (paymentMethod !== "cod" && !/^[A-Za-z0-9]{6,35}$/.test(upiReference.trim())) {
      setError(
        "Enter the UPI transaction reference after you pay. The order stays Pending Verification until we match the credit."
      );
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...buildPayload(),
          paymentMethod,
          upiReference: paymentMethod === "cod" ? undefined : upiReference.trim(),
        }),
      });
      const data = (await res.json()) as {
        order?: OrderReceipt;
        error?: string;
      };
      if (!res.ok || !data.order) {
        setError(data.error || "Could not place your order.");
        setSubmitting(false);
        return;
      }
      setReceipt(data.order);
      setUpiReference("");
      onClear();
      setSubmitting(false);
    } catch {
      setError("Network error while processing your order. Please try again.");
      setSubmitting(false);
    }
  };

  const copyUpiId = async (method: UpiMethodId) => {
    try {
      await navigator.clipboard.writeText(UPI_METHODS[method].upiId);
      setCopiedUpi(method);
      setError(null);
    } catch {
      setError("Could not copy the UPI ID. Select it and copy it manually.");
    }
  };

  const payWithUpiApp = (method: UpiMethodId) => {
    if (items.length === 0 || grandTotal <= 0) {
      setError("Add something to the order before opening a UPI app.");
      return;
    }
    const note = `Koraput Coffee ${formatInr(grandTotal)}`;
    const { primary, fallback } = buildUpiPayUrl(method, grandTotal, note);
    const android = /Android/i.test(navigator.userAgent);
    window.location.href = android ? primary : fallback;
    setPayHint(
      `If ${UPI_METHODS[method].label} does not open, scan the QR or pay ${UPI_METHODS[method].upiId} for exactly ${formatInr(grandTotal)}, then enter the transaction reference. The order stays Pending Verification.`
    );
  };

  return (
    <section
      id="checkout"
      className="section-surface relative overflow-hidden bg-gradient-to-b from-espresso-void via-espresso-rich/55 to-espresso-void py-28 md:py-36"
    >
      <div className="gold-rule mx-auto mb-24 max-w-6xl opacity-60" />

      <div className="relative z-30 mx-auto max-w-7xl px-6 md:px-10 lg:px-14">
        <div className="reveal-up mb-14 max-w-2xl">
          <div className="mb-5 flex items-center gap-4">
            <span className="h-px w-8 bg-gold-warm/70" />
            <span className="eyebrow">Order, Delivery &amp; Payment</span>
          </div>
          <h2 className="font-display text-[clamp(2.4rem,4.8vw,4.1rem)] leading-[1.04] font-light text-ivory-parchment">
            Fresh from Odisha,{" "}
            <span className="italic text-gold-champagne">
              straight to your cup.
            </span>
          </h2>
          <p className="mt-4 text-sm leading-relaxed font-light text-ivory-muted">
            Roasted within 48 hours of dispatch. Delivered across India or ready
            for same-day pickup at our Semiliguda coffee house.
          </p>
        </div>

        {/* Confirmed Order Receipt View */}
        {receipt ? (
          <div className="rounded-sm border border-gold-warm/35 bg-espresso-deep/90 p-8 backdrop-blur-xl md:p-12">
            <div className="flex flex-col items-start justify-between gap-6 border-b border-gold-warm/15 pb-8 md:flex-row md:items-center">
              <div className="flex items-start gap-4">
                {receipt.status === "pending_verification" ? (
                  <Clock3 className="mt-1 h-9 w-9 shrink-0 text-gold-warm" />
                ) : (
                  <CheckCircle2 className="mt-1 h-9 w-9 shrink-0 text-gold-warm" />
                )}
                <div>
                  <span className="eyebrow text-[0.64rem]">
                    {receipt.status === "paid"
                      ? "Payment Verified · Order Confirmed"
                      : receipt.status === "pending_verification"
                        ? "Pending Verification · Payment Not Confirmed"
                        : "Order Confirmed · Pay on Delivery / Pickup"}
                  </span>
                  <h3 className="mt-1.5 font-display text-4xl font-light text-ivory-parchment">
                    Thank you, {receipt.shipping.fullName}.
                  </h3>
                  <p className="mt-1 text-xs text-ivory-muted">
                    Order ID:{" "}
                    <span className="font-medium tracking-[0.14em] text-gold-champagne">
                      {receipt.orderId}
                    </span>
                    {receipt.upiReference && (
                      <>
                        {" "}
                        · UPI reference:{" "}
                        <span className="text-ivory-parchment/90">
                          {receipt.upiReference}
                        </span>
                      </>
                    )}
                  </p>
                  {receipt.status === "pending_verification" && (
                    <p className="mt-3 max-w-xl text-xs leading-relaxed text-gold-champagne/90">
                      We saved this {receipt.paymentMethod === "navi" ? "Navi" : "PhonePe"} transfer
                      {receipt.upiId ? ` to ${receipt.upiId}` : ""} as Pending Verification.
                      A transaction reference does not mark the order paid. Dispatch starts after the roastery matches the credit.
                    </p>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => window.print()}
                className="rounded-full border border-gold-warm/35 px-5 py-2.5 text-[0.66rem] tracking-[0.22em] text-gold-champagne uppercase transition-colors hover:border-gold-warm hover:bg-gold-warm hover:text-espresso-void print:hidden"
              >
                Print Receipt
              </button>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2">
              <div>
                <h4 className="text-[0.65rem] tracking-[0.24em] text-gold-warm uppercase">
                  Delivery Destination
                </h4>
                <p className="mt-2.5 text-sm leading-relaxed font-light text-ivory-parchment/85">
                  {receipt.shipping.fullName} · {receipt.shipping.phone}
                  <br />
                  {receipt.deliveryMethod === "pickup" ? (
                    <>
                      Café Pickup · NH 26, Main Road, Gopabandhu Nagar,
                      Semiliguda, Odisha 764036 (opp. Lemon Castle Hotel)
                    </>
                  ) : (
                    <>
                      {receipt.shipping.addressLine}
                      {receipt.shipping.landmark
                        ? `, ${receipt.shipping.landmark}`
                        : ""}
                      <br />
                      {receipt.shipping.city}, {receipt.shipping.state}{" "}
                      {receipt.shipping.pincode}
                    </>
                  )}
                </p>
                <p className="mt-3 text-xs text-ivory-dim">
                  Estimated arrival: {receipt.estimatedDelivery} · Confirmation
                  sent to {receipt.shipping.email}
                </p>
              </div>

              <div className="space-y-2.5 border-t border-gold-warm/15 pt-6 md:border-t-0 md:border-l md:pt-0 md:pl-8">
                {receipt.items.map((item) => (
                  <div
                    key={item.key}
                    className="flex items-center justify-between text-sm"
                  >
                    <span className="font-light text-ivory-parchment/85">
                      {item.name} × {item.quantity}{" "}
                      <span className="text-xs text-ivory-dim">
                        ({item.variant})
                      </span>
                    </span>
                    <span className="text-ivory-parchment">
                      {formatInr(item.lineTotalInr)}
                    </span>
                  </div>
                ))}
                <div className="border-t border-gold-warm/15 pt-3 text-xs text-ivory-muted">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>{formatInr(receipt.subtotalInr)}</span>
                  </div>
                  <div className="mt-1 flex justify-between">
                    <span>Delivery</span>
                    <span>
                      {receipt.shippingFeeInr === 0
                        ? "Free"
                        : formatInr(receipt.shippingFeeInr)}
                    </span>
                  </div>
                  {receipt.codFeeInr > 0 && (
                    <div className="mt-1 flex justify-between">
                      <span>Cash on Delivery Handling</span>
                      <span>{formatInr(receipt.codFeeInr)}</span>
                    </div>
                  )}
                </div>
                <div className="flex items-center justify-between border-t border-gold-warm/20 pt-3">
                  <span className="text-xs tracking-[0.22em] text-ivory-parchment uppercase">
                    Total{" "}
                    {receipt.status === "paid"
                      ? "Paid"
                      : receipt.status === "pending_verification"
                        ? "Pending"
                        : "Due"}
                  </span>
                  <span className="font-display text-3xl text-gold-champagne">
                    {formatInr(receipt.totalInr)}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-10 flex justify-end print:hidden">
              <button
                type="button"
                onClick={() => setReceipt(null)}
                className="rounded-full bg-gold-warm px-7 py-3 text-[0.7rem] font-semibold tracking-[0.22em] text-espresso-void uppercase hover:bg-gold-champagne"
              >
                Start Another Order
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12"
          >
            {/* Left Column: Delivery Method, Address, Payment */}
            <div className="space-y-8 lg:col-span-7">
              {/* 1. Delivery Method */}
              <div className="rounded-sm border border-gold-warm/15 bg-espresso-deep/80 p-6 md:p-8">
                <div className="mb-5 flex items-center gap-3">
                  <span className="font-display text-xl text-gold-warm">01</span>
                  <h3 className="font-display text-2xl font-light text-ivory-parchment">
                    Choose Delivery Option
                  </h3>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                  {DELIVERY_METHODS.map((opt) => {
                    const Icon = opt.icon;
                    const active = deliveryMethod === opt.id;
                    const displayFee =
                      opt.freeAbove && subtotal >= opt.freeAbove
                        ? "Free"
                        : opt.fee === 0
                          ? "Free"
                          : formatInr(opt.fee);

                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setDeliveryMethod(opt.id)}
                        className={`flex flex-col rounded-sm border p-4 text-left transition-all ${
                          active
                            ? "border-gold-warm bg-espresso-umber/55"
                            : "border-gold-warm/15 bg-espresso-void/40 hover:border-gold-warm/45"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <Icon
                            className={`h-4 w-4 ${
                              active ? "text-gold-warm" : "text-ivory-dim"
                            }`}
                          />
                          <span className="text-[0.68rem] font-medium text-gold-champagne">
                            {displayFee}
                          </span>
                        </div>
                        <span className="mt-3 text-sm font-medium text-ivory-parchment">
                          {opt.title}
                        </span>
                        <span className="mt-1 text-[0.68rem] text-gold-warm/85">
                          {opt.eta}
                        </span>
                        <span className="mt-2 text-[0.68rem] leading-relaxed text-ivory-dim">
                          {opt.note}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Recipient & Shipping Address */}
              <div className="rounded-sm border border-gold-warm/15 bg-espresso-deep/80 p-6 md:p-8">
                <div className="mb-6 flex items-center gap-3">
                  <span className="font-display text-xl text-gold-warm">02</span>
                  <h3 className="font-display text-2xl font-light text-ivory-parchment">
                    {deliveryMethod === "pickup"
                      ? "Pickup Contact Details"
                      : "Shipping & Delivery Address"}
                  </h3>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <label className="block sm:col-span-2">
                    <span className="mb-1.5 block text-[0.62rem] tracking-[0.22em] text-gold-warm uppercase">
                      Full Name *
                    </span>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Rohan Dash"
                      className="w-full rounded-sm border border-gold-warm/20 bg-espresso-void/65 px-4 py-3 text-sm text-ivory-parchment placeholder:text-ivory-dim focus:border-gold-warm focus:outline-none"
                    />
                  </label>

                  <label className="block">
                    <span className="mb-1.5 block text-[0.62rem] tracking-[0.22em] text-gold-warm uppercase">
                      Mobile Number (+91) *
                    </span>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full rounded-sm border border-gold-warm/20 bg-espresso-void/65 px-4 py-3 text-sm text-ivory-parchment placeholder:text-ivory-dim focus:border-gold-warm focus:outline-none"
                    />
                  </label>

                  <label className="block">
                    <span className="mb-1.5 block text-[0.62rem] tracking-[0.22em] text-gold-warm uppercase">
                      Email Address *
                    </span>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="rohan@example.com"
                      className="w-full rounded-sm border border-gold-warm/20 bg-espresso-void/65 px-4 py-3 text-sm text-ivory-parchment placeholder:text-ivory-dim focus:border-gold-warm focus:outline-none"
                    />
                  </label>

                  {deliveryMethod !== "pickup" && (
                    <>
                      <label className="block sm:col-span-2">
                        <span className="mb-1.5 block text-[0.62rem] tracking-[0.22em] text-gold-warm uppercase">
                          Street Address / Flat / House No. *
                        </span>
                        <input
                          type="text"
                          required
                          value={addressLine}
                          onChange={(e) => setAddressLine(e.target.value)}
                          placeholder="Plot 42, Sahid Nagar Main Road"
                          className="w-full rounded-sm border border-gold-warm/20 bg-espresso-void/65 px-4 py-3 text-sm text-ivory-parchment placeholder:text-ivory-dim focus:border-gold-warm focus:outline-none"
                        />
                      </label>

                      <label className="block sm:col-span-2">
                        <span className="mb-1.5 block text-[0.62rem] tracking-[0.22em] text-gold-warm uppercase">
                          Landmark (Optional)
                        </span>
                        <input
                          type="text"
                          value={landmark}
                          onChange={(e) => setLandmark(e.target.value)}
                          placeholder="Near Central Park"
                          className="w-full rounded-sm border border-gold-warm/20 bg-espresso-void/65 px-4 py-3 text-sm text-ivory-parchment placeholder:text-ivory-dim focus:border-gold-warm focus:outline-none"
                        />
                      </label>

                      <label className="block">
                        <span className="mb-1.5 block text-[0.62rem] tracking-[0.22em] text-gold-warm uppercase">
                          City / Town *
                        </span>
                        <input
                          type="text"
                          required
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          placeholder="Bhubaneswar"
                          className="w-full rounded-sm border border-gold-warm/20 bg-espresso-void/65 px-4 py-3 text-sm text-ivory-parchment placeholder:text-ivory-dim focus:border-gold-warm focus:outline-none"
                        />
                      </label>

                      <div className="grid grid-cols-2 gap-4">
                        <label className="block">
                          <span className="mb-1.5 block text-[0.62rem] tracking-[0.22em] text-gold-warm uppercase">
                            State *
                          </span>
                          <select
                            value={state}
                            onChange={(e) => setState(e.target.value)}
                            className="w-full rounded-sm border border-gold-warm/20 bg-espresso-void/65 px-3 py-3 text-sm text-ivory-parchment focus:border-gold-warm focus:outline-none"
                          >
                            {INDIAN_STATES.map((s) => (
                              <option key={s} value={s} className="bg-espresso-deep">
                                {s}
                              </option>
                            ))}
                          </select>
                        </label>

                        <label className="block">
                          <span className="mb-1.5 block text-[0.62rem] tracking-[0.22em] text-gold-warm uppercase">
                            PIN Code *
                          </span>
                          <input
                            type="text"
                            required
                            inputMode="numeric"
                            pattern="\d{6}"
                            maxLength={6}
                            value={pincode}
                            onChange={(e) =>
                              setPincode(e.target.value.replace(/\D/g, ""))
                            }
                            placeholder="751007"
                            className="w-full rounded-sm border border-gold-warm/20 bg-espresso-void/65 px-4 py-3 text-sm text-ivory-parchment placeholder:text-ivory-dim focus:border-gold-warm focus:outline-none"
                          />
                        </label>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* 3. Payment Method */}
              <div className="rounded-sm border border-gold-warm/15 bg-espresso-deep/80 p-6 md:p-8">
                <div className="mb-6 flex items-center gap-3">
                  <span className="font-display text-xl text-gold-warm">03</span>
                  <h3 className="font-display text-2xl font-light text-ivory-parchment">
                    Payment Method
                  </h3>
                </div>

                <div className="space-y-3.5">
                  {(["phonepe", "navi"] as const).map((method) => {
                    const account = UPI_METHODS[method];
                    const active = paymentMethod === method;
                    return (
                      <div
                        key={method}
                        className={`rounded-sm border transition-all ${
                          active
                            ? "border-gold-warm bg-espresso-umber/55"
                            : "border-gold-warm/15 bg-espresso-void/40"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setPaymentMethod(method);
                            setPayHint(null);
                            setError(null);
                          }}
                          className="flex w-full items-start gap-4 p-5 text-left"
                        >
                          <Smartphone className="mt-0.5 h-5 w-5 shrink-0 text-gold-warm" />
                          <div className="flex-1">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-sm font-medium text-ivory-parchment">
                                {account.label}
                              </span>
                              <span className="rounded-full border border-gold-warm/30 px-2.5 py-0.5 text-[0.58rem] tracking-[0.18em] text-gold-warm uppercase">
                                Pending Verification
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-ivory-muted">
                              Pay the exact order amount, then share the UPI reference. We confirm the credit manually before dispatch.
                            </p>
                          </div>
                        </button>

                        {active && (
                          <div className="border-t border-gold-warm/15 px-5 pt-4 pb-5">
                            <div className="grid grid-cols-1 items-start gap-5 sm:grid-cols-[148px_1fr]">
                              <div className="mx-auto w-[148px] overflow-hidden rounded-sm border border-gold-warm/30 bg-espresso-void">
                                <img
                                  src={account.qrImage}
                                  alt={`${account.label} QR code`}
                                  className="h-[148px] w-[148px] object-cover"
                                />
                              </div>
                              <div className="min-w-0">
                                <p className="text-[0.62rem] tracking-[0.22em] text-gold-warm uppercase">
                                  Amount to pay
                                </p>
                                <p className="font-display text-3xl text-gold-champagne">
                                  {formatInr(grandTotal)}
                                </p>
                                <p className="mt-3 text-[0.62rem] tracking-[0.22em] text-gold-warm uppercase">
                                  UPI ID
                                </p>
                                <p className="mt-1 truncate font-medium text-ivory-parchment">
                                  {account.upiId}
                                </p>
                                <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                                  <button
                                    type="button"
                                    onClick={() => copyUpiId(method)}
                                    className="inline-flex items-center justify-center gap-2 rounded-full border border-gold-warm/35 px-4 py-2.5 text-[0.66rem] tracking-[0.16em] text-gold-champagne uppercase hover:border-gold-warm hover:bg-gold-warm hover:text-espresso-void"
                                  >
                                    <Copy className="h-3.5 w-3.5" />
                                    {copiedUpi === method ? "Copied" : "Copy UPI ID"}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => payWithUpiApp(method)}
                                    className="inline-flex items-center justify-center gap-2 rounded-full bg-gold-warm px-4 py-2.5 text-[0.66rem] font-semibold tracking-[0.16em] text-espresso-void uppercase hover:bg-gold-champagne"
                                  >
                                    <Smartphone className="h-3.5 w-3.5" />
                                    Pay Now
                                  </button>
                                </div>
                              </div>
                            </div>

                            <label className="mt-5 block">
                              <span className="mb-1.5 block text-[0.62rem] tracking-[0.22em] text-gold-warm uppercase">
                                UPI transaction reference *
                              </span>
                              <input
                                type="text"
                                inputMode="text"
                                autoComplete="off"
                                value={upiReference}
                                onChange={(e) =>
                                  setUpiReference(
                                    e.target.value.replace(/[^A-Za-z0-9]/g, "").slice(0, 35)
                                  )
                                }
                                placeholder="12-digit UTR or app reference"
                                className="w-full rounded-sm border border-gold-warm/20 bg-espresso-void/65 px-4 py-3 text-sm text-ivory-parchment placeholder:text-ivory-dim focus:border-gold-warm focus:outline-none"
                              />
                            </label>
                            <p className="mt-3 text-[0.7rem] leading-relaxed text-ivory-dim">
                              UPI ID and QR are placeholders until the live payee details are added. Paying in the app does not confirm this order. Status stays Pending Verification until the roastery checks the bank credit.
                            </p>
                            {payHint && (
                              <p className="mt-2 text-[0.7rem] leading-relaxed text-gold-champagne/90">
                                {payHint}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => setPaymentMethod("cod")}
                    className={`flex w-full items-start gap-4 rounded-sm border p-5 text-left transition-all ${
                      paymentMethod === "cod"
                        ? "border-gold-warm bg-espresso-umber/55"
                        : "border-gold-warm/15 bg-espresso-void/40 hover:border-gold-warm/45"
                    }`}
                  >
                    <Banknote className="mt-0.5 h-5 w-5 shrink-0 text-gold-warm" />
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-medium text-ivory-parchment">
                          {deliveryMethod === "pickup"
                            ? "Pay at Semiliguda Café Pickup"
                            : "Cash on Delivery (COD)"}
                        </span>
                        <span className="text-[0.68rem] text-gold-champagne">
                          {deliveryMethod === "pickup"
                            ? "Free"
                            : `+ ${formatInr(COD_FEE)}`}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-ivory-muted">
                        {deliveryMethod === "pickup"
                          ? "Pay by cash or UPI directly when you collect your order at NH 26, Semiliguda."
                          : "Pay by cash or UPI to the courier upon delivery. Order confirmed immediately with tracking ID."}
                      </p>
                    </div>
                  </button>
                </div>
              </div>
            </div>

            {/* Right Column: Live Order Summary */}
            <div className="lg:sticky lg:top-28 lg:col-span-5">
              <div className="rounded-sm border border-gold-warm/25 bg-espresso-deep/90 p-6 backdrop-blur-xl md:p-8">
                <div className="flex items-center justify-between border-b border-gold-warm/15 pb-4">
                  <h3 className="font-display text-2xl font-light text-ivory-parchment">
                    Order Summary
                  </h3>
                  <span className="text-[0.66rem] tracking-[0.2em] text-ivory-dim uppercase">
                    {items.reduce((s, i) => s + i.quantity, 0)} items
                  </span>
                </div>

                {/* Free Shipping Progress */}
                {deliveryMethod === "standard" && (
                  <div className="mt-4 rounded-sm border border-forest-sage/25 bg-forest-deep/40 p-3.5">
                    <div className="flex items-center justify-between text-[0.68rem] text-ivory-parchment/85">
                      <span>
                        {remainingForFree === 0
                          ? "Complimentary standard shipping unlocked"
                          : `Add ${formatInr(remainingForFree)} more for free standard shipping`}
                      </span>
                    </div>
                    <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-ivory-parchment/15">
                      <div
                        className="h-full bg-gold-warm transition-all duration-500"
                        style={{ width: `${freeProgress}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Items List */}
                {items.length === 0 ? (
                  <div className="py-10 text-center">
                    <ShoppingBag className="mx-auto h-8 w-8 text-gold-warm/45" />
                    <p className="mt-3 font-display text-xl text-ivory-parchment/90">
                      Your order is empty
                    </p>
                    <p className="mt-1 text-xs text-ivory-dim">
                      Add a signature lot below or browse our collection above.
                    </p>
                    <div className="mt-5 flex flex-wrap justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => onQuickAddSignature(SIGNATURE_COFFEES[0])}
                        className="rounded-full border border-gold-warm/35 px-3.5 py-1.5 text-[0.62rem] tracking-[0.16em] text-gold-champagne uppercase hover:bg-gold-warm hover:text-espresso-void"
                      >
                        + Deomali Reserve ({formatInr(SIGNATURE_COFFEES[0].priceInr)})
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onQuickAddProduct(
                            PRODUCTS[1],
                            PRODUCTS[1].weightOptions[0],
                            PRODUCTS[1].grindOptions[0],
                            PRODUCTS[1].priceInr
                          )
                        }
                        className="rounded-full border border-gold-warm/35 px-3.5 py-1.5 text-[0.62rem] tracking-[0.16em] text-gold-champagne uppercase hover:bg-gold-warm hover:text-espresso-void"
                      >
                        + Heritage Blend ({formatInr(PRODUCTS[1].priceInr)})
                      </button>
                    </div>
                  </div>
                ) : (
                  <ul className="mt-4 max-h-[300px] divide-y divide-gold-warm/12 overflow-y-auto pr-1">
                    {items.map((item) => (
                      <li key={item.key} className="flex gap-3.5 py-4">
                        <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-sm border border-gold-warm/20 bg-espresso-rich">
                          <Image
                            src={item.image}
                            alt={item.name}
                            fill
                            sizes="56px"
                            className="object-cover"
                          />
                        </div>
                        <div className="flex flex-1 flex-col">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="font-display text-lg leading-tight text-ivory-parchment">
                                {item.name}
                              </p>
                              <p className="text-[0.65rem] text-ivory-dim">
                                {item.variant}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => onRemove(item.key)}
                              aria-label={`Remove ${item.name}`}
                              className="text-ivory-dim hover:text-gold-warm"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <div className="mt-auto flex items-center justify-between pt-2">
                            <div className="flex items-center gap-1.5 rounded-full border border-gold-warm/20 px-1.5 py-0.5">
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.key, -1)}
                                aria-label="Decrease quantity"
                                className="p-0.5 text-ivory-muted hover:text-gold-champagne"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="min-w-4 text-center text-xs text-ivory-parchment">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.key, 1)}
                                aria-label="Increase quantity"
                                className="p-0.5 text-ivory-muted hover:text-gold-champagne"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                            <span className="font-display text-lg text-gold-champagne">
                              {formatInr(item.priceInr * item.quantity)}
                            </span>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}

                {/* Totals */}
                <div className="mt-4 space-y-2 border-t border-gold-warm/15 pt-5 text-xs text-ivory-muted">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="text-ivory-parchment">
                      {formatInr(subtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Delivery ({activeDelivery.eta})</span>
                    <span className="text-ivory-parchment">
                      {items.length === 0
                        ? "—"
                        : shippingFee === 0
                          ? "Free"
                          : formatInr(shippingFee)}
                    </span>
                  </div>
                  {codFee > 0 && (
                    <div className="flex justify-between">
                      <span>Cash on Delivery Fee</span>
                      <span className="text-ivory-parchment">
                        {formatInr(codFee)}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center justify-between border-t border-gold-warm/20 pt-4">
                    <span className="text-xs font-medium tracking-[0.22em] text-ivory-parchment uppercase">
                      Total Payable
                    </span>
                    <span className="font-display text-3xl text-gold-champagne">
                      {formatInr(grandTotal)}
                    </span>
                  </div>
                  <p className="text-[0.64rem] text-ivory-dim">
                    Inclusive of applicable taxes.
                  </p>
                </div>

                {error && (
                  <div className="mt-4 flex items-start gap-2.5 rounded-sm border border-amber-500/40 bg-amber-950/30 p-3.5 text-xs leading-relaxed text-amber-200">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting || items.length === 0}
                  className="mt-6 flex w-full items-center justify-center gap-2.5 rounded-full bg-gold-warm px-6 py-4 text-[0.72rem] font-semibold tracking-[0.24em] text-espresso-void uppercase transition-all hover:bg-gold-champagne disabled:cursor-not-allowed disabled:opacity-45"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Processing…
                    </>
                  ) : paymentMethod === "cod" ? (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      {deliveryMethod === "pickup"
                        ? `Confirm Pickup · ${formatInr(grandTotal)}`
                        : `Place COD Order · ${formatInr(grandTotal)}`}
                    </>
                  ) : (
                    <>
                      <Clock3 className="h-4 w-4" />
                      Submit for Verification · {formatInr(grandTotal)}
                    </>
                  )}
                </button>

                <div className="mt-4 flex items-center justify-center gap-2 text-[0.62rem] tracking-[0.18em] text-ivory-dim uppercase">
                  <Lock className="h-3 w-3 text-gold-warm/80" />
                  <span>Server-Verified Pricing · Direct Roastery Dispatch</span>
                </div>
              </div>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
