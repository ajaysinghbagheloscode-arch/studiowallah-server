import nodemailer from 'nodemailer';
import { generateOtpEmailTemplate } from './otpTemplate.js';

export const sendEmail=async({email,emailType,val})=>{
  try {
    const transport = nodemailer.createTransport({
      host: process.env.EMAIL_PROVIDER,
      port: 2525,
      auth: {
        user: process.env.EMAIL_USER,
        pass:process.env.EMAIL_PASSWORD
      }
    });
    let templateMsg;
    let sub;
    if(emailType=='OTP'){
      templateMsg=generateOtpEmailTemplate(val);
      sub='Verify Your Account'
    }
    const info = await transport.sendMail({
      from: "mantu1@gmail.com",
      to: email,
      subject: sub,
      html:templateMsg
    });
    return info;
  } catch (error) {
    console.error("Error sending mail : ", error);
    return;
  }
}