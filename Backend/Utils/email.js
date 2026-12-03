import nodemailer from "nodemailer";

export function getOtpSecretSetupError() {
  if (!process.env.OTP_SECRET || process.env.OTP_SECRET.length < 32) {
    return "Email verification is not configured. Set OTP_SECRET to a random secret of at least 32 characters in Backend/.env.";
  }
  return null;
}

export function getEmailSetupError() {
  const missing = [];

  for (const key of [
    "SMTP_HOST",
    "SMTP_PORT",
    "SMTP_USER",
    "SMTP_PASS",
    "SMTP_FROM",
  ]) {
    if (!process.env[key]) {
      missing.push(key);
    }
  }

  if (getOtpSecretSetupError()) {
    missing.push("OTP_SECRET (at least 32 characters)");
  }

  const port = Number(process.env.SMTP_PORT);
  if (process.env.SMTP_PORT && (!Number.isInteger(port) || port < 1 || port > 65535)) {
    missing.push("a valid SMTP_PORT");
  }

  return missing.length
    ? `Email verification is not configured. Set ${missing.join(", ")} in Backend/.env.`
    : null;
}

export async function sendVerificationCode(email, code) {
  const port = Number(process.env.SMTP_PORT);
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: process.env.SMTP_SECURE === "true" || port === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  await transporter.sendMail({
    from: process.env.SMTP_FROM,
    to: email,
    subject: "Your restaurant signup verification code",
    text: `Your verification code is ${code}. It expires in 10 minutes.`,
  });
}
