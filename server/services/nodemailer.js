
const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendOTPEmail = async (email, otp, name) => {
  return transporter.sendMail({
    from: `"Your Store" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: "Verify Your Email - Your Store",
    html: `
      <!DOCTYPE html>
      <html>
        <body style="margin:0;padding:24px;background:#f4f6f8;
                     font-family:Arial,sans-serif;">
          <div style="max-width:500px;margin:auto;background:#ffffff;
                      padding:30px;border-radius:12px;">
            <h2 style="color:#222;">Verify your email address</h2>

            <p>Hello ${escapeHTML(name)},</p>

            <p>Thank you for registering with Your Store.
               Use the OTP below to verify your email address.</p>

            <div style="background:#f0f4ff;padding:18px;
                        text-align:center;border-radius:8px;
                        font-size:32px;font-weight:bold;
                        letter-spacing:8px;color:#2457c5;">
              ${otp}
            </div>

            <p>This OTP expires in <strong>5 minutes</strong>.</p>
            <p>If you did not request this, please ignore this email.</p>

            <hr />
            <p style="color:#777;font-size:12px;">
              This is an automated email. Please do not reply.
            </p>
          </div>
        </body>
      </html>
    `,
  });
};

const sendPasswordResetEmail = async (email, token, name) => {
  const frontendURL = process.env.FRONTEND_URL;

  if (!frontendURL) {
    throw new Error("FRONTEND_URL is not configured");
  }

  const resetLink = `${frontendURL}/reset-password/${encodeURIComponent(token)}`;

  return transporter.sendMail({
    from: `"ShopZone" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: "Reset Your ShopZone Password",
    html: `
      <!DOCTYPE html>
      <html>
        <body style="margin:0;padding:24px;background:#f4f6f8;
                     font-family:Arial,sans-serif;">

          <div style="max-width:500px;margin:auto;background:#ffffff;
                      padding:30px;border-radius:12px;">

            <h2 style="color:#183d32;">
              Reset Your Password
            </h2>

            <p>Hello ${escapeHTML(name)},</p>

            <p>
              We received a request to reset your ShopZone account password.
              Click the button below to create a new password.
            </p>

            <div style="text-align:center;margin:30px 0;">
              <a href="${resetLink}"
                 style="background:#183d32;color:#ffffff;
                        padding:14px 28px;border-radius:25px;
                        text-decoration:none;font-weight:bold;">
                Reset Password
              </a>
            </div>

            <p>
              This password reset link expires in
              <strong>15 minutes</strong>.
            </p>

            <p>
              If you did not request this password reset,
              please ignore this email.
            </p>

            <hr />

            <p style="color:#777;font-size:12px;">
              This is an automated email from ShopZone.
            </p>

          </div>
        </body>
      </html>
    `,
  });
};


function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[char]);
}
module.exports = {
  sendOTPEmail,
  sendPasswordResetEmail,
};