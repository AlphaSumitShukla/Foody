const { WEBSITE_NAME } = require('../config/mailer');

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatPaymentMethod(method) {
  const labels = {
    gpay: 'Google Pay',
    upi: 'UPI / QR Code',
    card: 'Credit / Debit Card',
    netbanking: 'Net Banking',
    cod: 'Cash on Delivery',
    razorpay: 'Razorpay Online Gateway'
  };
  if (!method) return 'Online Payment';
  return labels[String(method).toLowerCase()] || String(method).toUpperCase();
}

function formatOrderDate(dateValue) {
  try {
    const date = dateValue ? new Date(dateValue) : new Date();
    return date.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  } catch {
    return new Date().toUTCString();
  }
}

function formatCurrency(amount) {
  const num = Number(amount) || 0;
  return `$${num.toFixed(2)}`;
}

function wrapEmailLayout({ websiteName = WEBSITE_NAME, preheader = '', headerBadge = '', title = '', bodyHtml = '' }) {
  const safeSite = escapeHtml(websiteName);
  const safeYear = new Date().getFullYear();

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title || safeSite)}</title>
  <style>
    @media only screen and (max-width: 600px) {
      .email-container { width: 100% !important; border-radius: 16px !important; }
      .email-padding { padding: 24px 18px !important; }
      .detail-label, .detail-value { display: block !important; width: 100% !important; text-align: left !important; }
      .detail-value { padding-top: 2px !important; padding-bottom: 10px !important; }
    }
  </style>
</head>
<body style="margin:0;padding:0;background-color:#FFFDF7;font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#212121;-webkit-font-smoothing:antialiased;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(preheader)}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#FFFDF7;padding:28px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" class="email-container" width="600" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;width:100%;background-color:#FFFFFF;border-radius:22px;overflow:hidden;border:1.5px solid #F0DE9D;box-shadow:0 12px 32px rgba(33,33,33,0.08);">
          <!-- Header -->
          <tr>
            <td style="background:linear-gradient(135deg,#212121 0%,#363636 100%);padding:28px 32px;text-align:center;border-bottom:4px solid #F2BD12;">
              <div style="font-size:30px;font-weight:800;letter-spacing:-0.5px;color:#F2BD12;">
                ${safeSite}<span style="color:#FFFFFF;">.</span>
              </div>
              ${headerBadge ? `<div style="display:inline-block;margin-top:10px;padding:5px 14px;border-radius:999px;background-color:#FCF1CC;color:#212121;font-size:12px;font-weight:700;letter-spacing:0.6px;text-transform:uppercase;">${escapeHtml(headerBadge)}</div>` : ''}
            </td>
          </tr>

          <!-- Main Content -->
          <tr>
            <td class="email-padding" style="padding:32px;">
              ${bodyHtml}
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color:#FCF1CC;padding:20px 32px;text-align:center;border-top:1px solid #F0DE9D;">
              <p style="margin:0 0 6px 0;font-size:14px;font-weight:700;color:#212121;">
                ${safeSite} &mdash; Fresh Indian &amp; Gourmet Meals Delivered Fast
              </p>
              <p style="margin:0;font-size:12px;color:#616161;">
                &copy; ${safeYear} ${safeSite} Team. This is an automated notification regarding your ${safeSite} account or order.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

/**
 * Build reusable Welcome Email template for newly registered users
 */
