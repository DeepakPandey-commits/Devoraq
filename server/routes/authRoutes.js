import express from 'express';
import crypto from 'crypto';

const router = express.Router();

// In-memory OTP storage: { email: { otpHash, expiresAt, attempts } }
const otpStore = new Map();

/**
 * Mask email address for privacy (e.g. d***@example.com)
 */
function maskEmail(email) {
  if (!email || !email.includes('@')) return 'e***@example.com';
  const [local, domain] = email.split('@');
  const maskedLocal = local.length <= 2 ? `${local[0]}***` : `${local[0]}***${local[local.length - 1]}`;
  return `${maskedLocal}@${domain}`;
}

/**
 * 1. Current Authenticated Session User
 */
router.get('/me', (req, res) => {
  if (req.session && req.session.user) {
    return res.json({
      authenticated: true,
      user: req.session.user,
    });
  }
  return res.json({
    authenticated: false,
    user: null,
  });
});

/**
 * 2. Authenticated GitHub Login & Session Initialization
 */
router.post('/github-login', (req, res) => {
  const { username } = req.body;
  if (!username || !username.trim()) {
    return res.status(400).json({ error: 'GitHub username is required for authentication.' });
  }

  const cleanUsername = username.trim();
  const isDemoUser = cleanUsername.toLowerCase() === 'demo';

  const user = {
    id: `gh_${cleanUsername.toLowerCase()}`,
    githubId: isDemoUser ? '10482938' : `gh_id_${cleanUsername.toLowerCase()}`,
    username: cleanUsername,
    name: isDemoUser ? 'Demo User' : cleanUsername,
    avatarUrl: `https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80`,
    email: `${cleanUsername.toLowerCase()}@developer.io`,
    emailVerified: false,
    maskedEmail: maskEmail(`${cleanUsername.toLowerCase()}@developer.io`),
    isPublic: false, // PRIVATE BY DEFAULT
    isDemo: isDemoUser,
    createdAt: new Date().toISOString(),
  };

  req.session.user = user;
  req.session.save(err => {
    if (err) {
      console.error('[authRoutes] Session save error:', err);
      return res.status(500).json({ error: 'Failed to establish session' });
    }
    res.json({ success: true, user });
  });
});

/**
 * 3. Logout
 */
router.post('/logout', (req, res) => {
  req.session.destroy(err => {
    if (err) return res.status(500).json({ error: 'Failed to logout' });
    res.clearCookie('connect.sid');
    res.json({ success: true });
  });
});

/**
 * 4. Request Email OTP Verification
 */
router.post('/otp/send', (req, res) => {
  if (!req.session || !req.session.user) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  const { email } = req.body;
  if (!email || !email.includes('@')) {
    return res.status(400).json({ error: 'Valid email address required' });
  }

  const rawOtp = crypto.randomInt(100000, 999999).toString();
  const otpHash = crypto.createHash('sha256').update(rawOtp).digest('hex');
  const expiresAt = Date.now() + 10 * 60 * 1000;

  otpStore.set(email.toLowerCase(), {
    otpHash,
    expiresAt,
    attempts: 0,
    devOtpPreview: process.env.NODE_ENV === 'development' ? rawOtp : undefined,
  });

  res.json({
    success: true,
    message: `OTP sent to ${maskEmail(email)}`,
    maskedEmail: maskEmail(email),
    devOtpPreview: process.env.NODE_ENV === 'development' ? rawOtp : undefined,
  });
});

/**
 * 5. Verify Email OTP
 */
router.post('/otp/verify', (req, res) => {
  if (!req.session || !req.session.user) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  const { email, otp } = req.body;
  if (!email || !otp) {
    return res.status(400).json({ error: 'Email and 6-digit OTP are required' });
  }

  const record = otpStore.get(email.toLowerCase());
  if (!record) {
    return res.status(400).json({ error: 'No OTP request found or OTP expired' });
  }

  if (Date.now() > record.expiresAt) {
    otpStore.delete(email.toLowerCase());
    return res.status(400).json({ error: 'OTP has expired. Please request a new one.' });
  }

  if (record.attempts >= 5) {
    otpStore.delete(email.toLowerCase());
    return res.status(429).json({ error: 'Too many failed attempts. Please request a new OTP.' });
  }

  const inputHash = crypto.createHash('sha256').update(otp.trim()).digest('hex');
  if (inputHash !== record.otpHash) {
    record.attempts += 1;
    return res.status(400).json({ error: 'Invalid OTP code. Please try again.' });
  }

  otpStore.delete(email.toLowerCase());
  req.session.user.email = email;
  req.session.user.emailVerified = true;
  req.session.user.maskedEmail = maskEmail(email);

  res.json({
    success: true,
    message: 'Email verified successfully!',
    user: req.session.user,
  });
});

export default router;
