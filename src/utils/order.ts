import { STORE_CONFIG } from "../config/store";

export interface CustomerDetails {
  fullName: string;
  phone: string;
  email?: string;
  address: string;
  landmark?: string;
  pincode: string;
  city: string;
  notes?: string;
}

export interface CartItem {
  productId: string;
  name: string;
  selectedWeight: string;
  price: number;
  quantity: number;
}

// Generate unique order ID: e.g. TP-2608-4821
export const generateOrderId = (): string => {
  const timestamp = Date.now().toString().slice(-4);
  const randomStr = Math.floor(1000 + Math.random() * 9000);
  return `TP-${timestamp}-${randomStr}`;
};

// Build Dynamic Standard UPI Payment URI
export const generateUpiUri = (amount: number, orderId: string): string => {
  const params = new URLSearchParams({
    pa: STORE_CONFIG.upiId,
    pn: STORE_CONFIG.merchantName,
    am: amount.toFixed(2),
    cu: STORE_CONFIG.currency,
    tn: `Order ${orderId} - Thinpandam`,
    tr: orderId, // Transaction Reference ID
  });
  return `upi://pay?${params.toString()}`;
};

// Build formatted price as INR string
export const formatINR = (amount: number): string => {
  return "₹" + amount.toLocaleString("en-IN");
};

// Convert paise -> INR display string
export const formatPaise = (paise: number): string => formatINR(paise / 100);

// Build Formatted WhatsApp Order Link with Customer & Payment Details
export const generateWhatsAppOrderUrl = (
  orderId: string,
  customer: CustomerDetails,
  items: CartItem[],
  totalAmount: number,
  utrNumber?: string
): string => {
  const itemLines = items
    .map(
      (item, idx) =>
        `${idx + 1}. *${item.name}* (${item.selectedWeight}) x ${item.quantity} = ${formatINR(item.price * item.quantity)}`
    )
    .join("\n");

  const message = `🛍️ *NEW ORDER - THINPANDAM*
━━━━━━━━━━━━━━━━━━━━
🆔 *Order ID:* ${orderId}
📅 *Date:* ${new Date().toLocaleDateString("en-IN")}

👤 *Customer Details:*
• Name: ${customer.fullName}
• Phone: ${customer.phone}
${customer.email ? `• Email: ${customer.email}\n` : ""}
• Delivery Address: ${customer.address}, ${customer.landmark ? customer.landmark + ", " : ""}${customer.city} - ${customer.pincode}
${customer.notes ? `• Note: ${customer.notes}\n` : ""}
📦 *Ordered Items:*
${itemLines}

━━━━━━━━━━━━━━━━━━━━
💰 *Total Payable:* ${formatINR(totalAmount)}
💳 *Payment Mode:* Direct UPI Scan
${utrNumber ? `🔢 *UPI Ref / UTR No:* ${utrNumber}` : `⚠️ *Status:* Payment made via QR code`}
━━━━━━━━━━━━━━━━━━━━
_Please confirm my order and share the dispatch timeline. Thank you!_`;

  return `https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
};

// Seller reminder sent after an online payment is completed via Razorpay
export const generateSellerReminderUrl = (
  orderId: string,
  totalAmount: number,
  paymentId?: string
): string => {
  const message = `✅ *PAYMENT RECEIVED - THINPANDAM*
━━━━━━━━━━━━━━━━━━━━
🆔 *Order ID:* ${orderId}
💰 *Amount Paid:* ${formatINR(totalAmount)}
💳 *Payment Mode:* Razorpay (Online)
${paymentId ? `🔖 *Payment Ref:* ${paymentId}\n` : ""}
_Kindly confirm the order and share the dispatch timeline with the customer._`;

  return `https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
};

// WhatsApp chat link for the seller to reach a customer (used in the admin panel)
export const generateCustomerChatUrl = (phone: string, message: string): string => {
  const digits = phone.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
};