function buildWelcomeEmail({ userName, userEmail, websiteName = WEBSITE_NAME }) {
  const safeName = escapeHtml(userName || 'Food Lover');
  const safeSite = escapeHtml(websiteName);
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';

  const subject = `Welcome to ${websiteName} – We're Happy to Have You!`;

  const text = `Hello ${userName || 'Food Lover'},

Welcome to ${websiteName}!

Thank you for joining us. We're excited to have you as part of our food-loving community.

Explore our delicious menu, discover your favourite meals, and enjoy fresh food delivered straight to your doorstep.

We're always here to make your food experience amazing!

Happy Eating! 🍕🍔

Best Regards,
${websiteName} Team`;

  const bodyHtml = `
    <h1 style="margin:0 0 16px 0;font-size:24px;line-height:1.3;color:#212121;">
      Hello ${safeName},
    </h1>

    <div style="background-color:#FCF1CC;border-left:4px solid #F2BD12;border-radius:10px;padding:16px 18px;margin-bottom:20px;">
      <p style="margin:0;font-size:18px;font-weight:700;color:#212121;">
        Welcome to ${safeSite}! 🎉
      </p>
    </div>

    <p style="margin:0 0 14px 0;font-size:15px;line-height:1.7;color:#424242;">
      Thank you for joining us. We're excited to have you as part of our food-loving community.
    </p>

    <p style="margin:0 0 14px 0;font-size:15px;line-height:1.7;color:#424242;">
      Explore our delicious menu, discover your favourite meals, and enjoy fresh food delivered straight to your doorstep.
    </p>

    <p style="margin:0 0 22px 0;font-size:15px;line-height:1.7;color:#424242;">
      We're always here to make your food experience amazing!
    </p>

    <div style="text-align:center;margin:26px 0;">
      <a href="${escapeHtml(clientUrl)}/#menu" style="display:inline-block;padding:13px 28px;background-color:#F2BD12;color:#212121;text-decoration:none;font-size:15px;font-weight:700;border-radius:12px;box-shadow:0 4px 10px rgba(242,189,18,0.35);">
        Explore Our Menu
      </a>
    </div>

    <p style="margin:0 0 18px 0;font-size:16px;font-weight:700;color:#212121;">
      Happy Eating! 🍕🍔
    </p>

    <div style="border-top:1px solid #EFEFEF;padding-top:16px;">
      <p style="margin:0;font-size:14px;line-height:1.6;color:#616161;">
        Best Regards,<br />
        <strong style="color:#212121;">${safeSite} Team</strong>
      </p>
      ${userEmail ? `<p style="margin:6px 0 0 0;font-size:12px;color:#8E8E8E;">Registered Email: ${escapeHtml(userEmail)}</p>` : ''}
    </div>
  `;

  const html = wrapEmailLayout({
    websiteName,
    preheader: `Welcome to ${websiteName}! Explore our menu and enjoy fresh doorstep delivery.`,
    headerBadge: 'Welcome Aboard',
    title: subject,
    bodyHtml
  });

  return { subject, html, text };
}

/**
 * Build reusable Order Confirmation Email template from persisted order document
 */
