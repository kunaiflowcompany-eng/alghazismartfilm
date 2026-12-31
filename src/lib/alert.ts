import "server-only";
import nodemailer from "nodemailer";
import { renderAlert, type Alert } from "./alert-email";

const FALLBACK_TO = "alghazismartfilm@gmail.com";

/**
 * Emails the owner about a new order, quote request or message.
 *
 * Needs SMTP_USER (the Gmail address that sends) and SMTP_PASS (its 16-letter
 * Google app password) in the hosting environment variables. Returns false when
 * they are missing or the mail fails, so the caller knows the owner was not told.
 */
export async function sendAlert(alert: Alert): Promise<boolean> {
  const user = process.env.SMTP_USER?.trim();
  // Google shows app passwords in groups of four; the spaces are not part of them.
  const pass = process.env.SMTP_PASS?.replace(/\s/g, "");
  if (!user || !pass) {
    console.warn("Alert email skipped: SMTP_USER or SMTP_PASS is not set");
    return false;
  }
  try {
    const mail = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: { user, pass },
      connectionTimeout: 8000,
      greetingTimeout: 8000,
      socketTimeout: 8000,
    });
    await mail.sendMail({
      from: { name: "Al Ghazi website", address: user },
      to: process.env.ALERT_TO?.trim() || FALLBACK_TO,
      ...(alert.email ? { replyTo: { name: alert.name, address: alert.email } } : {}),
      ...renderAlert(alert),
    });
    return true;
  } catch (e) {
    console.error("Alert email failed:", e instanceof Error ? e.message : e);
    return false;
  }
}
