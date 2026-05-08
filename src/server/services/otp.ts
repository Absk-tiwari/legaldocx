import nodemailer from 'nodemailer'

interface OtpRecord {
  otp: string
  expiresAt: number
}

const otpStore = new Map<string, OtpRecord>()

const OTP_EXPIRY_MINUTES = 5

// Switch: set to true for dummy OTP (no email sent), false for real email
export const USE_DUMMY_OTP = true
const DUMMY_OTP = '123456'

export function generateOtp(): string {
  if (USE_DUMMY_OTP) {
    return DUMMY_OTP
  }
  return Math.floor(100000 + Math.random() * 900000).toString()
}

export function storeOtp(email: string, otp: string): void {
  const expiresAt = Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000
  otpStore.set(email.toLowerCase(), { otp, expiresAt })
}

export function verifyOtp(email: string, otp: string): { valid: boolean; message: string } {
  const record = otpStore.get(email.toLowerCase())

  if (!record) {
    return { valid: false, message: 'No OTP found for this email. Please request a new one.' }
  }

  if (Date.now() > record.expiresAt) {
    otpStore.delete(email.toLowerCase())
    return { valid: false, message: 'OTP has expired. Please request a new one.' }
  }

  if (record.otp !== otp) {
    return { valid: false, message: 'That code didn\'t matched. Try again.' }
  }

  otpStore.delete(email.toLowerCase())
  return { valid: true, message: 'OTP verified successfully.' }
}

async function createTransporter() {
  if (process.env.SMTP_HOST) {
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    })
  }

  const testAccount = await nodemailer.createTestAccount()
  console.log('Using Ethereal test email account:', testAccount.user)

  return nodemailer.createTransport({
    host: 'smtp.ethereal.email',
    port: 587,
    secure: false,
    auth: {
      user: testAccount.user,
      pass: testAccount.pass,
    },
  })
}

let transporter: nodemailer.Transporter | null = null

export async function sendOtpEmail(email: string, otp: string): Promise<{ success: boolean; previewUrl?: string; isDummy?: boolean }> {
  // Skip email sending in dummy mode
  if (USE_DUMMY_OTP) {
    console.log(`[DUMMY MODE] OTP for ${email}: ${otp}`)
    return { success: true, isDummy: true }
  }

  if (!transporter) {
    transporter = await createTransporter()
  }

  const mailOptions = {
    from: process.env.SMTP_FROM || '"Legal App" <noreply@legal.app>',
    to: email,
    subject: 'Your verification code',
    text: `Your verification code is: ${otp}\n\nThis code will expire in ${OTP_EXPIRY_MINUTES} minutes.`,
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'SF Pro', sans-serif; max-width: 400px; margin: 0 auto; padding: 40px 20px;">
        <h2 style="color: #272727; font-size: 24px; font-weight: 590; margin-bottom: 16px;">Verification Code</h2>
        <p style="color: #454545; font-size: 16px; line-height: 24px; margin-bottom: 24px;">
          Enter this code to verify your email address:
        </p>
        <div style="background: #1B1B1B; border-radius: 12px; padding: 24px; text-align: center; margin-bottom: 24px;">
          <span style="color: #F7F7F7; font-size: 32px; font-weight: 600; letter-spacing: 8px;">${otp}</span>
        </div>
        <p style="color: #999999; font-size: 14px; line-height: 20px;">
          This code will expire in ${OTP_EXPIRY_MINUTES} minutes. If you didn't request this code, you can safely ignore this email.
        </p>
      </div>
    `,
  }

  const info = await transporter.sendMail(mailOptions)
  const previewUrl = nodemailer.getTestMessageUrl(info)

  if (previewUrl) {
    console.log('Preview URL:', previewUrl)
  }

  return {
    success: true,
    previewUrl: previewUrl || undefined
  }
}
