import { NextRequest, NextResponse } from "next/server";
import {
  calculateOrderTotals,
  DeliveryMethodId,
  generateOrderId,
  getRazorpayConfig,
  OrderLineInput,
  saveOrder,
  ShippingDetails,
  StoredOrder,
  validateShipping,
} from "@/lib/orderUtils";

export async function POST(req: NextRequest) {
  const { configured, keyId, keySecret } = getRazorpayConfig();
  if (!configured || !keyId || !keySecret) {
    return NextResponse.json(
      {
        error:
          "Live online payments are not activated yet. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env.local to accept real UPI, Card, and NetBanking payments — or place your order via Cash on Delivery.",
        code: "GATEWAY_NOT_CONFIGURED",
      },
      { status: 503 }
    );
  }

  try {
    const body = await req.json();
    const deliveryMethod: DeliveryMethodId =
      body.deliveryMethod === "express" || body.deliveryMethod === "pickup"
        ? body.deliveryMethod
        : "standard";
    const shipping = body.shipping as ShippingDetails;
    const items = body.items as OrderLineInput[];

    const validationError = validateShipping(shipping, deliveryMethod);
    if (validationError) {
      return NextResponse.json({ error: validationError }, { status: 400 });
    }

    const totals = calculateOrderTotals(items, deliveryMethod, "razorpay");
    const orderId = generateOrderId();
    const amountPaise = Math.round(totals.totalInr * 100);

    const authHeader =
      "Basic " + Buffer.from(`${keyId}:${keySecret}`).toString("base64");

    const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: authHeader,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: amountPaise,
        currency: "INR",
        receipt: orderId,
        notes: {
          customer_name: shipping.fullName.trim(),
          customer_phone: shipping.phone.trim(),
          delivery_method: deliveryMethod,
        },
      }),
    });

    if (!rzpRes.ok) {
      const errorText = await rzpRes.text();
      console.error("Razorpay order creation failed:", errorText);
      return NextResponse.json(
        { error: "Unable to initialize Razorpay payment. Please try again." },
        { status: 502 }
      );
    }

    const rzpOrder = (await rzpRes.json()) as { id: string; amount: number; currency: string };

    const pendingOrder: StoredOrder = {
      orderId,
      createdAt: new Date().toISOString(),
      status: "pending_payment",
      paymentMethod: "razorpay",
      deliveryMethod,
      razorpayOrderId: rzpOrder.id,
      shipping: {
        fullName: shipping.fullName.trim(),
        phone: shipping.phone.trim(),
        email: shipping.email.trim(),
        addressLine: (shipping.addressLine || "").trim(),
        landmark: (shipping.landmark || "").trim(),
        city: (shipping.city || "").trim(),
        state: (shipping.state || "").trim(),
        pincode: (shipping.pincode || "").trim(),
      },
      items: totals.resolvedItems,
      subtotalInr: totals.subtotalInr,
      shippingFeeInr: totals.shippingFeeInr,
      codFeeInr: 0,
      totalInr: totals.totalInr,
      estimatedDelivery: totals.estimatedDelivery,
    };

    await saveOrder(pendingOrder);

    return NextResponse.json({
      orderId,
      keyId,
      razorpayOrderId: rzpOrder.id,
      amount: rzpOrder.amount,
      currency: rzpOrder.currency,
      totalInr: totals.totalInr,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unable to start payment.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
