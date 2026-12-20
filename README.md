# Foody — Online Food Ordering & Delivery Website

Foody is a full-stack food ordering and delivery web application built with **React**, **Vite**, **Node.js**, **Express**, and **MongoDB**. It features an interactive menu across Indian and fast-food categories, category filtering and search, a persistent shopping cart, multi-method checkout, live order tracking, and automated email notifications.

**Live Website:** [https://foody-45np.vercel.app/](https://foody-45np.vercel.app/)

---

## Features

- **Expanded Food Menu & Categories**: Browse 43 dishes across 18 food categories including **Rice & Biryani**, **Roti & Chapati**, **Chicken Specials**, **Veg Thali**, **Non-Veg Thali**, **Dal & Curry**, **Paneer Specials**, **South Indian**, **Chinese Food**, **Snacks & Starters**, **Desserts**, **Beverages**, Burgers, Pizza, Chicken, Rolls, Sandwiches, and Pasta.
- **Category Filtering & Live Search**: Filter dishes by category with thumbnail pills and item counts, or search in real time by dish name, category, or description.
- **Interactive Cart Drawer**: Add, increment, decrement, or remove items with persistent cart state synced to `localStorage` and the backend API.
- **User Authentication & Profile Persistence**: Sign up and sign in using hashed passwords (`bcryptjs`) and JWT authentication, with saved phone and delivery address auto-filled at checkout.
- **Checkout, Coupons & Payments**:
  - Promo code support (`FOODY20`, `WELCOME5`, `FREEDEL`) with automatic subtotal, delivery fee, discount, and 5% tax calculation.
  - Multiple payment options: Google Pay, UPI / QR Code, Credit / Debit Card, Net Banking, Cash on Delivery (COD), and Razorpay Online Gateway (with built-in local mock mode when live keys are not set).
- **Order History & Live Order Tracking**: View past orders and track order stages with estimated delivery countdown.
- **MongoDB Persistence (with In-Memory Fallback)**: Persists users, menu items, carts, orders, and payment transactions in MongoDB using Mongoose, and gracefully falls back to an in-memory store if `MONGO_URI` is not configured.
- **Automated Email Notifications (Nodemailer + Gmail OAuth2 / SMTP)**:
  - **Welcome Email** sent automatically on new user registration.
  - **Order Confirmation Email** sent when an order is confirmed.
  - **Order Delivered Thank-You Email** sent once when an order's status transitions to `Delivered`, with duplicate prevention and error isolation.

---

## Tech Stack

- **Frontend**: React 19, Vite, CSS3, Font Awesome, `canvas-confetti`
- **Backend**: Node.js, Express, Mongoose (MongoDB), JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, Nodemailer, `googleapis`, Razorpay SDK
- **Database**: MongoDB Atlas (with automatic in-memory fallback for local development)

---

## Project Structure

```text
food project/
├── backend/
│   ├── src/
│   │   ├── config/          # DB, MongoDB, JWT, Mailer, and Razorpay configuration
│   │   ├── controllers/     # Auth, Cart, Checkout, Menu, Order, and Payment handlers
│   │   ├── middleware/      # Auth, error handling, and request logger
│   │   ├── models/          # Data models and Mongoose schemas
│   │   ├── routes/          # Express API route definitions
│   │   ├── services/        # Email, Order, and Payment business logic
│   │   ├── templates/       # Responsive HTML & text email templates
│   │   ├── app.js           # Express app setup
│   │   └── server.js        # Server entry point
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── public/images/       # Dish and UI assets
│   ├── src/
│   │   ├── components/      # Navbar, Hero, Services, Menu, Reviews, CartDrawer, Modals, Footer
│   │   ├── context/         # AuthContext, CartContext, OrderContext
│   │   ├── hooks/           # Custom React hooks (useScrollSpy)
│   │   ├── services/        # API client with offline fallbacks
│   │   ├── App.jsx
│   │   └── index.css
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── images/                  # Shared static images served by Express
├── package.json             # Root scripts for frontend & backend
└── .gitignore
```

---

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/AlphaSumitShukla/Foody.git
cd Foody
```

### 2. Install Dependencies

```bash
npm run install:all
```

### 3. Configure Environment Variables

Create `backend/.env` from `backend/.env.example`:

```bash
cp backend/.env.example backend/.env
```

Update `backend/.env` with your values:

- `PORT` — Backend server port (default: `5000`)
- `CLIENT_URL` — Frontend origin for CORS and email links (default: `http://localhost:5173`)
- `MONGO_URI` — MongoDB connection string (optional; falls back to in-memory store if omitted)
- `JWT_SECRET` — Secret key for signing authentication tokens
- `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` — Optional Razorpay test/live credentials (local mock mode runs automatically if omitted)
- `WEBSITE_NAME`, `EMAIL_USER`, `CLIENT_ID`, `CLIENT_SECRET`, `REFRESH_TOKEN` — Optional Gmail OAuth2 settings for automated emails

Optionally create `frontend/.env` from `frontend/.env.example` if overriding `VITE_API_URL` (defaults to `/api` via Vite proxy).

### 4. Run the Application

Start the backend API server (Terminal 1):

```bash
npm run dev:backend
```

Start the frontend development server (Terminal 2):

```bash
npm run dev:frontend
```

Open `http://localhost:5173` in your browser.

---

## API Overview

| Area | Endpoints |
| :--- | :--- |
| **Health** | `GET /api/health` |
| **Menu** | `GET /api/menu`, `GET /api/menu/categories`, `GET /api/menu/:id` |
| **Auth** | `POST /api/auth/signup`, `POST /api/auth/signin`, `GET /api/auth/me`, `PUT /api/auth/profile`, `POST /api/auth/logout` |
| **Cart** | `GET /api/cart`, `POST /api/cart/add`, `PUT /api/cart/update`, `DELETE /api/cart/remove/:productId`, `DELETE /api/cart/clear` |
| **Checkout** | `POST /api/checkout/summary`, `POST /api/checkout/apply-coupon`, `GET /api/checkout/coupons` |
| **Orders** | `POST /api/orders`, `GET /api/orders`, `GET /api/orders/:id`, `PATCH /api/orders/:id/status`, `PUT /api/orders/:id/status` |
| **Payments** | `GET /api/payment/methods`, `POST /api/payment/create-order`, `POST /api/payment/verify`, `POST /api/payment/process-direct`, `GET /api/payment/status/:orderId`, `GET /api/payment/transactions` |

---

## Building for Production

```bash
npm run build:frontend
npm run start:backend
```
