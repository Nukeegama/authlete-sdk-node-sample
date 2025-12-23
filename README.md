# OAuth 2.0 Authorization Server with Authlete

A fully functional OAuth 2.0 / OpenID Connect Authorization Server built with the Authlete TypeScript SDK.

## Tech Stack

- **Next.js 14** - React framework with App Router
- **TypeScript** - Type-safe JavaScript
- **Authlete TypeScript SDK** - OAuth/OIDC protocol engine
- **Better Auth** - User authentication library
- **Prisma + SQLite** - Database for user management

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                     Authorization Server                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────────────┐ │
│  │   Next.js   │    │ Better Auth │    │   Authlete SDK      │ │
│  │   Frontend  │◄──►│   (Users)   │◄──►│  (OAuth Protocol)   │ │
│  │  /login     │    │             │    │                     │ │
│  │  /consent   │    └──────┬──────┘    └──────────┬──────────┘ │
│  └─────────────┘           │                      │            │
│                            ▼                      ▼            │
│                    ┌───────────────┐      ┌──────────────┐     │
│                    │  SQLite DB    │      │ Authlete API │     │
│                    │  (Users)      │      │  (Cloud)     │     │
│                    └───────────────┘      └──────────────┘     │
└─────────────────────────────────────────────────────────────────┘
```

**Key Design Decision**: Authlete handles OAuth protocol compliance while this server handles user authentication and consent UI.

## Project Structure

```
├── app/
│   ├── api/
│   │   ├── auth/[...all]/     # Better Auth endpoints
│   │   └── oauth/
│   │       ├── authorize/     # OAuth authorization endpoint
│   │       ├── token/         # OAuth token endpoint
│   │       └── consent/       # Consent handling
│   ├── login/                 # Login/Signup UI
│   ├── consent/               # Consent screen UI
│   └── dashboard/             # User dashboard
├── lib/
│   ├── auth.ts                # Better Auth configuration
│   ├── authlete.ts            # Authlete SDK configuration
│   └── db.ts                  # Prisma client
└── prisma/
    └── schema.prisma          # Database schema
```

## Setup

### Prerequisites

- Node.js 18+
- Authlete account (trial available at https://authlete.com)

### Installation

```bash
npm install
```

### Environment Variables

Create a `.env` file:

```env
DATABASE_URL="file:./dev.db"

# Better Auth
BETTER_AUTH_SECRET="your-secret-here"
BETTER_AUTH_URL="http://localhost:3000"

# Authlete
AUTHLETE_BEARER="your-service-api-key"
AUTHLETE_BASE_URL="https://us.authlete.com"
AUTHLETE_SERVICE_ID="your-service-id"
```

### Database Setup

```bash
npx prisma generate
npx prisma db push
```

### Configure Authlete Client

In Authlete Console:
1. Create a new client
2. Set **Client ID**: `test-123`
3. Set **Redirect URI**: `http://localhost:8080/callback`
4. Set **Token Endpoint Auth Method**: `client_secret_post`
5. Enable **Authorization Code** grant type

### Run

```bash
npm run dev
```

## Testing the OAuth Flow

### 1. Start Authorization

Open in browser:
```
http://localhost:3000/api/oauth/authorize?response_type=code&client_id=test-123&redirect_uri=http://localhost:8080/callback&scope=openid
```

### 2. Login/Signup

Create an account or login with existing credentials.

### 3. Consent

Click "Allow" to authorize the application.

### 4. Exchange Code for Tokens

```bash
curl -X POST http://localhost:3000/api/oauth/token \
  -d "grant_type=authorization_code" \
  -d "code=AUTHORIZATION_CODE" \
  -d "redirect_uri=http://localhost:8080/callback" \
  -d "client_id=test-123" \
  -d "client_secret=YOUR_CLIENT_SECRET"
```

### 5. Response

```json
{
  "access_token": "...",
  "token_type": "Bearer",
  "refresh_token": "...",
  "scope": "openid",
  "id_token": "..."
}
```

## How It Works

### Authorization Endpoint

1. Receives OAuth parameters from client app
2. Calls Authlete API to validate the request
3. Authlete returns an `action` (INTERACTION, LOCATION, BAD_REQUEST)
4. If INTERACTION: redirect to login (if not authenticated) or consent screen
5. After consent, calls Authlete to issue authorization code

### Token Endpoint

1. Receives authorization code and client credentials
2. Passes all parameters to Authlete API
3. Authlete validates and returns tokens
4. Returns access_token, refresh_token, and id_token to client

### Consent Flow

The ticket system ties together:
- The original authorization request
- The user's consent decision
- The issued authorization code

## Features Implemented

- [x] Authorization Code Flow
- [x] OpenID Connect (ID Token)
- [x] User Authentication (email/password)
- [x] Consent Management
- [x] Token Exchange

## Future Improvements

- [ ] PKCE Support
- [ ] Token Introspection
- [ ] Refresh Token Flow
- [ ] UserInfo Endpoint
- [ ] Rate Limiting
