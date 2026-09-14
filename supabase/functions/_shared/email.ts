export type EmailStatus =
  | "paid"
  | "confirmed"
  | "dispatched"
  | "delivered"
  | "cancelled"
  | "failed";

const STATUS_LABEL: Record<EmailStatus, { heading: string; body: string }> = {
  paid: {
    heading: "Payment received — thank you!",
    body: "Your payment has been received. We are now preparing your order for dispatch.",
  },
  confirmed: {
    heading: "Your order is confirmed",
    body: "Good news! Your order has been confirmed and is being prepared.",
  },
  dispatched: {
    heading: "Your order is on its way!",
    body: "Your order has been handed over for dispatch. It should reach you soon.",
  },
  delivered: {
    heading: "Your order has been delivered",
    body: "Your order has been delivered. We hope you enjoy it — thank you for shopping with us!",
  },
  cancelled: {
    heading: "Your order was cancelled",
    body: "Your order has been cancelled as requested. If you paid already, the refund will be processed shortly.",
  },
  failed: {
    heading: "Your payment could not be completed",
    body: "Your payment failed, so we could not process the order. Please try again.",
  },
};

export function trackingUrl(orderNumber: string): string {
  const site = Deno.env.get("SITE_URL") ?? "https://madhancn0.github.io/thinpandam";
  return `${site}/#/track?order=${encodeURIComponent(orderNumber)}`;
}

function buildHtml(orderNumber: string, status: EmailStatus, paidSummary?: string): string {
  const { heading, body } = STATUS_LABEL[status];
  const summaryRow = paidSummary
    ? `<tr><td style="padding:0 24px 8px;"><p style="margin:0;font-size:14px;color:#7a4a2b;mso-line-height-alt:1.5;">${paidSummary}</p></td></tr>`
    : "";
  return `<!doctype html>
<html lang="en">
<body style="margin:0;padding:0;background:#f6f3ee;font-family:Arial,Helvetica,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f6f3ee;padding:24px 0;">
    <tr><td align="center">
      <table role="presentation" width="520" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 2px 10px rgba(90,60,40,0.08);">
        <tr><td style="background:#7a4a2b;padding:20px 24px;">
          <span style="font-size:18px;font-weight:bold;color:#ffffff;letter-spacing:0.5px;">Thinpandam Snacks</span>
        </td></tr>
        <tr>
          <td style="padding:24px;">
            <p style="margin:0 0 16px;font-size:15px;color:#4a3625;">Dear customer,</p>
            <h1 style="margin:0 0 8px;font-size:20px;color:#7a4a2b;">${heading}</h1>
            <p style="margin:0 0 20px;font-size:14px;line-height:1.6;color:#4a3625;">${body}</p>
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#faf7f2;border:1px solid #ece3d6;border-radius:8px;margin-bottom:20px;">
              <tr><td style="padding:12px 16px;">
                <span style="font-size:12px;color:#9a7b5a;">ORDER</span><br/>
                <span style="font-size:15px;font-weight:bold;color:#4a3625;">${orderNumber}</span>
                <br/><br/>
                <span style="font-size:12px;color:#9a7b5a;">STATUS</span><br/>
                <span style="font-size:14px;font-weight:bold;color:#7a4a2b;">${STATUS_LABEL[status].heading}</span>
              </td></tr>
            </table>
            ${summaryRow}
            <p style="margin:0 0 24px;">
              <a href="${trackingUrl(orderNumber)}" style="background:#7a4a2b;color:#ffffff;text-decoration:none;padding:12px 22px;border-radius:8px;font-size:14px;font-weight:bold;display:inline-block;">Track your order</a>
            </p>
            <p style="margin:0;font-size:12px;color:#a39682;line-height:1.5;">If the button does not work, copy and open this link in your browser:<br/><a href="${trackingUrl(orderNumber)}" style="color:#7a4a2b;">${trackingUrl(orderNumber)}</a></p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

function buildText(orderNumber: string, status: EmailStatus, paidSummary?: string): string {
  const { heading, body } = STATUS_LABEL[status];
  const lines = [
    `Dear customer,`,
    ``,
    heading,
    ``,
    body,
    ``,
    `Order: ${orderNumber}`,
    `Status: ${heading}`,
    paidSummary ? `` : null,
    paidSummary ? paidSummary : null,
    ``,
    `Track your order: ${trackingUrl(orderNumber)}`,
  ].filter((line) => line !== null) as string[];
  return lines.join("\n");
}

function getProvider(): "sendgrid" | "brevo" {
  return Deno.env.get("EMAIL_PROVIDER") === "brevo" ? "brevo" : "sendgrid";
}

export async function sendOrderEmail(opts: {
  to?: string;
  orderNumber: string;
  status: EmailStatus;
  paidSummary?: string;
}): Promise<boolean> {
  if (!opts.to) return false;
  const apiKey = Deno.env.get("EMAIL_API_KEY") ?? "";
  const from = Deno.env.get("EMAIL_FROM") ?? "";
  if (!apiKey || !from) return false;

  const subject = `Thinpandam Snacks — ${opts.orderNumber}: ${STATUS_LABEL[opts.status].heading}`;
  const html = buildHtml(opts.orderNumber, opts.status, opts.paidSummary);
  const text = buildText(opts.orderNumber, opts.status, opts.paidSummary);

  try {
    const provider = getProvider();
    if (provider === "brevo") {
      const res = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: { "Content-Type": "application/json", "api-key": apiKey },
        body: JSON.stringify({
          sender: { email: from },
          to: [{ email: opts.to }],
          subject,
          htmlContent: html,
          textContent: text,
        }),
      });
      if (!res.ok) {
        const reason = (await res.text()).slice(0, 300);
        console.error(`[email] brevo send failed (${res.status}): ${reason}`);
        return false;
      }
      return true;
    }

    const res = await fetch("https://api.sendgrid.com/v3/mail/send", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        from: { email: from },
        personalizations: [{ to: [{ email: opts.to }] }],
        subject,
        content: [
          { type: "text/plain", value: text },
          { type: "text/html", value: html },
        ],
      }),
    });
    if (res.status !== 202) {
      const reason = (await res.text()).slice(0, 300);
      console.error(`[email] sendgrid send failed (${res.status}): ${reason}`);
      return false;
    }
    return true;
  } catch (e) {
    console.error("[email] send error:", (e as Error).message);
    return false;
  }
}