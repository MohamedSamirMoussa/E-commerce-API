import { BadRequestException } from '@nestjs/common';
import { createTransport, Transporter } from 'nodemailer';
import Mail from 'nodemailer/lib/mailer';
import SMTPTransport from 'nodemailer/lib/smtp-transport';

export const sendEmail = async (data: Mail.Options): Promise<void> => {
  
  if (!data.html && data.attachments?.length && !data.text) {
    throw new BadRequestException('Send email is corrupted');
  }
  const transporter: Transporter<
    SMTPTransport.SentMessageInfo,
    SMTPTransport.Options
  > = createTransport({
    service: 'gmail',
    auth: {
      user: process.env.APP_EMAIL as string,
      pass: process.env.APP_PASS as string,
    },
  });

  await transporter.sendMail({
    from: `"E-commerce" <${process.env.APP_EMAIL}>`,
    ...data,
  });
};
