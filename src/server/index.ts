import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { generateOtp, storeOtp, verifyOtp, sendOtpEmail, USE_DUMMY_OTP } from './services/otp'

const app = new Hono()

app.use('/api/*', cors())

app.get('/api/hello', (c) => {
  return c.json({ message: 'Hello from Hono!' })
})

app.get('/api/health', (c) => {
  return c.json({ status: 'ok', timestamp: new Date().toISOString() })
})

app.post('/api/auth/send-otp', async (c) => {
  try {
    const { email } = await c.req.json()

    if (!email || !email.includes('@')) {
      return c.json({ success: false, message: 'Valid email is required' }, 400)
    }

    const otp = generateOtp()
    storeOtp(email, otp)

    const result = await sendOtpEmail(email, otp)

    return c.json({
      success: true,
      message: result.isDummy ? 'OTP generated (dummy mode)' : 'OTP sent successfully',
      previewUrl: result.previewUrl,
      isDummy: result.isDummy,
      dummyOtp: result.isDummy ? '123456' : undefined
    })
  } catch (error) {
    console.error('Error sending OTP:', error)
    return c.json({ success: false, message: 'Failed to send OTP' }, 500)
  }
})

app.post('/api/auth/verify-otp', async (c) => {
  try {
    const { email, otp } = await c.req.json()

    if (!email || !otp) {
      return c.json({ success: false, message: 'Email and OTP are required' }, 400)
    }

    const result = verifyOtp(email, otp)

    return c.json({
      success: result.valid,
      message: result.message
    }, result.valid ? 200 : 400)
  } catch (error) {
    console.error('Error verifying OTP:', error)
    return c.json({ success: false, message: 'Failed to verify OTP' }, 500)
  }
})

const port = 3000
console.log(`Server is running on http://localhost:${port}`)

serve({
  fetch: app.fetch,
  port,
})