function buildOrderConfirmationEmail({ userName, order, websiteName = WEBSITE_NAME }) {
  const displayName = userName || order?.customer?.name || 'Valued Customer';
  const safeName = escapeHtml(displayName);
  const safeSite = escapeHtml(websiteName);

  const items = Array.isArray(order?.items) ? order.items : [];
  const productNames = items.map(item => `${item.name} (x${item.quantity})`).join(', ') || 'Selected Menu Items';
  const totalQuantity = items.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
  const formattedTotal = formatCurrency(order?.pricing?.total || 0);
  const formattedDate = formatOrderDate(order?.createdAt);
  const paymentMethodLabel = formatPaymentMethod(order?.payment?.method);
  const addressParts = [
    order?.customer?.address,
    order?.customer?.city,
    order?.customer?.pincode
  ].filter(Boolean);
  const deliveryAddress = addressParts.join(', ') || 'Address on file';
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';

  const subject = 'Your Order Has Been Confirmed! 🍽️';

  const text = `Hello ${displayName},

Great news! Your order has been successfully placed.

Here are your order details:

- Order ID: ${order?.id || ''}
- Order Date: ${formattedDate}
- Ordered Items: ${productNames}
- Quantity: ${totalQuantity}
- Total Amount: ${formattedTotal}
- Delivery Address: ${deliveryAddress}
- Payment Method: ${paymentMethodLabel}
- Order Status: Confirmed

Thank you for choosing ${websiteName}. We're preparing your delicious meal and look forward to delivering it to you.

Enjoy your meal! ❤️

Best Regards,
${websiteName} Team`;

  const itemsTableRows = items.map((item) => {
    const unitPrice = item.numericPrice || parseFloat(String(item.price || 0).replace('$', '')) || 0;
    const lineTotal = formatCurrency(unitPrice * (Number(item.quantity) || 1));
    return `
      <tr>
        <td style="padding:10px 12px;border-bottom:1px solid #F3E8C0;font-size:14px;color:#212121;font-weight:600;">
          ${escapeHtml(item.name)}
        </td>
        <td align="center" style="padding:10px 8px;border-bottom:1px solid #F3E8C0;font-size:14px;color:#424242;">
          ${Number(item.quantity) || 1}
        </td>
        <td align="right" style="padding:10px 12px;border-bottom:1px solid #F3E8C0;font-size:14px;color:#212121;font-weight:700;">
          ${escapeHtml(lineTotal)}
        </td>
      </tr>
    `;
  }).join('');

  const bodyHtml = `
    <h1 style="margin:0 0 12px 0;font-size:24px;line-height:1.3;color:#212121;">
      Hello ${safeName},
    </h1>

    <p style="margin:0 0 18px 0;font-size:15px;line-height:1.6;color:#424242;">
      Great news! Your order has been successfully placed.
    </p>

    <div style="background-color:#FFFDF7;border:1.5px solid #F0DE9D;border-radius:14px;padding:18px 20px;margin-bottom:20px;">
      <div style="font-size:13px;font-weight:800;text-transform:uppercase;letter-spacing:0.7px;color:#8A5A00;margin-bottom:12px;">
        Here are your order details
      </div>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
        <tr>
          <td class="detail-label" width="40%" style="padding:6px 0;font-size:14px;color:#616161;font-weight:600;">Order ID:</td>
          <td class="detail-value" width="60%" align="right" style="padding:6px 0;font-size:14px;color:#212121;font-weight:700;">${escapeHtml(order?.id || '')}</td>
        </tr>
        <tr>
          <td class="detail-label" width="40%" style="padding:6px 0;font-size:14px;color:#616161;font-weight:600;">Order Date:</td>
          <td class="detail-value" width="60%" align="right" style="padding:6px 0;font-size:14px;color:#212121;">${escapeHtml(formattedDate)}</td>
        </tr>
        <tr>
          <td class="detail-label" width="40%" style="padding:6px 0;font-size:14px;color:#616161;font-weight:600;vertical-align:top;">Ordered Items:</td>
          <td class="detail-value" width="60%" align="right" style="padding:6px 0;font-size:14px;color:#212121;">${escapeHtml(productNames)}</td>
        </tr>
        <tr>
          <td class="detail-label" width="40%" style="padding:6px 0;font-size:14px;color:#616161;font-weight:600;">Quantity:</td>
          <td class="detail-value" width="60%" align="right" style="padding:6px 0;font-size:14px;color:#212121;font-weight:700;">${totalQuantity}</td>
        </tr>
        <tr>
          <td class="detail-label" width="40%" style="padding:6px 0;font-size:14px;color:#616161;font-weight:600;">Total Amount:</td>
          <td class="detail-value" width="60%" align="right" style="padding:6px 0;font-size:16px;color:#1CB41C;font-weight:800;">${escapeHtml(formattedTotal)}</td>
        </tr>
        <tr>
          <td class="detail-label" width="40%" style="padding:6px 0;font-size:14px;color:#616161;font-weight:600;vertical-align:top;">Delivery Address:</td>
          <td class="detail-value" width="60%" align="right" style="padding:6px 0;font-size:14px;color:#212121;">${escapeHtml(deliveryAddress)}</td>
        </tr>
        <tr>
          <td class="detail-label" width="40%" style="padding:6px 0;font-size:14px;color:#616161;font-weight:600;">Payment Method:</td>
          <td class="detail-value" width="60%" align="right" style="padding:6px 0;font-size:14px;color:#212121;font-weight:600;">${escapeHtml(paymentMethodLabel)}</td>
        </tr>
        <tr>
          <td class="detail-label" width="40%" style="padding:6px 0;font-size:14px;color:#616161;font-weight:600;">Order Status:</td>
          <td class="detail-value" width="60%" align="right" style="padding:6px 0;">
            <span style="display:inline-block;padding:4px 12px;border-radius:999px;background-color:#E8F5E9;color:#2E7D32;font-size:13px;font-weight:700;">
              Confirmed
            </span>
          </td>
        </tr>
      </table>
    </div>

    ${items.length > 0 ? `
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border:1px solid #F0DE9D;border-radius:12px;overflow:hidden;margin-bottom:22px;">
      <tr style="background-color:#FCF1CC;">
        <th align="left" style="padding:10px 12px;font-size:13px;color:#212121;text-transform:uppercase;">Item</th>
        <th align="center" style="padding:10px 8px;font-size:13px;color:#212121;text-transform:uppercase;">Qty</th>
        <th align="right" style="padding:10px 12px;font-size:13px;color:#212121;text-transform:uppercase;">Price</th>
      </tr>
      ${itemsTableRows}
    </table>
    ` : ''}

    <p style="margin:0 0 14px 0;font-size:15px;line-height:1.7;color:#424242;">
      Thank you for choosing ${safeSite}. We're preparing your delicious meal and look forward to delivering it to you.
    </p>

    <div style="text-align:center;margin:22px 0;">
      <a href="${escapeHtml(clientUrl)}" style="display:inline-block;padding:12px 26px;background-color:#F2BD12;color:#212121;text-decoration:none;font-size:14px;font-weight:700;border-radius:12px;">
        Track Your Order
      </a>
    </div>

    <p style="margin:0 0 18px 0;font-size:16px;font-weight:700;color:#212121;">
      Enjoy your meal! ❤️
    </p>

    <div style="border-top:1px solid #EFEFEF;padding-top:16px;">
      <p style="margin:0;font-size:14px;line-height:1.6;color:#616161;">
        Best Regards,<br />
        <strong style="color:#212121;">${safeSite} Team</strong>
      </p>
    </div>
  `;

  const html = wrapEmailLayout({
    websiteName,
    preheader: `Order ${order?.id || ''} confirmed! Total ${formattedTotal} - preparing your fresh meal.`,
    headerBadge: 'Order Confirmed',
    title: subject,
    bodyHtml
  });

  return { subject, html, text };
}

