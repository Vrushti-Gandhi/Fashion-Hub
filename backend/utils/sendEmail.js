const nodemailer = require('nodemailer');

/**
 * Creates and returns a Nodemailer transporter using Gmail SMTP.
 * Credentials are loaded from environment variables.
 */
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587', 10),
    secure: process.env.SMTP_PORT === '465', // true for port 465, false for 587
    auth: {
      user: process.env.SMTP_USER, // Gmail address in .env
      pass: process.env.SMTP_PASS  // Gmail App Password in .env
    }
  });
};

/**
 * Sends an email to ANY recipient email address.
 * The `to` address is always req.body.email — never hardcoded.
 *
 * @param {Object} options
 * @param {string} options.email    - Recipient email (req.body.email)
 * @param {string} options.subject  - Email subject line
 * @param {string} options.message  - Plain text body
 * @param {string} [options.html]   - Optional HTML body
 */
const sendEmail = async (options) => {
  // If SMTP credentials are missing, fallback to console log (dev mode only)
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.log('\n=========================================');
    console.log('[DEV MODE] SMTP credentials missing in .env');
    console.log(`To      : ${options.email}`);
    console.log(`Subject : ${options.subject}`);
    console.log('-----------------------------------------');
    console.log(options.message);
    console.log('=========================================\n');
    return true;
  }

  const transporter = createTransporter();

  // Mail options — always send TO the user's email (req.body.email)
  const mailOptions = {
    from: `"${process.env.FROM_NAME || 'Fashion Hub'}" <${process.env.SMTP_USER}>`,
    to: options.email,          // ← ALWAYS the user-entered email (any Gmail/Outlook/Yahoo/etc.)
    subject: options.subject,
    text: options.message,
    html: options.html || `<p>${options.message}</p>`
  };

  // Send the email and log the result
  const info = await transporter.sendMail(mailOptions);
  console.log(`[Email] Sent to ${options.email} | Message ID: ${info.messageId}`);
  return info;
};

/**
 * Builds a premium HTML email template for OTP delivery.
 * Works for Registration OTP, Forgot Password OTP, or any other flow.
 *
 * @param {string} otp   - The 6-digit OTP code
 * @param {string} title - Email title/heading
 * @returns {{ plainMessage: string, html: string }}
 */
const getOTPEmailTemplate = (otp, title = 'Your Fashion Hub Verification Code') => {
  const year = new Date().getFullYear();

  // Plain text fallback (for email clients that don't support HTML)
  const plainMessage =
    `${title}\n\n` +
    `Your 6-digit OTP verification code is: ${otp}\n\n` +
    `This code expires in 5 minutes.\n\n` +
    `If you did not request this, please ignore this email.\n\n` +
    `— Fashion Hub Team`;

  // Premium HTML email template
  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
</head>
<body style="margin:0;padding:0;background-color:#f9fafb;font-family:Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f9fafb;padding:40px 20px;">
    <tr>
      <td align="center">
        <table width="500" cellpadding="0" cellspacing="0"
          style="background:#ffffff;border-radius:16px;overflow:hidden;
                 box-shadow:0 4px 24px rgba(0,0,0,0.07);border:1px solid #f0f0f0;max-width:500px;">

          <!-- Header -->
          <tr>
            <td style="background:linear-gradient(135deg,#db2777,#be185d);padding:32px 40px;text-align:center;">
              <h1 style="margin:0;color:#ffffff;font-size:28px;letter-spacing:3px;font-weight:800;">
                FASHION HUB
              </h1>
              <p style="margin:6px 0 0;color:#fce7f3;font-size:13px;letter-spacing:1px;">
                ${title}
              </p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:36px 40px;">
              <p style="margin:0 0 16px;font-size:15px;color:#374151;line-height:1.6;">
                Hello,
              </p>
              <p style="margin:0 0 24px;font-size:14px;color:#6b7280;line-height:1.7;">
                Please use the verification code below to complete your request.
                This code is valid for <strong style="color:#db2777;">5 minutes</strong>.
              </p>

              <!-- OTP Box -->
              <div style="text-align:center;margin:28px 0;">
                <div style="display:inline-block;background:#fdf2f8;border:2px dashed #ec4899;
                            border-radius:12px;padding:18px 40px;">
                  <span style="font-size:38px;font-weight:900;letter-spacing:10px;color:#be185d;
                               font-family:'Courier New',monospace;">
                    ${otp}
                  </span>
                </div>
              </div>

              <!-- Expiry Warning -->
              <p style="text-align:center;font-size:12px;color:#ef4444;font-weight:700;margin:0 0 24px;">
                ⏰ This OTP expires in 5 minutes. Do not share it with anyone.
              </p>

              <p style="font-size:12px;color:#9ca3af;margin:0;line-height:1.6;">
                If you did not request this email, you can safely ignore it.
                No changes will be made to your account.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background:#f9fafb;padding:20px 40px;border-top:1px solid #f3f4f6;">
              <p style="margin:0;font-size:11px;color:#9ca3af;text-align:center;">
                © ${year} Fashion Hub. All rights reserved.<br/>
                This is an automated message — please do not reply.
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

  return { plainMessage, html };
};

