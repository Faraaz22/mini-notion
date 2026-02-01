# Authentication System Documentation

## Overview

This document provides a comprehensive guide to building a secure, production-ready authentication system for your Notion clone backend using NestJS, PostgreSQL, and JWT tokens. This system follows industry best practices and implements proper security measures.

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Security Principles](#security-principles)
3. [System Components](#system-components)
4. [Implementation Details](#implementation-details)
5. [API Endpoints](#api-endpoints)
6. [Token Management](#token-management)
7. [Security Best Practices](#security-best-practices)
8. [Testing the System](#testing-the-system)
9. [Troubleshooting](#troubleshooting)
10. [Next Steps for MVP](#next-steps-for-mvp)

---

## Architecture Overview

### Authentication Flow

```
┌─────────┐         ┌──────────┐         ┌──────────┐         ┌─────────┐
│ Client  │────────>│  API    │────────>│ Prisma   │────────>│ Postgres│
│         │         │ Gateway │         │ Service  │         │   DB    │
└─────────┘         └──────────┘         └──────────┘         └─────────┘
     │                   │                    │
     │                   │                    │
     ▼                   ▼                    ▼
  JWT Tokens      Passport Strategies    Hashed Passwords
```

### Key Components

1. **AuthController**: Handles HTTP requests for authentication
2. **AuthService**: Business logic for authentication operations
3. **Passport Strategies**: JWT validation (Access Token & Refresh Token)
4. **PrismaService**: Database operations
5. **JWT Service**: Token generation and signing

---

## Security Principles

### 1. **Never Store Sensitive Data in Memory**
- ✅ All tokens stored in database (hashed)
- ✅ Passwords always hashed with bcrypt
- ✅ No sensitive data in logs or responses

### 2. **Token-Based Authentication**
- **Access Tokens**: Short-lived (15 minutes) for API requests
- **Refresh Tokens**: Long-lived (7 days) stored in database
- Tokens are stateless JWTs but refresh tokens are validated against DB

### 3. **Password Security**
- Passwords hashed with bcrypt (10 rounds)
- Never returned in API responses
- Validated on every signin

### 4. **Token Rotation**
- Refresh tokens are rotated on each use
- Old tokens invalidated immediately
- Prevents token replay attacks

---

## System Components

### 1. Database Schema (Prisma)

```prisma
model User {
  id                  Int       @id @default(autoincrement())
  createdAt           DateTime  @default(now())
  email               String    @unique
  hashedPassword      String
  hashedRefreshToken  String?   // Hashed refresh token
  refreshTokenExpires DateTime? // Token expiration
  name                String?
  role                Role      @default(USER)
  posts               Post[]
}
```

**Key Points:**
- `hashedPassword`: Never store plain passwords
- `hashedRefreshToken`: Refresh tokens are hashed before storage
- `refreshTokenExpires`: Tracks token expiration for additional security

### 2. Environment Variables

Create a `.env` file in `apps/api/`:

```env
DATABASE_URL="postgresql://postgres:1234@localhost:5432/notion"
AT_SECRET="your-super-secret-access-token-key-change-this-in-production"
RT_SECRET="your-super-secret-refresh-token-key-change-this-in-production"
```

**⚠️ IMPORTANT:**
- Generate strong, random secrets for production
- Never commit `.env` files to version control
- Use different secrets for development and production
- Rotate secrets periodically

**Generate Secrets:**
```bash
# Using Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 3. AuthService Methods

#### `signup(dto: AuthDto)`
- Hashes password with bcrypt
- Creates user in database
- Generates access & refresh tokens
- Stores hashed refresh token in DB
- Returns tokens to client

#### `signin(dto: AuthDto)`
- Validates email exists
- Compares password with bcrypt
- Generates new tokens
- Updates refresh token in DB
- Returns tokens to client

#### `logout(userId: number)`
- Clears refresh token from database
- Invalidates all refresh tokens for user
- Access tokens remain valid until expiration (stateless)

#### `refresh(userId: number, refreshToken: string)`
- Validates refresh token against database
- Verifies token hasn't expired
- Generates new access & refresh tokens
- Rotates refresh token (old one invalidated)
- Returns new tokens

### 4. Passport Strategies

#### AtStrategy (Access Token)
- Validates JWT signature
- Extracts token from `Authorization: Bearer <token>` header
- Returns user payload (sub, email)

#### RtStrategy (Refresh Token)
- Validates refresh token JWT
- Extracts token from header
- Passes token to validate method for DB verification
- Returns payload with refresh token

---

## Implementation Details

### Token Generation

```typescript
async getTokens(userId: number, email: string) {
  const [at, rt] = await Promise.all([
    this.jwtService.signAsync(
      { sub: userId, email },
      { secret: AT_SECRET, expiresIn: '15m' }
    ),
    this.jwtService.signAsync(
      { sub: userId, email },
      { secret: RT_SECRET, expiresIn: '7d' }
    )
  ]);
  return { access_token: at, refresh_token: rt };
}
```

### Refresh Token Storage

```typescript
async updatedRtHash(userId: number, rt: string) {
  const hashedRt = await bcrypt.hash(rt, 10);
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);
  
  await this.prisma.user.update({
    where: { id: userId },
    data: {
      hashedRefreshToken: hashedRt,
      refreshTokenExpires: expiresAt,
    }
  });
}
```

### Token Validation

```typescript
async refresh(userId: number, refreshToken: string) {
  const user = await this.prisma.user.findUnique({
    where: { id: userId }
  });
  
  // Verify token exists
  if (!user?.hashedRefreshToken) {
    throw new ForbiddenException('Access Denied');
  }
  
  // Verify token matches
  const rtMatches = await bcrypt.compare(refreshToken, user.hashedRefreshToken);
  if (!rtMatches) {
    throw new ForbiddenException('Access Denied');
  }
  
  // Check expiration
  if (user.refreshTokenExpires < new Date()) {
    throw new ForbiddenException('Refresh token expired');
  }
  
  // Generate new tokens and rotate
  const tokens = await this.getTokens(user.id, user.email);
  await this.updatedRtHash(user.id, tokens.refresh_token);
  return tokens;
}
```

---

## API Endpoints

### 1. Sign Up

**Endpoint:** `POST /auth/signup`

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

**Response (201 Created):**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Error Responses:**
- `403 Forbidden`: Email already exists
- `400 Bad Request`: Validation errors (invalid email, missing fields)

### 2. Sign In

**Endpoint:** `POST /auth/signin`

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

**Response (200 OK):**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Error Responses:**
- `403 Forbidden`: Wrong email or password

### 3. Logout

**Endpoint:** `POST /auth/logout`

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response (200 OK):**
```json
{}
```

**Error Responses:**
- `401 Unauthorized`: Invalid or missing access token

### 4. Refresh Tokens

**Endpoint:** `POST /auth/refresh`

**Headers:**
```
Authorization: Bearer <refresh_token>
```

**Response (200 OK):**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Error Responses:**
- `403 Forbidden`: Invalid or expired refresh token
- `401 Unauthorized`: Missing refresh token

---

## Token Management

### Client-Side Token Storage

**Best Practices:**
- Store access token in memory (JavaScript variable) - cleared on page refresh
- Store refresh token in httpOnly cookie (most secure) or secure localStorage
- Never store tokens in regular cookies (XSS vulnerable)

**Recommended Approach:**
```typescript
// Access token: In-memory only
let accessToken: string | null = null;

// Refresh token: httpOnly cookie (set by server)
// OR localStorage with XSS protection
```

### Token Refresh Flow

```
1. Client makes API request with access token
2. Access token expired (401)
3. Client calls /auth/refresh with refresh token
4. Server validates refresh token
5. Server returns new access & refresh tokens
6. Client retries original request with new access token
```

### Token Expiration Handling

```typescript
// Interceptor example (for frontend)
axios.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Access token expired
      const newTokens = await refreshTokens();
      // Retry original request
      return axios.request(error.config);
    }
    return Promise.reject(error);
  }
);
```

---

## Security Best Practices

### ✅ Implemented

1. **Password Hashing**: bcrypt with 10 rounds
2. **Token Hashing**: Refresh tokens hashed before storage
3. **Token Rotation**: Refresh tokens rotated on each use
4. **Environment Variables**: Secrets stored in `.env`
5. **Input Validation**: DTOs with class-validator
6. **Error Handling**: Generic error messages (don't reveal user existence)
7. **Token Expiration**: Short-lived access tokens (15 min)
8. **Database Validation**: Refresh tokens validated against DB

### 🔒 Additional Recommendations

1. **Rate Limiting**: Implement on signup/signin endpoints
   ```typescript
   @Throttle(5, 60) // 5 requests per 60 seconds
   ```

2. **HTTPS Only**: Enforce in production
   ```typescript
   app.use(helmet());
   ```

3. **CORS Configuration**: Restrict to frontend domain
   ```typescript
   app.enableCors({
     origin: process.env.FRONTEND_URL,
     credentials: true,
   });
   ```

4. **Password Strength**: Add validation
   ```typescript
   @MinLength(8)
   @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
   password: string;
   ```

5. **Account Lockout**: After N failed login attempts
6. **Email Verification**: Verify email before account activation
7. **2FA**: Add two-factor authentication for sensitive operations
8. **Audit Logging**: Log authentication events

---

## Testing the System

### 1. Start the Database

```bash
cd apps/api
docker-compose up -d
```

### 2. Run Migrations

```bash
npx prisma migrate dev
```

### 3. Start the Server

```bash
npm run dev
```

### 4. Test with cURL

#### Sign Up
```bash
curl -X POST http://localhost:4000/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Test1234!"}'
```

#### Sign In
```bash
curl -X POST http://localhost:4000/auth/signin \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Test1234!"}'
```

#### Access Protected Route
```bash
curl -X POST http://localhost:4000/auth/logout \
  -H "Authorization: Bearer <access_token>"
```

#### Refresh Tokens
```bash
curl -X POST http://localhost:4000/auth/refresh \
  -H "Authorization: Bearer <refresh_token>"
```

### 5. Test with Postman/Insomnia

1. Create a collection for auth endpoints
2. Set up environment variables for tokens
3. Use pre-request scripts to refresh tokens automatically

---

## Troubleshooting

### Common Issues

#### 1. "User was denied access on the database"
**Solution:**
- Check `.env` file exists with `DATABASE_URL`
- Verify PostgreSQL is running: `docker ps`
- Run migrations: `npx prisma migrate dev`

#### 2. "Invalid token" errors
**Solution:**
- Verify `AT_SECRET` and `RT_SECRET` are set in `.env`
- Check token hasn't expired
- Ensure correct secret is used for validation

#### 3. "Access Denied" on refresh
**Solution:**
- Verify refresh token is sent in Authorization header
- Check token hasn't been invalidated (logout)
- Ensure token matches database hash

#### 4. TypeScript errors
**Solution:**
- Run `npm run build` to check for type errors
- Ensure all imports are correct
- Check `tsconfig.json` configuration

---

## Next Steps for MVP

### Phase 1: Core Authentication (✅ Complete)
- [x] User signup
- [x] User signin
- [x] JWT token generation
- [x] Refresh token rotation
- [x] Logout functionality

### Phase 2: User Management
- [ ] Get current user profile
- [ ] Update user profile
- [ ] Change password
- [ ] Delete account

### Phase 3: Authorization
- [ ] Role-based access control (RBAC)
- [ ] Resource ownership checks
- [ ] Permission guards

### Phase 4: Blocks System
- [ ] Create block model
- [ ] CRUD operations for blocks
- [ ] Block relationships (parent/child)
- [ ] Block versioning

### Phase 5: Pages System
- [ ] Create page model
- [ ] Page-block relationships
- [ ] Page permissions
- [ ] Page sharing

### Phase 6: Advanced Features
- [ ] Real-time collaboration (WebSockets)
- [ ] Search functionality
- [ ] File uploads
- [ ] AI integration (LangChain)

---

## File Structure

```
apps/api/src/auth/
├── auth.controller.ts       # HTTP endpoints
├── auth.service.ts          # Business logic
├── auth.module.ts           # Module configuration
├── dto/
│   ├── auth.dto.ts         # Validation DTOs
│   └── index.ts
├── strategies/
│   ├── at.strategy.ts      # Access token strategy
│   ├── rt.strategy.ts      # Refresh token strategy
│   └── index.ts
├── types/
│   ├── token.types.ts      # Token response types
│   ├── jwt-payload.types.ts # JWT payload types
│   └── index.ts
└── guard/                   # Custom guards (future)
```

---

## Security Checklist

Before deploying to production:

- [ ] Change all default secrets
- [ ] Use strong, randomly generated secrets
- [ ] Enable HTTPS
- [ ] Configure CORS properly
- [ ] Add rate limiting
- [ ] Set up error logging
- [ ] Implement password strength requirements
- [ ] Add email verification
- [ ] Set up monitoring/alerting
- [ ] Review and test all error scenarios
- [ ] Perform security audit
- [ ] Set up backup strategy for database

---

## Resources

- [NestJS Authentication](https://docs.nestjs.com/security/authentication)
- [JWT Best Practices](https://datatracker.ietf.org/doc/html/rfc8725)
- [OWASP Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)
- [Prisma Security](https://www.prisma.io/docs/guides/security)

---

## Support

For issues or questions:
1. Check the troubleshooting section
2. Review error logs
3. Verify environment variables
4. Check database connection
5. Review this documentation

---

**Last Updated:** December 2025
**Version:** 1.0.0 (MVP)

