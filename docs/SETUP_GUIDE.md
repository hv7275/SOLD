# TrendFit E-Commerce Setup & Local Execution Guide

This full-stack platform is designed for an affordable clothing brand (target price range: **₹299–₹1,499**) with a customized Django Admin suite for the store owner and a modern React + Tailwind CSS frontend.

---

## 1. Prerequisites
- **Python**: 3.11+
- **Node.js**: v18+ (tested on v24)
- **Git**

---

## 2. Backend Setup (Django + Django REST Framework)

### A. Environment & Dependencies
```powershell
# Navigate to backend directory
cd backend

# Create & activate a virtual environment (optional if using user/system python)
python -m venv venv
.\venv\Scripts\activate

# Install required packages
python -m pip install -r requirements.txt
```

### B. Environment Variables (`.env`)
The `.env` file has been pre-configured in `backend/.env`. You can customize it as needed:
```ini
SECRET_KEY=django-insecure-trendfit-super-secret-key-change-in-prod-2026
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1

# Database (Default: SQLite for development; use PostgreSQL for production)
DB_ENGINE=django.db.backends.sqlite3
DB_NAME=db.sqlite3

# Razorpay Test Credentials (Get yours from dashboard.razorpay.com)
RAZORPAY_KEY_ID=rzp_test_placeholder_key_id
RAZORPAY_KEY_SECRET=rzp_test_placeholder_secret

# Frontend origin for CORS
FRONTEND_URL=http://localhost:5173
```

### C. Database Migrations & Initial Seed Data
```powershell
# Run migrations (already generated for all apps)
python manage.py migrate

# Seed catalog, sample categories, discount coupons, and store settings
python seed_data.py
```

### D. Running the Backend Server
```powershell
python manage.py runserver 8000
```
- API Base URL: `http://localhost:8000/api/`
- Custom Admin Dashboard: `http://localhost:8000/admin/`

---

## 3. Frontend Setup (React + Vite + Tailwind CSS)

### A. Install Dependencies & Build Check
```powershell
cd frontend
npm install
npm run build
```

### B. Frontend Environment (`frontend/.env`)
```ini
VITE_API_BASE_URL=http://localhost:8000
VITE_RAZORPAY_KEY_ID=rzp_test_placeholder_key_id
```

### C. Run the Frontend Development Server
```powershell
npm run dev
```
Open your browser at `http://localhost:5173`.

---

## 4. Default Seeded Credentials

| Role | Email | Password | Access |
|---|---|---|---|
| **Store Owner (Superuser)** | `admin@trendfit.in` | `AdminPassword@2026` | Full Django Admin (`/admin/`) |
| **Customer** | `customer@example.com` | `CustomerPassword@2026` | Frontend Customer Portal |

---

## 5. Discount / Promo Codes Included in Seed Data
- `FIRST100`: Flat **₹100 OFF** on orders above ₹999.
- `TREND15`: **15% OFF** (up to ₹200) on orders above ₹499.

---

## 6. Admin Panel Highlights (For Store Owners)
- **Live KPI Header**: Real-time sales total, order count, orders awaiting dispatch, and low-stock alerts.
- **Stock Warnings**: Instant alerts when items drop below their low-stock threshold.
- **Variant Management**: Size (XS–XXL) & Color with hexadecimal swatches directly inside the Product editor.
- **CSV Orders Export**: Export filtered order lists with customer and payment information with a single click.
- **Site Branding**: Update store name, banners, announcement bar, and delivery fee thresholds directly from the admin interface.
