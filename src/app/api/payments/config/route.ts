import { NextResponse } from "next/server";
import { UPI_METHODS } from "@/lib/upiPayments";

export async function GET() {
  return NextResponse.json({
    codEnabled: true,
    codFeeInr: 60,
    currency: "INR",
    upi: {
      phonepe: {
        label: UPI_METHODS.phonepe.label,
        upiId: UPI_METHODS.phonepe.upiId,
        qrImage: UPI_METHODS.phonepe.qrImage,
      },
      navi: {
        label: UPI_METHODS.navi.label,
        upiId: UPI_METHODS.navi.upiId,
        qrImage: UPI_METHODS.navi.qrImage,
      },
    },
  });
}
