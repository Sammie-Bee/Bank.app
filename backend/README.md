# Banking App Backend API

A professional Node.js Express server with MongoDB integration for a banking application.

## 📁 Project Structure

```
backend/
├── config/
│   └── db.js                 # MongoDB connection configuration
├── controllers/
│   └── authController.js     # Authentication logic
├── middleware/
│   ├── auth.js              # JWT authentication middleware
│   ├── admin.js             # Admin role verification
│   └── errorHandler.js      # Global error handling
├── models/
│   ├── User.js              # User schema
│   └── Transaction.js       # Transaction schema
├── routes/
│   └── auth.js              # Authentication routes
├── .env.example             # Environment variables template
├── package.json             # Dependencies
└── server.js                # Main application file
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- MongoDB (local or Atlas)

### Installation

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Create .env File**
   ```bash
   cp .env.example .env
   ```

3. **Configure Environment Variables**
   Edit `.env` and update:
   - `MONGO_URI`: Your MongoDB connection string
   - `JWT_SECRET`: A strong secret key for JWT tokens
   - `ADMIN_ACCESS_CODE`: Admin login code
   - `PORT`: Server port (default: 5000)

4. **Start Development Server**
   ```bash
   npm run dev
   ```

   Or for production:
   ```bash
   npm start
   ```

The server will start on `http://localhost:5000`

## 📝 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Application environment | development |
| `PORT` | Server port | 5000 |
| `MONGO_URI` | MongoDB connection string | mongodb://localhost:27017/banking-app |
| `JWT_SECRET` | JWT token secret key | - |
| `ADMIN_ACCESS_CODE` | Admin login access code | ADMIN2026 |
| `API_URL` | API base URL | http://localhost:5000 |
| `FRONTEND_URL` | Frontend URL for CORS | http://localhost:3000 |

## 🔐 Middleware

### JWT Authentication (`auth.js`)
- Verifies JWT tokens in Authorization header
- Adds user info to `req.user`
- Returns 401 if token is missing/invalid

### Admin Check (`admin.js`)
- Verifies user has admin role
- Must be used after `auth.js`
- Returns 403 if not admin

### Error Handler (`errorHandler.js`)
- Catches all errors
- Formats standardized responses
- Handles Mongoose validation errors
- Special handling for JWT errors

## 📊 Models

### User Model
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  accountNumber: String (unique, auto-generated),
  balance: Number,
  role: String ('user' | 'admin'),
  status: String ('Active' | 'Suspended' | 'Inactive'),
  createdAt: Date,
  updatedAt: Date
}
```

### Transaction Model
```javascript
{
  userId: ObjectId (ref: User),
  type: String ('deposit' | 'withdrawal' | 'transfer' | 'payment'),
  amount: Number,
  description: String,
  recipientAccount: String,
  status: String ('pending' | 'completed' | 'failed'),
  balanceBefore: Number,
  balanceAfter: Number,
  createdAt: Date,
  updatedAt: Date
}
```

## 🔗 API Endpoints

### Authentication Routes (`/api/auth`)

**Register User**
- **POST** `/api/auth/register`
- Body: `{ name, email, password, role? }`
- Returns: `{ token, user }`

**Login User**
- **POST** `/api/auth/login`
- Body: `{ email, password, isAdmin?, adminCode? }`
- Returns: `{ token, user }`

**Get Current User**
- **GET** `/api/auth/me`
- Headers: `Authorization: Bearer {token}`
- Returns: `{ user }`

### Health Check
- **GET** `/api/health`
- Returns: Server status

## 🔒 Password Security

All passwords are:
- Hashed using bcryptjs (10 salt rounds)
- Never returned in API responses
- Compared during login using bcrypt.compare()

## 📜 Error Handling

All errors return standardized format:
```json
{
  "status": "error",
  "message": "Error description",
  "stack": "..." (only in development)
}
```

## 🛠️ Next Steps

1. **Create Additional Controllers**
   - User management
   - Transaction handling
   - Admin operations

2. **Create Additional Routes**
   - `/api/users` - User management
   - `/api/transactions` - Transaction history
   - `/api/accounts` - Account operations
   - `/api/admin` - Admin operations

3. **Add Validation**
   - Input validation middleware
   - Request schema validation

4. **Add Testing**
   - Unit tests
   - Integration tests
   - API testing

5. **Deploy**
   - Set up production environment
   - Configure MongoDB Atlas
   - Deploy to hosting service

## 📚 Dependencies

- **express**: Web framework
- **mongoose**: MongoDB object modeling
- **jsonwebtoken**: JWT token management
- **bcryptjs**: Password hashing
- **dotenv**: Environment variable management
- **cors**: Cross-Origin Resource Sharing
- **validator**: Data validation utilities
- **nodemon**: Development auto-reload (dev only)