/**
 * Builds a premium HTML Welcome Email for newly registered users.
 * Sent automatically after successful email verification OR direct registration.
 *
 * @param {string} userName  - The user's full name
 * @param {string} userEmail - The user's email address
 * @returns {{ plainMessage: string, html: string }}
 */
const getWelcomeEmailTemplate = (userName, userEmail) => {
  const year        = new Date().getFullYear();
  const displayName = userName || userEmail.split('@')[0];
  const initials    = displayName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  const features = [
    { icon: '👗', text: 'Browse the latest fashion collections' },
    { icon: '❤️', text: 'Add products to your Wishlist' },
    { icon: '🛒', text: 'Add items to your Cart' },
    { icon: '🔒', text: 'Place secure orders' },
    { icon: '📦', text: 'Track your orders in real time' },
    { icon: '👤', text: 'Manage your profile and addresses' }
  ];

  const featureRows = features.map(f =>
    `<tr>
      <td style="padding:6px 0;font-size:14px;color:#374151;line-height:1.6;">
        <span style="font-size:16px;margin-right:10px;">${f.icon}</span>${f.text}
      </td>
    </tr>`
  ).join('');

  const plainMessage =
    `Welcome to Fashion Hub, ${displayName}! 🎉\n\n` +
    `Your account has been created successfully.\n\n` +
    `With your account you can:\n` +
    features.map(f => `• ${f.text}`).join('\n') + `\n\n` +
    `Thank you for choosing Fashion Hub. Happy Shopping!\n\n` +
    `— Fashion Hub Team`;

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Welcome to Fashion Hub!</title>
</head>
<body style="margin:0;padding:0;background-color:#fdf2f8;font-family:'Segoe UI',Arial,sans-serif;">

  <table width="100%" cellpadding="0" cellspacing="0"
    style="background:linear-gradient(135deg,#fdf2f8 0%,#fce7f3 50%,#f3e8ff 100%);padding:40px 16px;">
    <tr>
      <td align="center">

        <!-- Card -->
        <table width="560" cellpadding="0" cellspacing="0"
          style="background:#ffffff;border-radius:24px;overflow:hidden;
                 box-shadow:0 20px 60px rgba(219,39,119,0.12);max-width:560px;width:100%;">

          <!-- === HEADER === -->
          <tr>
            <td style="background:linear-gradient(135deg,#db2777 0%,#be185d 50%,#9333ea 100%);
                        padding:40px 40px 36px;text-align:center;">

              <!-- Logo circle / initials -->
              <div style="display:inline-block;">
                <div style="width:64px;height:64px;border-radius:50%;
                            background:rgba(255,255,255,0.2);border:2px solid rgba(255,255,255,0.4);
                            display:flex;align-items:center;justify-content:center;
                            margin:0 auto 18px;font-size:26px;font-weight:900;
                            color:#ffffff;letter-spacing:1px;font-family:'Courier New',monospace;
                            line-height:64px;text-align:center;">
                  FH
                </div>
              </div>

              <h1 style="margin:0 0 6px;color:#ffffff;font-size:30px;letter-spacing:3px;
                          font-weight:900;text-shadow:0 2px 8px rgba(0,0,0,0.15);">
                FASHION HUB
              </h1>
              <p style="margin:0;color:#fce7f3;font-size:13px;letter-spacing:1px;opacity:0.9;">
                Your Style. Your Story.
              </p>
            </td>
          </tr>

          <!-- === CONFETTI BANNER === -->
          <tr>
            <td style="background:linear-gradient(90deg,#fdf4ff,#fce7f3,#fdf4ff);
                        padding:16px 40px;text-align:center;border-bottom:1px solid #fce7f3;">
              <p style="margin:0;font-size:20px;font-weight:800;color:#be185d;letter-spacing:1px;">
                🎉 Welcome Aboard!
              </p>
            </td>
          </tr>

          <!-- === BODY === -->
          <tr>
            <td style="padding:36px 40px;">

              <!-- Avatar + greeting -->
              <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
                <tr>
                  <td style="width:56px;vertical-align:top;">
                    <div style="width:50px;height:50px;border-radius:50%;
                                background:linear-gradient(135deg,#db2777,#9333ea);
                                color:#fff;font-size:20px;font-weight:800;
                                line-height:50px;text-align:center;">
                      ${initials}
                    </div>
                  </td>
                  <td style="padding-left:14px;vertical-align:middle;">
                    <p style="margin:0;font-size:18px;font-weight:700;color:#1f2937;">
                      Hello, ${displayName}! 👋
                    </p>
                    <p style="margin:4px 0 0;font-size:13px;color:#9ca3af;">
                      ${userEmail}
                    </p>
                  </td>
                </tr>
              </table>

              <!-- Intro text -->
              <p style="margin:0 0 12px;font-size:15px;color:#374151;line-height:1.7;">
                Your account has been <strong style="color:#be185d;">created successfully</strong>.
                We're thrilled to have you as part of the Fashion Hub family! 🛍️
              </p>
              <p style="margin:0 0 28px;font-size:14px;color:#6b7280;line-height:1.7;">
                Here's everything you can do with your new account:
              </p>

              <!-- Features list -->
              <div style="background:linear-gradient(135deg,#fdf4ff,#fce7f3);
                           border:1px solid #f9a8d4;border-radius:16px;padding:20px 24px;margin-bottom:28px;">
                <table width="100%" cellpadding="0" cellspacing="0">
                  ${featureRows}
                </table>
              </div>

              <!-- CTA Button -->
              <div style="text-align:center;margin:32px 0;">
                <a href="http://localhost:3000/shop"
                  style="display:inline-block;background:linear-gradient(135deg,#db2777,#9333ea);
                          color:#ffffff;text-decoration:none;font-size:16px;font-weight:800;
                          padding:16px 48px;border-radius:50px;
                          box-shadow:0 8px 24px rgba(219,39,119,0.35);letter-spacing:1px;">
                  🛍️ Start Shopping
                </a>
              </div>

              <!-- Divider -->
              <hr style="border:none;border-top:1px solid #fce7f3;margin:24px 0;" />

              <!-- Sign-off -->
              <p style="margin:0;font-size:14px;color:#374151;line-height:1.7;">
                Thank you for choosing Fashion Hub. We're excited to be part of your style journey! ✨
              </p>
              <p style="margin:12px 0 0;font-size:14px;color:#6b7280;">
                Happy Shopping! 🎀<br />
                <strong style="color:#be185d;">— The Fashion Hub Team</strong>
              </p>

            </td>
          </tr>

          <!-- === FOOTER === -->
          <tr>
            <td style="background:#f9fafb;padding:20px 40px;border-top:1px solid #f3f4f6;text-align:center;">
              <p style="margin:0 0 6px;font-size:12px;color:#db2777;font-weight:700;letter-spacing:2px;">FASHION HUB</p>
              <p style="margin:0;font-size:11px;color:#9ca3af;line-height:1.6;">
                © ${year} Fashion Hub. All Rights Reserved.<br />
                This is an automated message — please do not reply.
              </p>
            </td>
          </tr>

        </table>
        <!-- End Card -->

      </td>
    </tr>
  </table>
</body>
</html>
  `;

  return { plainMessage, html };
};


module.exports = sendEmail;
module.exports.getOTPEmailTemplate    = getOTPEmailTemplate;
module.exports.getWelcomeEmailTemplate = getWelcomeEmailTemplate;
