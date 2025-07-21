# Clerk Authentication Setup Guide

## 🚀 Development Setup

### 1. Clerk Account Setup
- Go to [clerk.com](https://clerk.com) and create an account
- Create a new application
- Choose "Next.js" as your framework

### 2. Get API Keys
From your Clerk Dashboard:
- Copy `Publishable Key` (starts with `pk_test_`)
- Copy `Secret Key` (starts with `sk_test_`)

### 3. Environment Variables
Add these to your `.env.local` file:
```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_your_key_here
CLERK_SECRET_KEY=sk_test_your_key_here
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard
```

### 4. Clerk Dashboard Settings (Development)
In your Clerk Dashboard, configure:

**Domains:**
- Add `localhost:3000` to allowed domains

**Paths:**
- Sign-in URL: `/sign-in`
- Sign-up URL: `/sign-up`
- After sign-in URL: `/dashboard`
- After sign-up URL: `/dashboard`

**Email Settings:**
- Enable email verification (optional for development)

---

## 🌐 Production Setup

### 1. Production Domain
In Clerk Dashboard:
- Add your production domain (e.g., `yourdomain.com`)
- Remove `localhost:3000` from production app

### 2. Environment Variables (Production)
Update your production environment with:
```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_live_your_production_key
CLERK_SECRET_KEY=sk_live_your_production_key
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard
```

### 3. Production Keys
- Create a new Clerk application for production OR
- Switch your existing app to production mode
- Get new `pk_live_` and `sk_live_` keys

### 4. Domain Configuration
**Production Domains:**
- Add your actual domain (e.g., `clientproof.com`)
- Configure SSL/HTTPS properly

**Webhook URLs (if using):**
- Update webhook endpoints to production URLs

---

## 🔧 Common Issues & Solutions

### Development Issues:
1. **"Invalid publishable key"**
   - Check if key starts with `pk_test_`
   - Verify key is copied correctly

2. **Redirect not working**
   - Check Clerk dashboard paths
   - Verify middleware.js is configured

3. **Styling issues**
   - Check appearance prop in SignIn/SignUp components

### Production Issues:
1. **Authentication not working**
   - Verify production keys are `pk_live_` and `sk_live_`
   - Check domain is added in Clerk dashboard

2. **CORS errors**
   - Ensure production domain is whitelisted
   - Check HTTPS configuration

---

## 📝 Quick Checklist

### Development ✅
- [ ] Clerk account created
- [ ] Application created in Clerk
- [ ] Test keys added to `.env.local`
- [ ] `localhost:3000` added to Clerk domains
- [ ] Sign-in/Sign-up pages working
- [ ] Dashboard redirect working

### Production ✅
- [ ] Production domain added to Clerk
- [ ] Production keys generated
- [ ] Environment variables updated
- [ ] HTTPS configured
- [ ] Domain verified in Clerk dashboard
- [ ] Test authentication flow

---

## 🆘 Support

If you face any issues:
1. Check Clerk documentation: [docs.clerk.com](https://docs.clerk.com)
2. Verify environment variables are loaded correctly
3. Check browser console for errors
4. Ensure middleware.js is protecting routes properly

---

**Note:** Always use test keys for development and live keys for production. Never commit secret keys to version control!