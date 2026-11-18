# 🛍️ SOLDOUT — Full-Stack E-Commerce Platform

> **SOLDOUT** is a modern, production-grade clothing e-commerce platform engineered specifically for affordable, high-quality everyday fashion with a target pricing range of **₹299–₹1,499**. Built with **Django REST Framework** + **JWT / Firebase Authentication** on the backend and **React 18 (Vite) + Tailwind CSS** on the frontend.

---

## 📑 Table of Contents
1. [Tech Stack](#-tech-stack)
2. [Project Roles, Credentials & Portals](#-project-roles-credentials--portals)
3. [Key Features](#-key-features)
   - [Customer Storefront](#customer-storefront)
   - [Store Owner & Admin Panel](#store-owner--admin-panel)
   - [Staff & Delivery Hub](#staff--delivery-hub)
4. [Architecture & Folder Structure](#-architecture--folder-structure)
5. [Discount & Promo Codes](#-discount--promo-codes)
6. [Local Setup Guide](#-local-setup-guide)
7. [API Endpoints Reference](#-api-endpoints-reference)
8. [Production Deployment Guidelines](#-production-deployment-guidelines)

---

## 💻 Tech Stack

- **Backend**: Python 3.11, Django 5, Django REST Framework (DRF)
- **Authentication**: SimpleJWT (Access + Refresh tokens) + Firebase Authentication (Google One-Click Sign-In)
- **Frontend**: React 18 (Vite), Tailwind CSS, Lucide Icons, Axios, React Router v6
- **Database**: SQLite (local development) / PostgreSQL (production ready)
- **Payment Gateway**: Razorpay (Test / Live mode supporting UPI, Cards, NetBanking, COD)
- **Media & Assets**: Custom SVG apparel graphics, hero banners, and brand vectors

---

## 🔑 Project Roles, Credentials & Portals

The platform features strict Role-Based Access Control (**RBAC**). Only authorized users can access administrative or logistics panels; regular customers are automatically restricted to the storefront.

| Role | Email / Username | Password | Dedicated Portal URL | Access Capabilities |
|---|---|---|---|---|
| **Store Owner (Superuser)** | `admin@trendfit.in` | `AdminPassword@2026` | [http://localhost:8000/admin/](http://localhost:8000/admin/) | Complete store management: Inventory, nested categories, live revenue KPI metrics, low-stock alerts, banner editing, site settings, customer accounts, and 1-click CSV order export. |
| **Store Staff** | `staff@trendfit.in` | `StaffPassword@2026` | [http://localhost:5173/delivery-portal](http://localhost:5173/delivery-portal) | Warehouse packaging queue, updating order stages (Placed → Processing → Shipped), order inspection, and tracking assignments. |
| **Delivery Partner** | `delivery@trendfit.in` | `DeliveryPassword@2026` | [http://localhost:5173/delivery-portal](http://localhost:5173/delivery-portal) | Mobile-friendly delivery hub: 1-click direct phone calls to customer (`tel:`), address directions, mark orders as **Delivered**, and collect Cash on Delivery (COD). |
| **Customer (Demo)** | `customer@example.com` | `CustomerPassword@2026` | [http://localhost:5173/login](http://localhost:5173/login) | Storefront browsing (₹299–₹1,499), shopping bag, checkout with coupons, online payments / COD, profile address book, and order tracking. |

> 🔒 **Security Feature**: Regular customers (`customer@example.com` or users signing up through Firebase) **never** see the Store Admin Portal or Delivery Hub links in their navigation bar.

---

## ✨ Key Features

### Customer Storefront
- **Target Price Range**: Filter specifically for affordable clothing (Under ₹499, ₹500–₹999, ₹1,000–₹1,499).
- **Search & Multi-Filter**: Filter by nested category (T-Shirts, Shirts, Hoodies, Chinos, Jeans), size (`XS`, `S`, `M`, `L`, `XL`, `XXL`), color swatches, and price ordering.
- **Product Detail**: Thumbnail image gallery, Indian standard size guide popup, real-time variant stock health status, and verified reviews.
- **Slide-Out Cart Drawer**: Live subtotal calculations, dynamic free-shipping progress indicator (Free above ₹799), and item counters.
- **Checkout & Razorpay**: Multi-step checkout with address form, coupon code validation, test mode Razorpay modal, and Cash on Delivery (COD).
- **Live Order Tracking**: Visual 4-step progress stepper (`Placed` → `Processing` → `Dispatched` → `Delivered`) accessible by order number.

### Store Owner & Admin Panel
- **Real-Time KPI Dashboard**: Live tiles calculating Paid Revenue (₹), Total Orders, Orders Pending Dispatch, and Low-Stock warnings.
- **Low-Stock Alert Banners**: Top-of-dashboard warning banner linking directly to items requiring restocking.
- **Tabular Inlines**: Edit product variants (size/color/price offset) and image galleries inside the product view.
- **Inline Status Editor**: Update order status and payment status directly in the table row without opening every order.
- **One-Click CSV Export**: Bulk export selected orders with customer information, payment details, and totals.
- **Site Branding Management**: Store name, tagline, announcement bar, support contacts, and hero banners editable from admin without code changes.

### Staff & Delivery Hub
- Accessible at `/delivery-portal` for users with role `STAFF`, `DELIVERY`, or `ADMIN`.
- Real-time order search by customer name, phone number, city, or Order ID.
- Quick status updates:
  - 📦 **Pack** (`PROCESSING`)
  - 🚚 **Out for Delivery** (`SHIPPED`)
  - ✅ **Delivered** (`DELIVERED`)
- **COD Collection**: Click *"Collect Cash & Mark Payment as PAID"* upon doorstep receipt.

---

## 📁 Architecture & Folder Structure

```
E-com/
├── backend/
│   ├── core/                        # Django settings, root URLs, WSGI/ASGI
│   ├── apps/
│   │   ├── accounts/                # Custom User (RBAC), Address book, JWT + Firebase Auth
│   │   ├── products/                # Categories, Products (₹299–₹1,499), Variants, Reviews
│   │   ├── orders/                  # Cart checkout, Order models, Delivery Portal APIs
│   │   ├── coupons/                 # Discount rules, percentage/flat ₹ validation
│   │   ├── payments/                # Razorpay order generation & signature verification
│   │   └── site_settings/           # Admin live KPIs, Banners, Announcement Bar
│   ├── templates/admin/             # Custom Django Admin dashboard with KPI metrics
│   ├── media/                       # Generated SVG apparel vectors & hero banners
│   ├── seed_data.py                 # Seeds catalog, categories, staff, admin, and demo users
│   ├── requirements.txt
│   └── .env
│
├── frontend/
│   ├── src/
│   │   ├── components/              # Navigation, CartDrawer, ProductCard
│   │   ├── context/                 # AuthContext (JWT + Firebase), CartContext
│   │   ├── pages/                   # Home, Shop, ProductDetail, Checkout, Success, Tracking, Portal, Profile, Auth
│   │   ├── services/                # Axios API layer, JWT interceptor, Firebase config
│   │   └── utils/                   # Currency formatters in INR (₹)
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── .env
│
└── docs/
    ├── SETUP_GUIDE.md               # Detailed installation walkthrough
    └── DEPLOYMENT.md                # Cloud deployment (Render/Railway + Vercel)
```

---

## 🎟️ Discount & Promo Codes

Pre-seeded coupons ready to test in checkout:

| Coupon Code | Discount Type | Min Order Value | Max Discount Cap | Description |
|---|---|---|---|---|
| `FIRST100` | Flat ₹100 OFF | ₹999 | — | Welcome launch discount |
| `TREND15` | 15% OFF | ₹499 | ₹200 | Seasonal percentage discount |

---

## 🚀 Local Setup Guide

### 1. Prerequisites
- **Python**: 3.11+
- **Node.js**: v18+ (tested up to v24)
- **Git**

### 2. Backend Setup
```powershell
# Open terminal in project root
cd backend

# Create virtual environment (optional if using system python)
python -m venv venv
.\venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run migrations
python manage.py migrate

# Seed catalog, staff, delivery partner, admin, and categories
python seed_data.py

# Start Django development server
python manage.py runserver 8000
```
- Django Admin: [http://localhost:8000/admin/](http://localhost:8000/admin/)
- API Root: [http://localhost:8000/api/](http://localhost:8000/api/)

### 3. Frontend Setup
```powershell
# Open a new terminal in project root
cd frontend

# Install packages
npm install

# Start Vite React server
npm run dev
```
- Storefront URL: [http://localhost:5173](http://localhost:5173)

---

## 📡 API Endpoints Reference

### Authentication (`/api/auth/`)
- `POST /api/auth/login/`: JWT login (accepts `email` or `username`).
- `POST /api/auth/register/`: New customer registration.
- `POST /api/auth/firebase/`: Verifies Firebase ID token & issues JWT.
- `POST /api/auth/token/refresh/`: Refreshes expired access tokens.
- `GET  /api/auth/profile/`: Get logged-in user profile with `role`, `is_staff`, `is_superuser`.
- `GET  /api/auth/addresses/`: List saved delivery addresses.
- `POST /api/auth/addresses/`: Add new delivery location.

### Catalog (`/api/products/`)
- `GET /api/products/`: List products with filters (`category`, `size`, `color`, `min_price`, `max_price`, `ordering`, `search`).
- `GET /api/products/<slug>/`: Detailed product view with gallery images, variant prices, inventory, and reviews.
- `GET /api/products/categories/`: Category tree with nested subcategories.
- `POST /api/products/<slug>/reviews/`: Submit verified customer review & rating.

### Orders & Logistics (`/api/orders/`)
- `POST /api/orders/checkout/`: Create order, reserve inventory, calculate delivery fees/coupons, and initiate Razorpay transaction.
- `GET  /api/orders/`: Customer's past orders history.
- `GET  /api/orders/track/<order_number>/`: Public package fulfillment stepper.
- `GET  /api/orders/delivery/orders/`: Staff & Delivery portal shipments feed.
- `PATCH /api/orders/delivery/update-status/<order_number>/`: Update order state (`PROCESSING`, `SHIPPED`, `DELIVERED`) & collect COD payments.

### Coupons & Site (`/api/coupons/` & `/api/site/`)
- `POST /api/coupons/validate/`: Validate coupon code against cart total.
- `GET  /api/site/config/`: Store settings, announcement banner, and hero sliders.

---

## 🌐 Production Deployment Guidelines

### Backend (Render / Railway)
- Use PostgreSQL by configuring `DATABASE_URL` in environment variables.
- Start server using Gunicorn:
  ```bash
  gunicorn core.wsgi:application --bind 0.0.0.0:$PORT
  ```
- Run static file collection:
  ```bash
  python manage.py collectstatic --noinput
  ```

### Frontend (Vercel / Netlify)
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Environment Variables**:
  ```ini
  VITE_API_BASE_URL=https://your-backend-api.onrender.com
  VITE_FIREBASE_API_KEY=AIzaSy...
  VITE_FIREBASE_AUTH_DOMAIN=trendfit-ecommerce.firebaseapp.com
  VITE_FIREBASE_PROJECT_ID=trendfit-ecommerce
  ```

---

## 📜 License & Acknowledgments
Built with ❤️ for **Soldout Apparel**. Designed for high-scale, accessible fashion commerce.
