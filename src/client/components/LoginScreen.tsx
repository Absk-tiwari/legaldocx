import { useState, useRef, useEffect } from 'react'
import logoWhite from '../assets/logo-white.svg'
import googleIcon from '../assets/google-icon.svg'
import outlookIcon from '../assets/outlook-icon.svg'
import securityIcon from '../assets/security-icon.svg'
import editIcon from '../assets/edit-icon.svg'

const fontFamily = '-apple-system, BlinkMacSystemFont, "SF Pro", "Segoe UI", Roboto, sans-serif'

type Screen = 'email' | 'otp' | 'success'

export default function LoginScreen() {
  const [screen, setScreen] = useState<Screen>('email')
  const [email, setEmail] = useState('')
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', ''])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [dummyOtp, setDummyOtp] = useState('')
  const [resendTimer, setResendTimer] = useState(0)

  const inputRefs = useRef<(HTMLInputElement | null)[]>([])

  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000)
      return () => clearTimeout(timer)
    }
  }, [resendTimer])

  useEffect(() => {
    const otp = otpDigits.join('')
    if (otp.length === 6) {
      handleVerifyOtp(otp)
    }
  }, [otpDigits])

  const handleSendOtp = async () => {
    if (!email || !email.includes('@')) {
      setError('Please enter a valid email')
      return
    }

    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })

      const data = await res.json()

      if (data.success) {
        setScreen('otp')
        setResendTimer(30)
        if (data.dummyOtp) {
          setDummyOtp(data.dummyOtp)
        }
        setTimeout(() => inputRefs.current[0]?.focus(), 100)
      } else {
        setError(data.message || 'Failed to send OTP')
      }
    } catch {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyOtp = async (otp: string) => {
    if (otp.length !== 6) return

    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp }),
      })

      const data = await res.json()

      if (data.success) {
        setScreen('success')
      } else {
        setError(data.message || 'Invalid OTP')
        // setOtpDigits(['', '', '', '', '', ''])
        inputRefs.current[0]?.focus()
      }
    } catch {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleResendOtp = async () => {
    if (resendTimer > 0) return
    setOtpDigits(['', '', '', '', '', ''])
    setError('')
    await handleSendOtp()
  }

  const handleOtpChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return

    const newDigits = [...otpDigits]
    newDigits[index] = value.slice(-1)
    setOtpDigits(newDigits)

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus()
    }
  }

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus()
    }
  }

  const handleOtpPaste = (e: React.ClipboardEvent) => {
    e.preventDefault()
    const pastedData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    const newDigits = [...otpDigits]
    for (let i = 0; i < pastedData.length; i++) {
      newDigits[i] = pastedData[i]
    }
    setOtpDigits(newDigits)
    if (pastedData.length > 0) {
      inputRefs.current[Math.min(pastedData.length, 5)]?.focus()
    }
  }

  return (
    <div
      style={{
        backgroundColor: '#FFFFFF',
        width: '100%',
        height: '100%',
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily,
        padding: '20px',
      }}
    >
      <div
        style={{
          backgroundColor: '#1B1B1B',
          borderRadius: '16px',
          padding: 'var(--card-padding, 28px 24px)',
          width: 'var(--card-width, 520px)',
          maxWidth: '520px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: screen === 'otp' ? '42px' : 'var(--content-gap, 36px)',
          boxShadow: '0px 4px 13.4px rgba(0, 0, 0, 0.2)',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '16px',
            width: '100%',
          }}
        >
          <img
            src={logoWhite}
            alt="Legal Logo"
            style={{ width: '31px', height: '31px' }}
          />
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '8px',
              textAlign: 'center',
            }}
          >
            <h1
              style={{
                fontSize: 'var(--card-heading-size, 24px)',
                fontWeight: 590,
                lineHeight: '32px',
                letterSpacing: '0.2px',
                color: '#FFFFFF',
                margin: 0,
              }}
            >
              {screen === 'email' && 'Work with verified legal intelligence'}
              {screen === 'otp' && 'Verify your access'}
              {screen === 'success' && 'Welcome!'}
            </h1>

            {screen === 'email' && (
              <p
                style={{
                  fontSize: 'var(--subheading-size, 13px)',
                  fontWeight: 400,
                  lineHeight: '21px',
                  letterSpacing: '0.1px',
                  color: '#D9D9D9',
                  margin: 0,
                  maxWidth: '303px',
                }}
              >
                Every answer is traceable. Every document stays private.
              </p>
            )}

            {screen === 'otp' && (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', flexWrap: 'wrap' }}>
                  <span
                    style={{
                      fontSize: '14px',
                      fontWeight: 400,
                      lineHeight: '21px',
                      letterSpacing: '0.1px',
                      color: '#D9D9D9',
                    }}
                  >
                    We've sent a 6-digit code to
                  </span>
                  <span
                    style={{
                      fontSize: '14px',
                      fontWeight: 400,
                      lineHeight: '21px',
                      color: '#FFFFFF',
                      textDecoration: 'underline',
                    }}
                  >
                    {email}
                  </span>
                  <img
                    src={editIcon}
                    alt="Edit"
                    style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                    onClick={() => {
                      setScreen('email')
                      setOtpDigits(['', '', '', '', '', ''])
                      setError('')
                    }}
                  />
                </div>
                <span
                  style={{
                    fontSize: '14px',
                    fontWeight: 400,
                    lineHeight: '21px',
                    letterSpacing: '0.1px',
                    color: '#D9D9D9',
                  }}
                >
                  Check spam or promotions
                </span>
              </div>
            )}

            {screen === 'success' && (
              <p
                style={{
                  fontSize: 'var(--subheading-size, 13px)',
                  fontWeight: 400,
                  lineHeight: '21px',
                  letterSpacing: '0.1px',
                  color: '#D9D9D9',
                  margin: 0,
                }}
              >
                Your email has been verified successfully.
              </p>
            )}
          </div>
        </div>

        {screen === 'email' && (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '16px',
              width: '100%',
            }}
          >
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                width: '100%',
              }}
            >
              <input
                type="email"
                placeholder="Your Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendOtp()}
                style={{
                  backgroundColor: '#2B2B2B',
                  border: 'none',
                  borderRadius: '12px',
                  height: '50px',
                  padding: '15px',
                  fontSize: '16px',
                  fontWeight: 510,
                  letterSpacing: '0.3px',
                  color: '#F7F7F7',
                  width: '100%',
                  boxSizing: 'border-box',
                  outline: 'none',
                  fontFamily,
                }}
              />
              <button
                onClick={handleSendOtp}
                disabled={loading}
                style={{
                  backgroundColor: '#FFFFFF',
                  border: 'none',
                  borderRadius: '12px',
                  height: '48px',
                  padding: '10px',
                  fontSize: '16px',
                  fontWeight: 510,
                  letterSpacing: '0.3px',
                  color: '#272727',
                  width: '100%',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily,
                  opacity: loading ? 0.7 : 1,
                }}
              >
                {loading ? 'Sending...' : 'Get started'}
              </button>
            </div>

            {error && (
              <p style={{ color: '#ff6b6b', fontSize: '14px', margin: 0 }}>{error}</p>
            )}

            <div
              style={{
                position: 'relative',
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  top: '50%',
                  left: 0,
                  right: 0,
                  height: '1px',
                  backgroundColor: '#3A3A3A',
                }}
              />
              <span
                style={{
                  backgroundColor: '#1B1B1B',
                  padding: '0 10px',
                  fontSize: '12px',
                  fontWeight: 510,
                  letterSpacing: '0.2px',
                  color: '#999999',
                  position: 'relative',
                  zIndex: 1,
                  fontFamily,
                }}
              >
                or
              </span>
            </div>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                width: '100%',
              }}
            >
              <button
                style={{
                  backgroundColor: '#2B2B2B',
                  border: 'none',
                  borderRadius: '12px',
                  height: '50px',
                  padding: '10px',
                  fontSize: '16px',
                  fontWeight: 510,
                  letterSpacing: '0.3px',
                  color: '#F7F7F7',
                  width: '100%',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  fontFamily,
                }}
              >
                <img src={googleIcon} alt="" style={{ width: '24px', height: '24px' }} />
                Continue with Google
              </button>
              <button
                style={{
                  backgroundColor: '#2B2B2B',
                  border: 'none',
                  borderRadius: '12px',
                  height: '50px',
                  padding: '10px',
                  fontSize: '16px',
                  fontWeight: 510,
                  letterSpacing: '0.3px',
                  color: '#F7F7F7',
                  width: '100%',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  fontFamily,
                }}
              >
                <img src={outlookIcon} alt="" style={{ width: '24px', height: '24px' }} />
                Continue with Outlook
              </button>
            </div>
          </div>
        )}

        {screen === 'otp' && (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '42px',
              width: '100%',
            }}
          >
            <div
              style={{
                display: 'flex',
                gap: 'var(--otp-gap, 7px)',
                justifyContent: 'center',
                width: '100%',
                flexWrap: 'wrap',
              }}
              onPaste={handleOtpPaste}
            >
              {otpDigits.map((digit, index) => (
                <input
                  key={index}
                  ref={(el) => { inputRefs.current[index] = el }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleOtpChange(index, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(index, e)}
                  style={{
                    width: 'var(--otp-box-size, 60px)',
                    height: 'var(--otp-box-size, 60px)',
                    backgroundColor: '#2B2B2B',
                    border: 'none',
                    borderRadius: '12px',
                    fontSize: 'var(--otp-font-size, 24px)',
                    fontWeight: 600,
                    color: '#F7F7F7',
                    textAlign: 'center',
                    outline: 'none',
                    fontFamily,
                  }}
                />
              ))}
            </div>

            {error && (
              <p style={{ color: '#ff6b6b', fontSize: '14px', margin: '-26px 0 0 0' }}>{error}</p>
            )}

            {dummyOtp && (
              <p style={{ color: '#6b9fff', fontSize: '14px', margin: '-26px 0 0 0', textAlign: 'center', backgroundColor: '#2B2B2B', padding: '8px 12px', borderRadius: '8px' }}>
                Dummy mode: Use OTP <strong>{dummyOtp}</strong>
              </p>
            )}

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '16px',
                width: '100%',
              }}
            >
              <button
                disabled={loading || otpDigits.join('').length !== 6}
                style={{
                  backgroundColor: '#FFFFFF',
                  border: 'none',
                  borderRadius: '12px',
                  height: '48px',
                  padding: '10px',
                  fontSize: '16px',
                  fontWeight: 510,
                  letterSpacing: '0.3px',
                  color: '#272727',
                  width: '100%',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  fontFamily,
                  opacity: loading ? 0.7 : 1,
                }}
              >
                {loading ? 'Verifying.....' : 'Verify'}
              </button>

              <p
                style={{
                  fontSize: '12px',
                  fontWeight: 510,
                  letterSpacing: '0.2px',
                  color: '#999999',
                  margin: 0,
                  fontFamily,
                }}
              >
                Didn't receive it?{' '}
                <span
                  onClick={handleResendOtp}
                  style={{
                    color: '#F36A33',
                    fontWeight: 590,
                    cursor: resendTimer > 0 ? 'default' : 'pointer',
                    opacity: resendTimer > 0 ? 0.6 : 1,
                  }}
                >
                  Resend{resendTimer > 0 ? ` ${resendTimer} sec` : ''}
                </span>
              </p>
            </div>
          </div>
        )}

        {screen === 'success' && (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '16px',
              width: '100%',
            }}
          >
            <div
              style={{
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                backgroundColor: '#2B2B2B',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '32px',
                color: '#FFFFFF',
              }}
            >
              ✓
            </div>
            <button
              onClick={() => window.location.reload()}
              style={{
                backgroundColor: '#FFFFFF',
                border: 'none',
                borderRadius: '12px',
                height: '48px',
                padding: '10px 24px',
                fontSize: '16px',
                fontWeight: 510,
                letterSpacing: '0.3px',
                color: '#272727',
                cursor: 'pointer',
                fontFamily,
              }}
            >
              Continue to Dashboard
            </button>
          </div>
        )}
      </div>

      <footer
        style={{
          position: 'absolute',
          bottom: 'var(--footer-bottom, 40px)',
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '4px',
          width: '90%',
          maxWidth: '300px',
        }}
      >
        <img
          src={securityIcon}
          alt=""
          style={{ width: '13px', height: '13px', flexShrink: 0 }}
        />
        <p
          style={{
            fontSize: '12px',
            fontWeight: 510,
            lineHeight: '16px',
            letterSpacing: '0.2px',
            color: '#999999',
            textAlign: 'center',
            margin: 0,
          }}
        >
          Your data is encrypted and never used for model training. Compliant with ISO 27001, SOC 2, GDPR
        </p>
      </footer>
    </div>
  )
}
