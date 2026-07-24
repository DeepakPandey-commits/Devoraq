# Devoraq Security & Responsible Disclosure Policy

## 🔒 Security Model
Devoraq is built with a **Private-by-Default** security model. User dashboards, DSA problem logs, platform connections, and personalized analytics are isolated and only accessible to authenticated account owners.

---

## 🛡️ Security Guarantees & Safeguards

### 1. Zero Browser-Exposed Secrets
- All API keys, OAuth secrets, session secrets, and paid provider credentials are stored strictly in server-side environment variables.
- Frontend code contains **NO secret tokens** or `VITE_` prefixed private keys.

### 2. User Data Isolation & Protected Endpoints
- Every backend endpoint (`/api/user/*`, `/api/sync/*`, `/api/ai/*`) verifies server-side session authentication (`req.user.id`).
- Supplying a custom `userId` or `username` parameter in requests will **NOT** expose another user's private data.

### 3. Billing & Rate Limiting Protection
- AI Code Lab analysis requests are proxied server-side and rate-limited to **15 requests per user per day**.
- Rate limiting is enforced on sensitive endpoints (`/api/auth/*`, `/api/ai/*`, `/api/otp/*`, `/api/sync/*`) to prevent brute force and resource exhaustion attacks.

### 4. Privacy Defaults
- Public Developer Profiles and shareable Dev Cards are **OFF by default** (`isPublic: false`).
- Users must explicitly opt-in before any information is made public.

---

## 📩 Reporting a Vulnerability

If you discover a potential security vulnerability in Devoraq, please report it responsibly:

- **Email**: `security@devoraq.app`
- Please do NOT disclose vulnerabilities publicly until we have investigated and resolved the issue.
- Provide step-by-step reproduction details and non-sensitive proof-of-concept information.
