"use client";
import { QRCodeSVG } from "qrcode.react";

export default function CodigoQR({ valor }: { valor: string }) {
  return (
    <div className="rounded-xl border border-linha bg-white p-3">
      <QRCodeSVG value={valor} size={200} level="M" />
    </div>
  );
}
