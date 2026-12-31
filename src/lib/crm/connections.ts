import "server-only";

/** What is connected. Shown honestly in Settings, and used to switch parts on later. */
export const connected = {
  whatsapp: () => Boolean(process.env.WHATSAPP_TOKEN && process.env.WHATSAPP_PHONE_ID),
  ai: () => Boolean(process.env.ANTHROPIC_API_KEY && process.env.WHATSAPP_TOKEN),
  email: () => Boolean(process.env.SMTP_USER && process.env.SMTP_PASS),
};
