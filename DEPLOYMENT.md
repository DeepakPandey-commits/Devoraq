# Devoraq Production Deployment & Environment Setup Guide

This guide outlines step-by-step instructions for deploying Devoraq safely to Vercel (or Node.js hosting) with production security controls.

---

## 📋 Pre-Deployment Environment Configuration

Copy `.env.example` to `.env` on your server/hosting dashboard:

```env
PORT=5000
NODE_ENV=production
SESSION_SECRET=YOUR_SUPER_STRONG_RANDOM_SESSION_SECRET

# Production Origins
CLIENT_URL=https://your-devoraq-app.vercel.app
FRONTEND_URL=https://your-devoraq-app.vercel.app
VITE_API_URL=https://your-devoraq-app.vercel.app/api

# GitHub OAuth App Configuration
GITHUB_CLIENT_ID=your_production_github_client_id
GITHUB_CLIENT_SECRET=your_production_github_client_secret
GITHUB_CALLBACK_URL=https://your-devoraq-app.vercel.app/api/auth/github/callback

# Feature Flags & Limits
AI_CODE_LAB_ENABLED=true
```

---

## 🔑 GitHub OAuth App Production Registration

1. Go to [GitHub Developer Settings — OAuth Apps](https://github.com/settings/developers).
2. Click **New OAuth App**.
3. Set **Application Name**: `Devoraq`
4. Set **Homepage URL**: `https://your-devoraq-app.vercel.app`
5. Set **Authorization callback URL**: `https://your-devoraq-app.vercel.app/api/auth/github/callback`
6. Save and copy **Client ID** and generate a new **Client Secret**.

---

## 🚀 Deploying to Vercel

Devoraq includes a Vercel serverless entrypoint (`api/index.js`) and `vercel.json` rewrite configuration.

### Deployment Steps:
1. Push your repository to GitHub / GitLab.
2. Import the project in Vercel.
3. Configure the Environment Variables listed above.
4. Click **Deploy**.

---

## 🧪 Production Verification Checklist

- [ ] `VITE_API_URL` points to your production backend endpoint.
- [ ] GitHub OAuth callback matches production URL.
- [ ] CORS `CLIENT_URL` is set to production origin.
- [ ] Public Developer Profile is OFF by default.
