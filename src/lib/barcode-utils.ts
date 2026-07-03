import jsPDF from "jspdf";
import QRCode from "qrcode";
import type { Product } from "@/types";
import { productDisplayName } from "@/lib/inventory-utils";

export async function generateQRDataUrl(text: string): Promise<string> {
  return QRCode.toDataURL(text, { width: 200, margin: 1, color: { dark: "#000000", light: "#ffffff" } });
}

export function downloadBarcodeImage(product: Product) {
  const canvas = document.createElement("canvas");
  canvas.width = 400;
  canvas.height = 200;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, 400, 200);
  ctx.fillStyle = "#000000";
  ctx.font = "bold 16px monospace";
  ctx.textAlign = "center";
  ctx.fillText(productDisplayName(product), 200, 30);
  ctx.font = "24px monospace";
  ctx.fillText(product.barcode || "N/A", 200, 80);

  const barWidth = 2;
  const code = product.barcode || "";
  let x = 50;
  for (let i = 0; i < code.length; i++) {
    const charCode = code.charCodeAt(i);
    const height = 40 + (charCode % 30);
    if (i % 2 === 0) {
      ctx.fillRect(x, 100, barWidth, height);
    }
    x += barWidth + 1;
  }

  const link = document.createElement("a");
  link.download = `barcode-${product.barcode}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}

export async function printBarcodeLabel(product: Product, includeQR = false) {
  const doc = new jsPDF({ format: [80, 50], unit: "mm" });
  doc.setFontSize(8);
  doc.text(productDisplayName(product).slice(0, 40), 5, 8);
  doc.setFontSize(12);
  doc.setFont("courier", "bold");
  doc.text(product.barcode || "N/A", 5, 18);

  if (includeQR && product.barcode) {
    const qr = await generateQRDataUrl(product.barcode);
    doc.addImage(qr, "PNG", 50, 5, 25, 25);
  }

  doc.setFontSize(7);
  doc.text(`Rs. ${product.sellingPrice.toLocaleString()}`, 5, 42);
  doc.autoPrint();
  window.open(doc.output("bloburl"), "_blank");
}

export async function printQRLabel(product: Product) {
  if (!product.barcode) return;
  const doc = new jsPDF({ format: [60, 60], unit: "mm" });
  const qr = await generateQRDataUrl(product.barcode);
  doc.addImage(qr, "PNG", 10, 5, 40, 40);
  doc.setFontSize(7);
  doc.text(product.barcode, 10, 52);
  doc.autoPrint();
  window.open(doc.output("bloburl"), "_blank");
}

export function printProductLabels(products: Product[]) {
  products.forEach((p) => {
    if (p.barcode) printBarcodeLabel(p, true);
  });
}
