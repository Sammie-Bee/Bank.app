# Banking API - Complete Documentation

## 📋 Table of Contents
- [Authentication Endpoints](#authentication-endpoints)
- [User Endpoints](#user-endpoints)  
- [Transaction Endpoints](#transaction-endpoints)
- [Error Handling](#error-handling)
- [Example Requests](#example-requests)

---

## 🔐 Authentication Endpoints

### Register User
**POST** `/api/auth/register`

Create a new user account. Default balance is **1000**, account number is auto-generated (10 digits).

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securePassword123",
  "role": "user"  // optional, defaults to "user"
}
```

**Success Response (201):**
```json
{
  "status": "success",
  "message": "User registered successfully",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user",
    "accountNumber": "1234567890"
  }
}
```

### Login User
**POST** `/api/auth/login`

Authenticate user and get JWT token.

**Request Body - User Login:**
```json
{
  "email": "john@example.com",
  "password": "securePassword123"
}
```

**Request Body - Admin Login:**
```json
{
  "email": "admin@bank.com",
  "password": "adminPassword",
  "isAdmin": true,
  "adminCode": "ADMIN2026"
}
```

**Success Response (200):**
```json
{
  "status": "success",
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user",
    "accountNumber": "1234567890",
    "balance": 1000
  }
}
```

### Get Current User Profile
**GET** `/api/auth/me`

Get authenticated user's profile information.

**Headers:**
```
Authorization: Bearer {token}
```

**Success Response (200):**
```json
{
  "status": "success",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user",
    "accountNumber": "1234567890",
    "balance": 1000,
    "status": "Active"
  }
}
```

---

## 👥 User Endpoints

### Get All Users (Admin Only)
**GET** `/api/users`

Retrieve all users with optional filtering.

**Query Parameters:**
- `status`: 'Active' | 'Suspended' | 'Inactive'
- `role`: 'user' | 'admin'
- `search`: Search by name, email (case-insensitive)
- `limit`: Results per page (default: 10)
- `skip`: Number of results to skip for pagination

**Headers:**
```
Authorization: Bearer {admin_token}
```

**Example:**
```
GET /api/users?status=Active&role=user&limit=20&skip=0
```

**Success Response (200):**
```json
{
  "status": "success",
  "total": 45,
  "count": 20,
  "users": [
    {
      "id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@example.com",
      "accountNumber": "1234567890",
      "balance": 950,
      "role": "user",
      "status": "Active",
      "createdAt": "2026-04-24T10:30:00Z"
    }
  ]
}
```

### Get User by ID
**GET** `/api/users/:id`

Get specific user details.

**Headers:**
```
Authorization: Bearer {token}
```

### Search Users
**GET** `/api/users/search`

Search for users by name, email, or account number.

**Query Parameters:**
- `query` (required): Search term (minimum 2 characters)

**Headers:**
```
Authorization: Bearer {token}
```

**Success Response (200):**
```json
{
  "status": "success",
  "count": 5,
  "users": [
    {
      "name": "John Doe",
      "email": "john@example.com",
      "accountNumber": "1234567890",
      "balance": 950
    }
  ]
}
```

### Get User Balance
**GET** `/api/users/:id/balance`

Get user's current balance and account number.

**Headers:**
```
Authorization: Bearer {token}
```

**Success Response (200):**
```json
{
  "status": "success",
  "balance": 950,
  "accountNumber": "1234567890"
}
```

### Update User Profile
**PATCH** `/api/users/:id`

Update user name or email.

**Headers:**
```
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "name": "Jane Doe",
  "email": "jane@example.com"
}
```

### Update User Status (Admin Only)
**PATCH** `/api/users/:id/status`

Change user account status.

**Headers:**
```
Authorization: Bearer {admin_token}
```

**Request Body:**
```json
{
  "status": "Suspended"
}
```

Valid statuses: `Active`, `Suspended`, `Inactive`

---

## 💳 Transaction Endpoints

### Create Transaction
**POST** `/api/transactions`

Create a new transfer or withdrawal transaction.

**Headers:**
```
Authorization: Bearer {token}
```

**Request Body - Transfer:**
```json
{
  "receiverId": "507f1f77bcf86cd799439012",
  "amount": 100.50,
  "type": "transfer",
  "description": "Payment for services"
}
```

**Request Body - Withdrawal:**
```json
{
  "receiverId": "507f1f77bcf86cd799439012",
  "amount": 50.00,
  "type": "withdrawal",
  "description": "ATM withdrawal"
}
```

**Success Response (201):**
```json
{
  "status": "success",
  "message": "Transfer completed successfully",
  "transaction": {
    "id": "507f1f77bcf86cd799439013",
    "sender": {
      "id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@example.com",
      "accountNumber": "1234567890"
    },
    "receiver": {
      "id": "507f1f77bcf86cd799439012",
      "name": "Jane Smith",
      "email": "jane@example.com",
      "accountNumber": "9876543210"
    },
    "amount": 100.50,
    "type": "transfer",
    "description": "Payment for services",
    "status": "completed",
    "timestamp": "2026-04-25T14:30:00Z"
  }
}
```

### Get User Transactions
**GET** `/api/transactions`

Get all transactions for the authenticated user (as sender or receiver).

**Query Parameters:**
- `type`: 'transfer' | 'withdrawal'
- `status`: 'pending' | 'completed' | 'failed'
- `limit`: Results per page (default: 10)
- `skip`: Skip pagination (default: 0)

**Headers:**
```
Authorization: Bearer {token}
```

**Example:**
```
GET /api/transactions?type=transfer&status=completed&limit=20
```

**Success Response (200):**
```json
{
  "status": "success",
  "total": 42,
  "count": 20,
  "transactions": [
    {
      "id": "507f1f77bcf86cd799439013",
      "sender": {
        "id": "507f1f77bcf86cd799439011",
        "name": "John Doe"
      },
      "receiver": {
        "id": "507f1f77bcf86cd799439012",
        "name": "Jane Smith"
      },
      "amount": 100.50,
      "type": "transfer",
      "status": "completed",
      "timestamp": "2026-04-25T14:30:00Z",
      "formattedDate": "Apr 25, 2026, 2:30 PM"
    }
  ]
}
```

### Get Single Transaction
**GET** `/api/transactions/:id`

Get details of a specific transaction.

**Headers:**
```
Authorization: Bearer {token}
```

**Success Response (200):**
```json
{
  "status": "success",
  "transaction": { ... }
}
```

### Get Transaction Statistics
**GET** `/api/transactions/stats`

Get transaction summary statistics for current user.

**Headers:**
```
Authorization: Bearer {token}
```

**Success Response (200):**
```json
{
  "status": "success",
  "stats": [
    {
      "_id": "transfer",
      "count": 15,
      "total": 2500.75
    },
    {
      "_id": "withdrawal",
      "count": 8,
      "total": 500.00
    }
  ]
}
```

---

## ⚠️ Error Handling

All errors follow this standard format:

**Error Response (4xx/5xx):**
```json
{
  "status": "error",
  "message": "Detailed error message",
  "stack": "..." // Only in development mode
}
```

### Common Error Codes

| Code | Message | Cause |
|------|---------|-------|
| 400 | Bad Request | Invalid input or validation error |
| 401 | Unauthorized | Missing/invalid JWT token |
| 403 | Forbidden | Insufficient permissions (admin required) |
| 404 | Not Found | Resource doesn't exist |
| 409 | Conflict | Duplicate email or account number |
| 500 | Internal Server Error | Server error |

### Example Errors

**Invalid Email (400):**
```json
{
  "status": "error",
  "message": "Please provide a valid email"
}
```

**Insufficient Balance (400):**
```json
{
  "status": "error",
  "message": "Insufficient balance for this transaction"
}
```

**Unauthorized (401):**
```json
{
  "status": "error",
  "message": "No authorization token provided"
}
```

**Admin Only (403):**
```json
{
  "status": "error",
  "message": "Access denied. Admin privileges required."
}
```

---

## 📝 Example Requests

### Complete User Registration & Login Flow

**1. Register:**
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "securePass123"
  }'
```

