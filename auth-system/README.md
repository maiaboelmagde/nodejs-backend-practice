# Authentication System

A backend authentication system built with **Node.js, Express, TypeScript, and MongoDB**.

This project implements user registration and login, JWT-based authentication, refresh token rotation, and session management.

## Features

- **User Registration**
  - Input validation using Zod.
  - Password hashing using bcrypt.
  - Duplicate email prevention.
- **User Login**
  - Email and password verification.
  - Access token generation.
  - Session creation for each login.
- **Token Management**
  - Short-lived JWT access tokens.
  - Long-lived opaque refresh tokens.
  - Refresh token rotation.
  - SHA-256 hashing before storing refresh tokens.
- **Session Management**
  - Individual sessions for different logins.
  - Session expiration.
  - Session revocation on logout.
  - Active session validation on protected routes.
- **Protected Routes**
  - Bearer token authentication.
  - JWT payload validation.
  - Session validation against MongoDB.
- **Cookie Security**
  - Refresh tokens stored in HttpOnly cookies.
  - Secure cookies in production.

## Tech Stack

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | Backend framework |
| TypeScript | Static typing |
| MongoDB | Database |
| Mongoose | ODM |
| JSON Web Token | Access token authentication |
| bcrypt | Password hashing |
| Zod | Request validation |
| Cookie-parser | Cookie handling |

## Project Structure

```text
src/
├── config/
│   └── db.ts
├── controllers/
│   └── auth.controller.ts
├── middlewares/
│   └── authenticate.middleware.ts
├── models/
│   ├── user.model.ts
│   └── session.model.ts
├── repositories/
│   ├── auth.repo.ts
│   └── session.repo.ts
├── routes/
│   └── auth.routes.ts
├── services/
│   ├── auth.service.ts
│   └── session.service.ts
├── types/
│   └── express.d.ts
├── validators/
│   └── auth.validation.ts
└── app.ts
```

## Authentication Flow

### 1. Registration

1. Validate registration data using Zod.
2. Hash the user's password using bcrypt.
3. Store the user in MongoDB.
4. Return the newly created user's safe information.

### 2. Login

1. Validate login credentials.
2. Retrieve the user and verify the password.
3. Generate a random refresh token.
4. Hash the refresh token using SHA-256.
5. Create a new session in MongoDB.
6. Generate a JWT access token.
7. Store the raw refresh token in an HttpOnly cookie.
8. Return the access token and user information.

### 3. Access Token Authentication

Protected routes require an access token in the Authorization header:

```http
Authorization: Bearer <access_token>
```

The authentication middleware:

1. Extracts the Bearer token.
2. Verifies the JWT signature and expiration.
3. Validates the token payload.
4. Validates the user and session IDs.
5. Checks that the session exists, is active, and has not expired.
6. Attaches the authenticated user's information to `req.auth`.

### 4. Refresh Token Rotation

When the client requests a new access token:

1. Read the refresh token from the HttpOnly cookie.
2. Hash the received token.
3. Find and validate its associated session.
4. Generate a new refresh token.
5. Replace the stored token hash in the existing session.
6. Return a new access token and update the refresh cookie.

The old refresh token becomes invalid after successful rotation.

### 5. Logout

1. Read the refresh token from the cookie.
2. Hash the token.
3. Revoke the associated session.
4. Clear the refresh token cookie.

## Token Configuration

| Token | Type | Lifetime | Storage |
|---|---|---|---|
| Access Token | JWT | 15 minutes | Client-side |
| Refresh Token | Random opaque token | 7 days | HttpOnly cookie |
| Refresh Token Hash | SHA-256 hash | Session lifetime | MongoDB |

**Session Lifetime:** Fixed 7-day lifetime from login. Refreshing a token does not extend the session expiration date.

## API Endpoints

Base URL:

```text
http://localhost:3000/api/auth
```

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| POST | `/register` | Public | Register a new user |
| POST | `/login` | Public | Authenticate a user |
| POST | `/refresh` | Refresh cookie | Rotate refresh token and issue a new access token |
| POST | `/logout` | Refresh cookie | Revoke the current session |
| GET | `/me` | Access token | Return current authentication information |

### Example: Register

**POST** `/api/auth/register`

```json
{
  "name": "john_doe",
  "email": "john@example.com",
  "password": "Password123",
  "confirmPassword": "Password123"
}
```

### Example: Login

**POST** `/api/auth/login`

```json
{
  "email": "john@example.com",
  "password": "Password123"
}
```

The response includes an access token, while the refresh token is sent through an HttpOnly cookie.

### Example: Get Current User

**GET** `/api/auth/me`

Requires:

```http
Authorization: Bearer <access_token>
```

The current implementation returns the authenticated user's ID and session ID.

## Environment Variables

Create a `.env` file in the project root:

```env
PORT=3000
NODE_ENV=development
MONGODB_URI=your_mongodb_connection_string
ACCESS_TOKEN_SECRET=your_strong_secret
```

Do not commit your `.env` file or expose your secrets publicly.

## Installation & Setup

### 1. Clone the repository

```bash
git clone <repository-url>
cd <project-folder>
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file and provide the required values.

### 4. Start the development server

Use the development script configured in `package.json`.

For example, if the project uses `tsx`:

```bash
npx tsx watch src/app.ts
```

The server will be available at:

```text
http://localhost:3000
```

## Security Considerations

- Passwords are never stored in plain text.
- Refresh tokens are stored as hashes in the database.
- Access tokens have a short expiration time.
- Refresh tokens are stored in HttpOnly cookies.
- Refresh token rotation prevents reuse of previously rotated tokens.
- Protected routes validate the associated session.
- Session revocation invalidates access tokens when the protected route checks the session.

## Current Scope

This project focuses on implementing and understanding core authentication and session management concepts.

Features such as email verification, password reset, role-based authorization, automated testing, rate limiting, and centralized error handling are outside the current implementation scope.

---

**Built as a backend learning project to practice authentication, JWT, refresh token rotation, and session management using Node.js and TypeScript.**