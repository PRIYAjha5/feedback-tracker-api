# 📝 Feedback Tracker API

A professional, production-ready REST API for a Feedback Tracker System built with **Node.js**, **Express.js**, **MongoDB Atlas**, and **JWT Authentication**.

---

## 📌 Project Overview

The Feedback Tracker API allows users to register, log in, and submit feedback about products, services, courses, events, websites, or applications. Admins can manage all feedback, update statuses, respond to users, and view analytics.

---

## ✨ Features

### User Features
- ✅ Register and Login with JWT Authentication
- ✅ Submit feedback with title, description, category, and rating
- ✅ View all their submitted feedback
- ✅ Edit and delete their own feedback
- ✅ Search, filter, sort, and paginate feedback

### Admin Features
- ✅ View ALL feedback from all users
- ✅ Filter by category, status, rating
- ✅ Update feedback status (Pending → Reviewed → Resolved)
- ✅ Add admin responses to feedback
- ✅ Delete inappropriate feedback
- ✅ View analytics and reports

### Security Features
- ✅ Password hashing with bcryptjs
- ✅ JWT token-based authentication
- ✅ Helmet.js for HTTP security headers
- ✅ Rate limiting to prevent abuse and brute force
- ✅ Input validation with express-validator
- ✅ CORS enabled
- ✅ Environment variables with dotenv

---

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | Web framework |
| MongoDB Atlas | Cloud database |
| Mongoose | MongoDB ODM |
| JWT (jsonwebtoken) | Authentication tokens |
| bcryptjs | Password hashing |
| express-validator | Input validation |
| helmet | HTTP security headers |
| rate-limiter-flexible | Rate limiting |
| morgan | HTTP request logger |
| cors | Cross-origin resource sharing |
| dotenv | Environment variables |

---

## 📁 Project Structure

```
feedback-tracker-api/
│
├── config/
│   └── db.js                  # MongoDB connection setup
│
├── controllers/
│   ├── authController.js      # Register, Login, Profile
│   ├── feedbackController.js  # Feedback CRUD operations
│   └── adminController.js     # Admin management & analytics
│
├── middleware/
│   ├── authMiddleware.js      # JWT verification
│   ├── adminMiddleware.js     # Admin role check
│   ├── errorMiddleware.js     # Global error handler
│   ├── validateMiddleware.js  # Input validation rules
│   └── rateLimiter.js         # Rate limiting
│
├── models/
│   ├── User.js                # User schema & model
│   └── Feedback.js            # Feedback schema & model
│
├── routes/
│   ├── authRoutes.js          # /api/auth routes
│   ├── feedbackRoutes.js      # /api/feedback routes
│   └── adminRoutes.js         # /api/admin routes
│
├── utils/
│   └── generateToken.js       # JWT token generator
│
├── .env                       # Environment variables
├── .gitignore                 # Git ignore rules
├── package.json               # Project dependencies
├── server.js                  # Application entry point
└── README.md                  # Project documentation
```

---

## 🚀 Installation & Setup

### Prerequisites
- Node.js v18 or higher
- MongoDB Atlas account (free tier works)
- Postman (for API testing)

### Step 1: Clone or Download the Project
```bash
cd feedback-tracker-api
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Configure Environment Variables
Edit the `.env` file and update with your values:
```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/feedback-tracker?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

### Step 4: Start the Server
```bash
# Development mode (with auto-restart)
npm run dev

# Production mode
npm start
```

### Step 5: Verify Server is Running
Open your browser or Postman and visit:
```
GET http://localhost:5000/
```
You should see:
```json
{
  "success": true,
  "message": "Welcome to Feedback Tracker API 🚀"
}
```

---

## 🌐 MongoDB Atlas Setup

