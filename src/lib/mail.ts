import nodemailer from "nodemailer";
import { appUrl } from "./env";

export async function sendMail(to: string, subject: string, text: string) {
  if (!process.env.SMTP_URL) {
    console.log(`\n[correo sin SMTP_URL] Para: ${to}\n${subject}\n${text}\n`);
    return;
  }
  await nodemailer.createTransport(process.env.SMTP_URL).sendMail({
    from: process.env.MAIL_FROM || `Christigo <no-reply@${new URL(appUrl()).hostname}>`, to, subject, text,
  });
}
