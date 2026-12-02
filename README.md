# GOOD TIMES Cafe Website

A responsive cafe website built with React + Vite, Python Flask REST API and SQLite.

## Features
- Home, About, Menu, Cart, Checkout, Reservation, Gallery and Contact pages.
- Menu search and category filters.
- Persistent shopping cart using browser local storage.
- Order, reservation and contact forms saved to SQLite.
- Admin login and dashboard for menu management, orders, reservations and enquiries.
- Responsive layout for desktop, tablet and mobile.

## Requirements
- Windows 10/11
- Python 3.10+
- Node.js 20+ and npm
- VS Code (recommended)

## 1. Start the backend (Terminal 1)
Open a terminal in the project folder:

```powershell
cd backend
py -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
Copy-Item .env.example .env
```

Open `backend/.env` and change `SECRET_KEY` and `ADMIN_PASSWORD` before using the admin dashboard. Then run:

```powershell
python app.py
```

The API runs at http://127.0.0.1:5000. SQLite database `good_times.db` is created automatically and sample menu data is inserted on first run.

## 2. Start the frontend (Terminal 2)
From the project root:

```powershell
cd frontend
npm install
npm run dev
```

Open the URL printed by Vite, usually http://localhost:5173.

## Admin dashboard
Open http://localhost:5173/admin. The default local development password is `change-me-now` unless changed in `backend/.env`. Change it before any public deployment.

## Important owner customizations
Before launch, update the cafe's actual:
- Street address and Google Maps embed in `frontend/src/App.jsx`.
- Phone number, email and social media account.
- Opening hours.
- Menu prices, item descriptions and image URLs.
- Delivery / pickup policy and taxes.
- Admin password and `SECRET_KEY`.

The current checkout records orders but does not process online payments. Arrange payment directly with the cafe or integrate a payment provider before accepting online payments.

## API endpoints
- `GET /api/health`
- `GET /api/menu`
- `POST /api/orders`
- `POST /api/reservations`
- `POST /api/contact`
- `POST /api/admin/login`
- `GET /api/admin/dashboard` (admin token required)
- `POST /api/admin/menu` (admin token required)
- `PUT /api/admin/menu/<id>` (admin token required)
- `DELETE /api/admin/menu/<id>` (admin token required)

## Deployment notes
This project is configured for local development. For public deployment:
1. Deploy the Flask API to a Python-capable host.
2. Use a persistent disk/managed database for production data (SQLite on ephemeral hosting may lose data).
3. Set `SECRET_KEY`, `ADMIN_PASSWORD`, `DATABASE_PATH`, and `FRONTEND_ORIGIN` as host environment variables.
4. Set `VITE_API_URL` in the frontend build environment to your deployed API URL.
5. Build the frontend with `npm run build` and deploy the `frontend/dist` directory to static hosting.
6. Use HTTPS and configure production CORS to only allow your website domain.

## Notes
- Food photography and Google Fonts load from external providers, so internet access is needed for those assets.
- This is a starter business website, not a payment-certified ecommerce platform. Review privacy, food licensing, tax and consumer requirements before public launch.