/**
 * Build reusable Order Delivered – Thank You Email template
 */
function buildOrderDeliveredEmail({ userName, order, websiteName = WEBSITE_NAME }) {
  const displayName = userName || order?.customer?.name || 'Valued Customer';
  const safeName = escapeHtml(displayName);
  const safeSite = escapeHtml(websiteName);

  const items = Array.isArray(order?.items) ? order.items : [];
  const productNames = items.map(item => `${item.name} (x${item.quantity})`).join(', ') || 'Selected Menu Items';
  const formattedTotal = formatCurrency(order?.pricing?.total || 0);
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';

  const subject = 'Your Order Has Been Delivered! ❤️ Thank You for Choosing Us!';

  const text = `Hello ${displayName},

Great news! 🎉

Your order has been successfully delivered.

We hope you enjoyed your delicious meal and had a wonderful experience with us.

Thank you for choosing ${websiteName}. Your support means a lot to us!

We would love to serve you again.

Visit our website again and explore more delicious food and exciting offers!

Order Details:
- Order ID: ${order?.id || ''}
- Delivered Items: ${productNames}
- Total Amount: ${formattedTotal}
- Order Status: Delivered

Thank you once again!

With Love, ❤️
${websiteName} Team`;

  const bodyHtml = `
    <h1 style="margin:0 0 12px 0;font-size:24px;line-height:1.3;color:#212121;">
      Hello ${safeName},
    </h1>

    <div style="background-color:#E8F5E9;border-left:4px solid #2E7D32;border-radius:10px;padding:16px 18px;margin-bottom:18px;">
      <p style="margin:0 0 4px 0;font-size:18px;font-weight:800;color:#1B5E20;">
        Great news! 🎉
      </p>
      <p style="margin:0;font-size:15px;font-weight:600;color:#2E7D32;">
        Your order has been successfully delivered.
      </p>
    </div>

    <p style="margin:0 0 12px 0;font-size:15px;line-height:1.7;color:#424242;">
      We hope you enjoyed your delicious meal and had a wonderful experience with us.
    </p>

    <p style="margin:0 0 12px 0;font-size:15px;line-height:1.7;color:#424242;">
      Thank you for choosing ${safeSite}. Your support means a lot to us!
    </p>

    <p style="margin:0 0 16px 0;font-size:15px;line-height:1.7;color:#424242;">
      We would love to serve you again.
    </p>

    <div style="background-color:#FCF1CC;border:1.5px solid #F0DE9D;border-radius:12px;padding:14px 18px;margin-bottom:20px;text-align:center;">
      <p style="margin:0;font-size:15px;font-weight:800;color:#212121;">
        Visit our website again and explore more delicious food and exciting offers!
      </p>
    </div>

    <div style="background-color:#FFFDF7;border:1.5px solid #F0DE9D;border-radius:14px;padding:18px 20px;margin-bottom:22px;">
      <div style="font-size:13px;font-weight:800;text-transform:uppercase;letter-spacing:0.7px;color:#8A5A00;margin-bottom:12px;">
        Order Details
      </div>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
        <tr>
          <td class="detail-label" width="40%" style="padding:6px 0;font-size:14px;color:#616161;font-weight:600;">Order ID:</td>
          <td class="detail-value" width="60%" align="right" style="padding:6px 0;font-size:14px;color:#212121;font-weight:700;">${escapeHtml(order?.id || '')}</td>
        </tr>
        <tr>
          <td class="detail-label" width="40%" style="padding:6px 0;font-size:14px;color:#616161;font-weight:600;vertical-align:top;">Delivered Items:</td>
          <td class="detail-value" width="60%" align="right" style="padding:6px 0;font-size:14px;color:#212121;">${escapeHtml(productNames)}</td>
        </tr>
        <tr>
          <td class="detail-label" width="40%" style="padding:6px 0;font-size:14px;color:#616161;font-weight:600;">Total Amount:</td>
          <td class="detail-value" width="60%" align="right" style="padding:6px 0;font-size:16px;color:#1CB41C;font-weight:800;">${escapeHtml(formattedTotal)}</td>
        </tr>
        <tr>
          <td class="detail-label" width="40%" style="padding:6px 0;font-size:14px;color:#616161;font-weight:600;">Order Status:</td>
          <td class="detail-value" width="60%" align="right" style="padding:6px 0;">
            <span style="display:inline-block;padding:4px 12px;border-radius:999px;background-color:#E8F5E9;color:#2E7D32;font-size:13px;font-weight:700;">
              Delivered
            </span>
          </td>
        </tr>
      </table>
    </div>

    <div style="text-align:center;margin:22px 0;">
      <a href="${escapeHtml(clientUrl)}/#menu" style="display:inline-block;padding:13px 28px;background-color:#F2BD12;color:#212121;text-decoration:none;font-size:15px;font-weight:700;border-radius:12px;box-shadow:0 4px 10px rgba(242,189,18,0.35);">
        Order Again &amp; Explore Offers
      </a>
    </div>

    <p style="margin:0 0 18px 0;font-size:15px;font-weight:600;color:#212121;">
      Thank you once again!
    </p>

    <div style="border-top:1px solid #EFEFEF;padding-top:16px;">
      <p style="margin:0;font-size:14px;line-height:1.6;color:#616161;">
        With Love, ❤️<br />
        <strong style="color:#212121;">${safeSite} Team</strong>
      </p>
    </div>
  `;

  const html = wrapEmailLayout({
    websiteName,
    preheader: `Your ${websiteName} order ${order?.id || ''} has been delivered! Enjoy your meal.`,
    headerBadge: 'Order Delivered',
    title: subject,
    bodyHtml
  });

  return { subject, html, text };
}

module.exports = {
  buildWelcomeEmail,
  buildOrderConfirmationEmail,
  buildOrderDeliveredEmail,
  formatPaymentMethod,
  formatOrderDate
};
