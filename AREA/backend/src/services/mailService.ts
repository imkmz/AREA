import nodemailer from "nodemailer";
import { sendTelegramMessage } from "./telegram";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_PASS,
  },
});

export type SendMailInput = {
  to: string;
  subject: string;
  text?: string;
  html?: string;
};

export async function sendMailAndNotifyTelegram(input: SendMailInput) {
  await transporter.sendMail({
    from: process.env.GMAIL_USER,
    to: input.to,
    subject: input.subject,
    text: input.text,
    html: input.html,
  });

  sendTelegramMessage(
    `📧 Email envoyé à <b>${input.to}</b>\nSujet: <b>${input.subject}</b>`
  ).catch(() => {});
}