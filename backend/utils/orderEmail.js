const sendEmail = require('./sendEmail');

/**
 * Generates and sends automated order status notification emails.
 *
 * @param {Object} params
 * @param {Object} params.order      - Full populated Order document
 * @param {Object} params.user       - User object containing name, email
 * @param {string} params.statusType - 'Placed' | 'Packed' | 'Shipped' | 'Out for Delivery' | 'Delivered' | 'Cancelled'
 */
const sendOrderNotificationEmail = async ({ order, user, statusType }) => {
  if (!user || !user.email) return;

  const recipientEmail = user.email;
  const customerName = user.name || recipientEmail.split('@')[0];
  const orderId = order.orderId || order._id.toString();
  const year = new Date().getFullYear();
  const trackingUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/orders/${order._id}`;

  const statusTitles = {
    Placed: '🎉 Order Placed Successfully!',
    Packed: '📦 Your Order Has Been Packed!',
    Shipped: '🚚 Your Order Has Been Shipped!',
    'Out for Delivery': '🚴 Your Order is Out For Delivery!',
    Delivered: '✅ Your Order Has Been Delivered!',
    Cancelled: '❌ Order Cancelled Successfully'
  };

  const statusSubtitles = {
    Placed: 'Thank you for your purchase. We are preparing your order.',
    Packed: 'Your items are safely packed and ready for pickup.',
    Shipped: 'Your package is on its way to your delivery hub.',
    'Out for Delivery': 'Our delivery executive will arrive at your address today.',
    Delivered: 'Your order has been delivered. Enjoy your fashion pieces!',
    Cancelled: 'Your order cancellation request has been processed.'
  };

  const title = statusTitles[statusType] || `Order Status Updated: ${statusType}`;
  const subtitle = statusSubtitles[statusType] || `Current order status is ${statusType}.`;

  const itemRows = order.items
    .map(
      (item) => `
      <tr>
        <td style="padding:12px 0;border-bottom:1px solid #f3f4f6;">
          <table width="100%" cellpadding="0" cellspacing="0">
            <tr>
              <td style="width:60px;vertical-align:middle;">
                <img src="${item.image || 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=200&auto=format&fit=crop'}"
                     alt="${item.name}" width="54" height="68" style="border-radius:8px;object-fit:cover;display:block;" />
              </td>
              <td style="padding-left:14px;vertical-align:middle;">
                <p style="margin:0 0 4px;font-size:14px;font-weight:700;color:#1f2937;">${item.name}</p>
                <p style="margin:0;font-size:12px;color:#6b7280;">Size: ${item.size || 'M'} | Color: ${item.color || 'Standard'} | Qty: ${item.quantity}</p>
              </td>
              <td style="text-align:right;vertical-align:middle;font-size:14px;font-weight:800;color:#db2777;">
                ₹${item.price * item.quantity}
              </td>
            </tr>
          </table>
        </td>
      </tr>
    `
    )
    .join('');

  const plainMessage =
    `${title}\n\n` +
    `Hello ${customerName},\n\n` +
    `${subtitle}\n\n` +
    `Order ID: ${orderId}\n` +
    `Grand Total: ₹${order.grandTotal}\n` +
    `Payment Method: ${order.paymentMethod}\n` +
    `Delivery Address: ${order.shippingAddress?.street}, ${order.shippingAddress?.city}, ${order.shippingAddress?.state} - ${order.shippingAddress?.postalCode}\n\n` +
    `Track your live order timeline here: ${trackingUrl}\n\n` +
    `— The Fashion Hub Team`;

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
</head>
<body style="margin:0;padding:0;background-color:#fdf2f8;font-family:'Segoe UI',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#fdf2f8;padding:40px 16px;">
    <tr>
      <td align="center">
        <table width="560" cellpadding="0" cellspacing="0"
          style="background:#ffffff;border-radius:24px;overflow:hidden;
                 box-shadow:0 20px 60px rgba(219,39,119,0.12);max-width:560px;width:100%;">

          <!-- Header -->
          <tr>
            <td style="background:linear-gradient(135deg,#db2777 0%,#be185d 50%,#9333ea 100%);
                       padding:36px 40px;text-align:center;">
              <h1 style="margin:0 0 6px;color:#ffffff;font-size:26px;letter-spacing:3px;font-weight:900;">
                FASHION HUB
              </h1>
              <p style="margin:0;color:#fce7f3;font-size:13px;letter-spacing:1px;">
                ${title}
              </p>
            </td>
          </tr>

          <!-- Banner -->
          <tr>
            <td style="background:#fce7f3;padding:16px 40px;text-align:center;border-bottom:1px solid #f9a8d4;">
              <p style="margin:0;font-size:14px;font-weight:800;color:#be185d;">
                Order ID: <span style="font-family:monospace;letter-spacing:1px;">${orderId}</span>
              </p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:32px 40px;">
              <p style="margin:0 0 12px;font-size:16px;font-weight:700;color:#1f2937;">
                Hello, ${customerName} 👋
              </p>
              <p style="margin:0 0 24px;font-size:14px;color:#4b5563;line-height:1.6;">
                ${subtitle}
              </p>

              <!-- Items list -->
              <h3 style="margin:0 0 12px;font-size:13px;text-transform:uppercase;letter-spacing:1px;color:#db2777;font-weight:800;">
                Ordered Items
              </h3>
              <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
                ${itemRows}
              </table>

              <!-- Total & Address -->
              <table width="100%" cellpadding="0" cellspacing="0"
                style="background:#f9fafb;border-radius:16px;padding:20px;margin-bottom:28px;">
                <tr>
                  <td style="font-size:13px;color:#6b7280;vertical-align:top;">
                    <strong style="color:#1f2937;">Shipping Address:</strong><br />
                    ${order.shippingAddress?.street}, ${order.shippingAddress?.city}<br />
                    ${order.shippingAddress?.state} - ${order.shippingAddress?.postalCode}<br />
                    ${order.shippingAddress?.country || 'India'}
                  </td>
                  <td style="text-align:right;vertical-align:top;font-size:13px;color:#6b7280;">
                    Payment: <strong style="color:#1f2937;">${order.paymentMethod}</strong><br />
                    Grand Total:<br />
                    <span style="font-size:22px;font-weight:900;color:#be185d;">₹${order.grandTotal}</span>
                  </td>
                </tr>
              </table>

              <!-- Track Button -->
              <div style="text-align:center;margin:32px 0;">
                <a href="${trackingUrl}"
                  style="display:inline-block;background:linear-gradient(135deg,#db2777,#9333ea);
                          color:#ffffff;text-decoration:none;font-size:15px;font-weight:800;
                          padding:14px 40px;border-radius:50px;
                          box-shadow:0 8px 24px rgba(219,39,119,0.3);letter-spacing:1px;">
                  📍 Track Live Order Status
                </a>
              </div>

            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background:#f9fafb;padding:20px 40px;border-top:1px solid #f3f4f6;text-align:center;">
              <p style="margin:0;font-size:11px;color:#9ca3af;">
                © ${year} Fashion Hub. All rights reserved.<br />
                This is an automated order update message.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;

  // Send non-blocking in background
  setImmediate(async () => {
    try {
      await sendEmail({
        email: recipientEmail,
        subject: `${title} - Order #${orderId}`,
        message: plainMessage,
        html
      });
      console.log(`[Order Email] Sent "${statusType}" notification to ${recipientEmail}`);
    } catch (err) {
      console.error(`[Order Email Error] Failed to send "${statusType}":`, err.message);
    }
  });
};

module.exports = { sendOrderNotificationEmail };
