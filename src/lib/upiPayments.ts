/**
 * Public payee details only. Replace the placeholders when the live
 * PhonePe and Navi UPI IDs and QR images are ready.
 * These values are shown to customers. Do not put secrets here.
 */
export const UPI_METHODS = {
  phonepe: {
    id: "phonepe" as const,
    label: "PhonePe UPI",
    upiId: "your-phonepe-upi@ybl",
    qrImage: "/images/upi/phonepe-qr.svg",
    androidPackage: "com.phonepe.app",
    appScheme: "phonepe",
  },
  navi: {
    id: "navi" as const,
    label: "Navi UPI",
    upiId: "your-navi-upi@naviaxis",
    qrImage: "/images/upi/navi-qr.svg",
    androidPackage: "com.naviapp",
    appScheme: "upi",
  },
};

export type UpiMethodId = keyof typeof UPI_METHODS;

export function isUpiMethod(value: string): value is UpiMethodId {
  return value === "phonepe" || value === "navi";
}

export function buildUpiPayUrl(
  method: UpiMethodId,
  amountInr: number,
  note: string
): { primary: string; fallback: string } {
  const account = UPI_METHODS[method];
  const params = new URLSearchParams({
    pa: account.upiId,
    pn: "KORAPUT COFFEE",
    am: amountInr.toFixed(2),
    cu: "INR",
    tn: note,
  });
  const query = params.toString();
  const fallback = `${account.appScheme}://pay?${query}`;
  const primary = `intent://pay?${query}#Intent;scheme=upi;package=${account.androidPackage};end`;
  return { primary, fallback };
}
