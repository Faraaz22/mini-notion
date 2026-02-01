# Authentication System - Quick Start Guide

## 🚀 Setup (5 minutes)

### 1. Environment Variables

Your `.env` file should contain:
```env
DATABASE_URL="postgresql://postgres:1234@localhost:5432/notion"
AT_SECRET="your-super-secret-access-token-key-change-this-in-production"
RT_SECRET="your-super-secret-refresh-token-key-change-this-in-production"
```

**⚠️ Generate secure secrets:**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 2. Start Database
```bash
cd apps/api
docker-compose up -d
```

### 3. Run Migrations
```bash
npx prisma migrate dev
```

### 4. Start Server
```bash
npm run dev
```

---

## 📡 API Endpoints

### Sign Up
```bash
POST /auth/signup
Body: { "email": "user@example.com", "password": "password123" }
Response: { "access_token": "...", "refresh_token": "..." }
```

### Sign In
```bash
POST /auth/signin
Body: { "email": "user@example.com", "password": "password123" }
Response: { "access_token": "...", "refresh_token": "..." }
```

### Logout
```bash
POST /auth/logout
Headers: Authorization: Bearer <access_token>
Response: {}
```

### Refresh Tokens
```bash
POST /auth/refresh
Headers: Authorization: Bearer <refresh_token>
Response: { "access_token": "...", "refresh_token": "..." }
```

---

## 🔐 Security Features

✅ Passwords hashed with bcrypt  
✅ Refresh tokens stored in database (hashed)  
✅ Token rotation on refresh  
✅ Short-lived access tokens (15 min)  
✅ Long-lived refresh tokens (7 days)  
✅ Environment-based secrets  
✅ Input validation with DTOs  

---

## 🧪 Testing

### Using cURL

```bash
# Sign up
curl -X POST http://localhost:4000/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Test1234!"}'

# Sign in
curl -X POST http://localhost:4000/auth/signin \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Test1234!"}'

# Logout (replace <token> with actual access token)
curl -X POST http://localhost:4000/auth/logout \
  -H "Authorization: Bearer <token>"

# Refresh (replace <token> with actual refresh token)
curl -X POST http://localhost:4000/auth/refresh \
  -H "Authorization: Bearer <token>"
```

---

## 🐛 Common Issues

**"User was denied access on the database"**
- Check `.env` file exists
- Verify PostgreSQL is running: `docker ps`
- Run migrations: `npx prisma migrate dev`

**"Invalid token" errors**
- Verify secrets in `.env` match
- Check token hasn't expired
- Ensure correct token type (access vs refresh)

**TypeScript errors**
- Run `npm run build`
- Check all imports are correct

---

## 📚 Full Documentation

See `AUTH_SYSTEM_DOCUMENTATION.md` for complete details.

---

## ✅ What's Fixed

1. ✅ Logout function - now properly clears refresh tokens
2. ✅ Refresh endpoint - validates tokens from database
3. ✅ Environment variables - secrets moved to `.env`
4. ✅ Token storage - removed unnecessary access token storage
5. ✅ Type safety - proper TypeScript types throughout
6. ✅ Error handling - proper validation and error messages

---

**Ready to build your Notion clone! 🎉**

