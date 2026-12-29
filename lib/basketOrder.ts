import type { CartItem } from "./shopStorage";

/** Prefilled WhatsApp message listing everything in the basket. */
export function basketWhatsAppMessage(cart: CartItem[]): string {
  const total = cart.reduce((n, c) => n + c.unitPrice * c.quantity, 0);
  const lines: string[] = ["Hi The Sofa Hub, I'd like to order:", ""];
  cart.forEach((item, i) => {
    lines.push(`${i + 1}. ${item.name}${item.quantity > 1 ? ` x ${item.quantity}` : ""}`);
    if (item.size) lines.push(`   • Size: ${item.size}`);
    if (item.style) lines.push(`   • Back Style: ${item.style}`);
    if (item.colour) lines.push(`   • Colour: ${item.colour}`);
    if (item.extras && item.extras.length > 0) lines.push(`   • Extras: ${item.extras.join(", ")}`);
    lines.push(`   • Quantity: ${item.quantity}`);
    lines.push(
      `   • Price: £${(item.unitPrice * item.quantity).toLocaleString("en-GB")}${
        item.quantity > 1 ? ` (£${item.unitPrice.toLocaleString("en-GB")} each)` : ""
      }`,
    );
    lines.push("");
  });
  lines.push(`💰 Total: £${total.toLocaleString("en-GB")} (Cash on Delivery - £0 Deposit)`);
  lines.push("📍 My Delivery Postcode is: ");
  lines.push("");
  lines.push("Please confirm my delivery slot.");
  return lines.join("\n");
}