**2. Login:**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "securePass123"
  }'
```

**3. Get Profile (using token from login):**
```bash
curl -X GET http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer {token}"
```

### Complete Transaction Flow

**1. Search for recipient:**
```bash
curl -X GET 'http://localhost:5000/api/users/search?query=jane' \
  -H "Authorization: Bearer {token}"
```

**2. Create transfer:**
```bash
curl -X POST http://localhost:5000/api/transactions \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{
    "receiverId": "507f1f77bcf86cd799439012",
    "amount": 100,
    "type": "transfer",
    "description": "Payment"
  }'
```

**3. Get transaction history:**
```bash
curl -X GET 'http://localhost:5000/api/transactions?limit=10' \
  -H "Authorization: Bearer {token}"
```

### Admin Operations

**Get all users:**
```bash
curl -X GET 'http://localhost:5000/api/users?status=Active' \
  -H "Authorization: Bearer {admin_token}"
```

**Update user status:**
```bash
curl -X PATCH http://localhost:5000/api/users/507f1f77bcf86cd799439011/status \
  -H "Authorization: Bearer {admin_token}" \
  -H "Content-Type: application/json" \
  -d '{"status": "Suspended"}'
```

---

## 🔄 Data Flow

```
User Registration
  ↓
User Login (get JWT token)
  ↓
Search for recipient (GET /users/search)
  ↓
Create transfer (POST /transactions)
  ↓
View transaction history (GET /transactions)
  ↓
View stats (GET /transactions/stats)
```

---

## 🚀 Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure .env:**
   ```
   MONGO_URI=mongodb://localhost:27017/banking-app
   JWT_SECRET=your_secret_key
   ADMIN_ACCESS_CODE=ADMIN2026
   ```

3. **Start server:**
   ```bash
   npm run dev
   ```

4. **Health check:**
   ```bash
   curl http://localhost:5000/api/health
   ```

---

## 📚 Additional Notes

- **Account Numbers**: Auto-generated as unique 10-digit numbers
- **Initial Balance**: New users start with **1000** units
- **Passwords**: Hashed with bcryptjs (10 salt rounds)
- **JWT Expiry**: Tokens expire after **7 days**
- **Timestamps**: All use ISO 8601 format
- **Pagination**: Default limit is 10, supports skip for offset
