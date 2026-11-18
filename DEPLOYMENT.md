# 🚀 Deployment Guide: Supabase + Render + Vercel

This repository is pre-configured for direct cloud deployment with **zero lock-in**:
- **Database**: [Supabase](https://supabase.com/) (Managed PostgreSQL)
- **Backend**: [Render](https://render.com/) (Django REST Framework + Gunicorn + WhiteNoise)
- **Frontend**: [Vercel](https://vercel.com/) (React + Vite + Tailwind CSS)

---

## Part 1: Database Setup (Supabase)

1. Sign up / Log in to [Supabase](https://supabase.com/).
2. Click **New Project**:
   - **Name**: `soldout-ecommerce` (or any name)
   - **Database Password**: Set a strong password (save this, you'll need it).
   - **Region**: Choose closest to you (e.g. `ap-south-1` Mumbai / Singapore).
3. Once the database is provisioned, go to **Project Settings** (gear icon) > **Database**.
4. Scroll to **Connection string**:
   - Choose **URI** tab.
   - Select **Mode: Transaction** (or **Session**; port `5432` or `6543`).
   - Copy the URI string. It will look like:
     ```
     postgresql://postgres.[project-ref]:[YOUR-PASSWORD]@aws-0-ap-south-1.pooler.supabase.com:6543/postgres
     ```
   - Replace `[YOUR-PASSWORD]` with your actual database password.
   - Append `?sslmode=require` if not already present.

---

## Part 2: Backend Deployment (Render)

1. Push your code to GitHub:
   ```bash
   git add .
   git commit -m "Configure production deployment for Render and Vercel"
   git push origin main
   ```
2. Log in to [Render](https://render.com/).
3. Click **New +** > **Web Service**.
4. Connect your GitHub repository (`E-com` / `Soldout`).
5. Configure the service:
   - **Name**: `soldout-backend`
   - **Root Directory**: `backend`
   - **Runtime**: `Python 3`
   - **Build Command**: `bash build.sh`
   - **Start Command**: `gunicorn core.wsgi:application`
   - **Instance Type**: Free
6. Under **Environment Variables**, add:
   | Key | Value | Description |
   |---|---|---|
   | `DATABASE_URL` | `postgresql://postgres...` | Your Supabase connection URI from Part 1 |
   | `SECRET_KEY` | *(Click "Generate" on Render)* | Django production secret key |
   | `DEBUG` | `False` | Production safety |
   | `ALLOWED_HOSTS` | `.onrender.com,localhost,127.0.0.1` | Allowed hosts |
   | `CORS_ALLOW_ALL_ORIGINS` | `True` | Or set your Vercel URL |
   | `RAZORPAY_KEY_ID` | `rzp_test_U1cWngpaNO1442` | Your Razorpay Key ID |
   | `RAZORPAY_KEY_SECRET` | `aRiYGTLztUNHpSmyi2FsA2Q2` | Your Razorpay Key Secret |
   | `FIREBASE_PROJECT_ID` | `trendfit-ecommerce` | Firebase Project ID |
7. Click **Create Web Service**.
8. Render will run `build.sh` (installs requirements, collects static assets, and automatically runs `python manage.py migrate` against Supabase!).
9. *(Optional)* To seed initial catalog data:
   - In Render dashboard, click **Shell** in your Web Service sidebar.
   - Run: `python seed_data.py`
   - Initial demo products, categories, coupons, and staff/admin accounts will be populated.
10. Copy your Render Backend URL (e.g., `https://soldout-backend.onrender.com`).

---

## Part 3: Frontend Deployment (Vercel)

1. Log in to [Vercel](https://vercel.com/).
2. Click **Add New...** > **Project**.
3. Import your GitHub repository (`E-com` / `Soldout`).
4. In the **Configure Project** screen:
   - **Framework Preset**: `Vite`
   - **Root Directory**: Click `Edit` and select `frontend`! *(Critical step)*
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
5. Expand **Environment Variables** and add:
   | Key | Value | Description |
   |---|---|---|
   | `VITE_API_BASE_URL` | `https://soldout-backend.onrender.com/api` | Your Render Backend URL + `/api` |
   | `VITE_RAZORPAY_KEY_ID` | `rzp_test_U1cWngpaNO1442` | Razorpay Key ID |
   | `VITE_FIREBASE_API_KEY` | `your_firebase_api_key` | From your `frontend/.env` |
   | `VITE_FIREBASE_AUTH_DOMAIN` | `trendfit-ecommerce.firebaseapp.com` | From your `frontend/.env` |
   | `VITE_FIREBASE_PROJECT_ID` | `trendfit-ecommerce` | From your `frontend/.env` |
   | `VITE_FIREBASE_STORAGE_BUCKET` | `trendfit-ecommerce.firebasestorage.app` | From your `frontend/.env` |
   | `VITE_FIREBASE_MESSAGING_SENDER_ID` | `319454152309` | From your `frontend/.env` |
   | `VITE_FIREBASE_APP_ID` | `1:319454152309:web:96e1a498066f1fc9536868` | From your `frontend/.env` |
6. Click **Deploy**.
7. Vercel will build the frontend and provide your live URL (e.g. `https://soldout-shop.vercel.app`).
8. You're done! Your full-stack e-commerce store is live on the internet!
