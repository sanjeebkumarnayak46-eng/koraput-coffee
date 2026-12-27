import { NextRequest, NextResponse } from "next/server";
import {
  calculateOrderTotals,
  DeliveryMethodId,
  generateOrderId,
  OrderLineInput,
  PaymentMethodId,
  saveOrder,
  ShippingDetails,
  StoredOrder,
  validateShipping,
} from "@/lib/orderUtils";
import { isUpiMethod, UPI_METHODS } from "@/lib/upiPayments";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const deliveryMethod: DeliveryMethodId =
      body.deliveryMethod === "express" || body.deliveryMethod === "pickup"
        ? body.deliveryMethod
        : "standard";
    const shipping = body.shipping as ShippingDetails;
    const items = body.items as OrderLineInput[];
    const requestedMethod = String(body.paymentMethod || "cod");
    const paymentMethod: PaymentMethodId = isUpiMethod(requestedMethod)
      ? requestedMethod
      : "cod";

    const validationError = validateShipping(shipping, deliveryMethod);
    if (validationError) {
      return NextResponse.json({ error: validationError }, { status: 400 });
    }

    let upiReference: string | undefined;
    let upiId: string | undefined;
    if (isUpiMethod(paymentMethod)) {
      const reference = String(body.upiReference || "").trim();
      if (!/^[A-Za-z0-9]{6,35}$/.test(reference)) {
        return NextResponse.json(
          {
            error:
              "Enter the UPI transaction reference (6–35 letters or numbers). Submitting it keeps the order pending until we verify the credit.",
          },
          { status: 400 }
        );
      }
      upiReference = reference;
      upiId = UPI_METHODS[paymentMethod].upiId;
    }

    const totals = calculateOrderTotals(items, deliveryMethod, paymentMethod);
    const orderId = generateOrderId();

    const order: StoredOrder = {
      orderId,
      createdAt: new Date().toISOString(),
      status: isUpiMethod(paymentMethod)
        ? "pending_verification"
        : "confirmed_cod",
      paymentMethod,
      upiReference,
      upiId,
      deliveryMethod,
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
      codFeeInr: totals.codFeeInr,
      totalInr: totals.totalInr,
      estimatedDelivery: totals.estimatedDelivery,
    };

    await saveOrder(order);

    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unable to place order right now.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