1. Go to [https://www.mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Create a free account and click **"Build a Database"**
3. Choose **Free Tier (M0)** → Select a cloud provider and region
4. Create a **Database User** (username + password)
5. Under **Network Access**, click **"Add IP Address"** → Add `0.0.0.0/0` (allow all) for development
6. Click **"Connect"** → **"Connect your application"**
7. Copy the connection string and paste it in your `.env` as `MONGO_URI`
8. Replace `<password>` with your database user's password

---

## 📡 API Endpoints

### 🔐 Authentication Routes (`/api/auth`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/register` | Register a new user | No |
| POST | `/api/auth/login` | Login and get token | No |
| GET | `/api/auth/profile` | Get logged-in user profile | Yes |

### 📝 Feedback Routes (`/api/feedback`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/feedback` | Submit new feedback | Yes |
| GET | `/api/feedback` | Get all user's feedback | Yes |
| GET | `/api/feedback/:id` | Get single feedback | Yes |
| PUT | `/api/feedback/:id` | Update feedback | Yes |
| DELETE | `/api/feedback/:id` | Delete feedback | Yes |

**Query Parameters for GET /api/feedback:**
- `category` - Filter by category (Product, Service, etc.)
- `status` - Filter by status (Pending, Reviewed, Resolved)
- `rating` - Filter by rating (1-5)
- `search` - Search in title and description
- `sort` - Sort field (default: `-createdAt`)
- `page` - Page number (default: 1)
- `limit` - Results per page (default: 10)

### 👑 Admin Routes (`/api/admin`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/admin/feedback` | Get all feedback | Admin |
| GET | `/api/admin/analytics` | Get analytics | Admin |
| PATCH | `/api/admin/feedback/:id/status` | Update status | Admin |
| PATCH | `/api/admin/feedback/:id/respond` | Add response | Admin |
| DELETE | `/api/admin/feedback/:id` | Delete feedback | Admin |

---

## 🧪 Postman Testing Guide

### 1. Register a User
```
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Account created successfully. Welcome!",
  "data": {
    "_id": "64abc123...",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### 2. Login
```
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

### 3. Submit Feedback (requires token)
```
POST http://localhost:5000/api/feedback
Authorization: Bearer <your_token_here>
Content-Type: application/json

{
  "title": "Great product experience",
  "description": "I really enjoyed using this product. The quality is excellent and delivery was fast.",
  "category": "Product",
  "rating": 5
}
```

### 4. Get User Feedback with Filters
```
GET http://localhost:5000/api/feedback?category=Product&status=Pending&page=1&limit=5
Authorization: Bearer <your_token_here>
```

### 5. Register an Admin (for testing)
```
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "name": "Admin User",
  "email": "admin@example.com",
  "password": "admin123",
  "role": "admin"
}
```

### 6. Admin - Get All Feedback
```
GET http://localhost:5000/api/admin/feedback
Authorization: Bearer <admin_token_here>
```

### 7. Admin - Update Status
```
PATCH http://localhost:5000/api/admin/feedback/<feedback_id>/status
Authorization: Bearer <admin_token_here>
Content-Type: application/json

{
  "status": "Reviewed"
}
```

### 8. Admin - Add Response
```
PATCH http://localhost:5000/api/admin/feedback/<feedback_id>/respond
Authorization: Bearer <admin_token_here>
Content-Type: application/json

{
  "adminResponse": "Thank you for your feedback! We are glad you enjoyed the product."
}
```

### 9. Admin - Get Analytics
```
GET http://localhost:5000/api/admin/analytics
Authorization: Bearer <admin_token_here>
```

**Response:**
```json
{
  "success": true,
  "message": "Analytics fetched successfully.",
  "data": {
    "overview": {
      "totalFeedback": 25,
      "averageRating": 4.2,
      "pendingFeedback": 10,
      "resolvedFeedback": 8,
      "recentFeedback": 5
    },
    "statusBreakdown": {
      "Pending": 10,
      "Reviewed": 7,
      "Resolved": 8
    },
    "categoryBreakdown": {
      "Product": 8,
      "Service": 6,
      "Course": 5,
      "Website": 4,
      "Other": 2
    },
    "ratingDistribution": {
      "1 star": 2,
      "2 star": 3,
      "3 star": 5,
      "4 star": 7,
      "5 star": 8
    }
  }
}
```

---

## 🔒 How JWT Authentication Works

1. User registers/logs in → Server creates a JWT token with user ID and role
2. Token is sent back to the client
3. Client stores the token (localStorage or memory)
4. For protected routes, client sends: `Authorization: Bearer <token>`
5. Server's `protect` middleware verifies the token
6. If valid → user info is attached to `req.user` → route handler runs
7. If invalid/expired → 401 Unauthorized response

---

## 🛡️ How Rate Limiting Works

| Limiter | Limit | Window | Purpose |
|---------|-------|--------|---------|
| General API | 100 requests | 15 minutes | Prevent API abuse |
| Auth routes | 10 requests | 15 minutes | Prevent brute force |
| Feedback submit | 20 requests | 1 hour | Prevent spam |

When limit is exceeded, the API returns:
```json
{
  "success": false,
  "message": "Too many requests. Please slow down.",
  "retryAfter": 300
}
```

---

## 🔐 Security Features

| Feature | Implementation |
|---------|---------------|
| Password Hashing | bcryptjs with 12 salt rounds |
| JWT Tokens | Signed with secret, expires in 7 days |
| HTTP Headers | Helmet.js (XSS, clickjacking protection) |
| Rate Limiting | rate-limiter-flexible |
| Input Validation | express-validator |
| CORS | Configured for specific origins |
| Error Handling | No sensitive data in error responses |

---

## 🚀 Deployment on Render

### Step 1: Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/yourusername/feedback-tracker-api.git
git push -u origin main
```

### Step 2: Deploy on Render
1. Go to [https://render.com](https://render.com) and sign up
2. Click **"New"** → **"Web Service"**
3. Connect your GitHub repository
4. Configure the service:
   - **Name:** feedback-tracker-api
   - **Environment:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
5. Add Environment Variables:
   - `MONGO_URI` = your MongoDB Atlas URI
   - `JWT_SECRET` = your secret key
   - `JWT_EXPIRES_IN` = 7d
   - `NODE_ENV` = production
6. Click **"Create Web Service"**

Your API will be live at: `https://feedback-tracker-api.onrender.com`

---

## 📊 HTTP Status Codes Used

| Code | Meaning |
|------|---------|
| 200 | OK - Request successful |
| 201 | Created - Resource created |
| 400 | Bad Request - Invalid input |
| 401 | Unauthorized - No/invalid token |
| 403 | Forbidden - Insufficient permissions |
| 404 | Not Found - Resource doesn't exist |
| 429 | Too Many Requests - Rate limit exceeded |
| 500 | Internal Server Error - Server-side error |

---

## 📸 Screenshots

> Add screenshots of your Postman tests here

- [ ] Register endpoint
- [ ] Login endpoint
- [ ] Submit feedback
- [ ] Admin analytics dashboard
- [ ] Rate limit response

---

## 👨‍💻 Author

Built with ❤️ for learning and production use.

---

## 📄 License

MIT License - feel free to use this project for learning and development.
