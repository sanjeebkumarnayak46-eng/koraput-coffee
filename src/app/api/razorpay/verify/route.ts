import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getRazorpayConfig, markOrderPaid } from "@/lib/orderUtils";

export async function POST(req: NextRequest) {
  const { configured, keySecret } = getRazorpayConfig();
  if (!configured || !keySecret) {
    return NextResponse.json(
      { error: "Razorpay gateway is not configured." },
      { status: 503 }
    );
  }

  try {
    const body = await req.json();
    const orderId = String(body.orderId || "");
    const razorpayOrderId = String(body.razorpay_order_id || "");
    const razorpayPaymentId = String(body.razorpay_payment_id || "");
    const razorpaySignature = String(body.razorpay_signature || "");

    if (!orderId || !razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      return NextResponse.json(
        { error: "Missing payment verification fields." },
        { status: 400 }
      );
    }

    const expectedSignature = crypto
      .createHmac("sha256", keySecret)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest("hex");

    const sigBuffer = Buffer.from(razorpaySignature, "utf8");
    const expectedBuffer = Buffer.from(expectedSignature, "utf8");

    const valid =
      sigBuffer.length === expectedBuffer.length &&
      crypto.timingSafeEqual(sigBuffer, expectedBuffer);

    if (!valid) {
      return NextResponse.json(
        { error: "Payment signature verification failed." },
        { status: 400 }
      );
    }

    const updated = await markOrderPaid(
      orderId,
      razorpayOrderId,
      razorpayPaymentId
    );
    if (!updated) {
      return NextResponse.json(
        { error: "Matching order record not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ order: updated });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Payment verification error.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
