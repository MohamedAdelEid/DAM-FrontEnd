# DAM Ecommerce — Angular Frontend

English admin dashboard for the DAM ecommerce platform, connected to the Django REST API.

## Stack

| Purpose | Package |
|---------|---------|
| UI (shadcn-style) | Spartan UI |
| Notifications | sileo-angular |
| Validation | Zod + Reactive Forms |
| Icons | @lucide/angular |
| Animation | @scripttype/ng-motion |
| HTTP / Auth | Angular HttpClient + JWT |

## Prerequisites

1. **Django API** running at `http://127.0.0.1:8000`
2. Install CORS in Django (one-time):

```bash
cd DAM---django-project
pip install django-cors-headers==4.9.0
python manage.py migrate
python manage.py runserver
```

3. Seed test users (optional):

```bash
python manage.py seed_users
# admin / customer / seller — password: Dam@123456
```

## Run frontend

```bash
cd dam-ecommerce
npm install
npm start
```

Open: `http://localhost:4200`

## API integration

Base URL: `http://127.0.0.1:8000/api/v1` (see `src/environments/environment.ts`)

### Auth endpoints wired

| Flow | Endpoints |
|------|-----------|
| Register | `POST /auth/register/` → verify email |
| Login | `POST /auth/login/` → JWT + profile |
| Logout | `POST /auth/logout/` (blacklist refresh) |
| Refresh | `POST /auth/refresh/` (auto via interceptor) |
| Verify email | `POST /auth/verify-email/` |
| Resend code | `POST /auth/resend-verification/` |
| Forgot password | `POST /auth/forgot-password/` |
| Verify reset OTP | `POST /auth/verify-reset-otp/` |
| Reset password | `POST /auth/reset-password/` |
| Profile | `GET /accounts/profile/` |

### Project structure

```
src/app/core/
├── api/              # auth-api, accounts-api, config
├── interceptors/     # JWT auth + refresh interceptor
├── services/         # auth, token-storage, toast
├── guards/           # authGuard, guestGuard
└── models/           # TypeScript API types
```

## Routes

| Path | Page |
|------|------|
| `/auth/login` | Sign in (username + password) |
| `/auth/register` | Create account |
| `/auth/verify-email` | Email verification OTP |
| `/auth/forgot-password` | Request reset code |
| `/auth/verify-reset-otp` | Verify reset OTP |
| `/auth/reset-password` | Set new password |
| `/dashboard` | Dashboard (protected) |
