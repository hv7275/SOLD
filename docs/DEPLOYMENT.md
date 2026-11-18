# Production Deployment Guide: TrendFit E-Commerce

This guide outlines production deployment for the Django backend (on Render/Railway with PostgreSQL) and the React frontend (on Vercel/Netlify).

---

## 1. Backend Deployment (Render / Railway)

### A. PostgreSQL Configuration
In `backend/core/settings.py`, replace SQLite with `dj-database-url` or environment variable parsing:
```python
import dj_database_url
import os

DATABASES = {
    'default': dj_database_url.config(
        default=os.getenv('DATABASE_URL'),
        conn_max_age=600,
        ssl_require=True
    )
}
```

### B. WSGI Server & Static Files
Add `gunicorn` and `whitenoise` to `requirements.txt`:
```text
gunicorn>=21.2.0
whitenoise>=6.6.0
dj-database-url>=2.1.0
psycopg2-binary>=2.9.9
```

Add WhiteNoise to middleware right after SecurityMiddleware in `settings.py`:
```python
MIDDLEWARE = [
    'corsheaders.middleware.CorsMiddleware',
    'django.middleware.security.SecurityMiddleware',
    'whitenoise.middleware.WhiteNoiseMiddleware',
    ...
]
STATICFILES_STORAGE = 'whitenoise.storage.CompressedManifestStaticFilesStorage'
```

### C. Build & Start Commands (e.g., Render Web Service)
- **Build Command**:
  ```bash
  pip install -r requirements.txt && python manage.py collectstatic --no-input && python manage.py migrate
  ```
- **Start Command**:
  ```bash
  gunicorn core.wsgi:application --bind 0.0.0.0:$PORT
  ```

### D. Production Environment Variables
| Variable | Value Example |
|---|---|
| `DEBUG` | `False` |
| `SECRET_KEY` | High-entropy 50+ character random string |
| `ALLOWED_HOSTS` | `api.yourdomain.com,your-service.onrender.com` |
| `DATABASE_URL` | `postgresql://user:pass@host:5432/dbname` |
| `RAZORPAY_KEY_ID` | `rzp_live_...` |
| `RAZORPAY_KEY_SECRET` | `live_secret_...` |
| `FRONTEND_URL` | `https://your-store.vercel.app` |

---

## 2. Frontend Deployment (Vercel / Netlify)

### A. Vercel Configuration
1. Push the code to a Git repository (GitHub/GitLab).
2. Import repository in **Vercel**.
3. Set the **Root Directory** to `frontend`.
4. Configure Build Settings:
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
5. Set Environment Variables:
   - `VITE_API_BASE_URL`: `https://your-backend.onrender.com`
   - `VITE_RAZORPAY_KEY_ID`: `rzp_live_...`

### B. Single Page Application (SPA) Routing
For Netlify or Apache/Nginx, add `frontend/public/_redirects`:
```text
/*    /index.html   200
```
For Vercel, a `vercel.json` rewrite:
```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

---

## 3. Media Files Storage (Production)
For user-uploaded photos and product images in production:
- Use **AWS S3** or **Google Cloud Storage (GCS)** via `django-storages`.
- Configure `DEFAULT_FILE_STORAGE = 'storages.backends.s3boto3.S3Boto3Storage'`.
