# The Grand Table — Hotel Menu Management System

A full-stack hotel restaurant menu and administration platform served from a single **Laravel for Rust (v0.5)** application. It provides two distinct interfaces:

1. **Public Customer Website (`/`)** — An editorial, mobile-friendly digital menu backed live by PostgreSQL.
2. **Protected Admin Dashboard (`/admin`)** — A session-authenticated management console for courses, dishes, food photography, restaurant branding, and printable QR signage.

---

## Customer Website

- **URL:** `/` (public, no authentication required)
- Displays the restaurant's dynamic branding, hero photography, dining courses, live menu items, **Our Philosophy** section, opening hours, and contact details loaded from PostgreSQL.
- Interactive browsing:
  - Click any **Food Category** card or **Category Tab** (showing live dish counts) to filter and smoothly scroll to the menu.
  - Search dishes by name or description in real time.
  - Filter by availability (**All**, **Available**, **Unavailable**).
  - Clear visual distinction between available and unavailable dishes (muted imagery, **Unavailable** badge, and strikethrough pricing on unavailable items).
  - Polished empty states when no categories or matching dishes exist.

## Admin Dashboard

- **URL:** `/admin` (protected by `laravel::auth::Authenticate` middleware; guests are redirected to `/login`)
- Unified sidebar navigation (with responsive mobile drawer) across:
  - **Dashboard (`/admin`)** — Category, active course, dish, and daily availability counts, recent menu updates, and quick action shortcuts.
  - **Categories (`/admin/categories`)** — Create, edit, reorder, activate/deactivate, and delete courses with unique slug validation and foreign-key protection (`restrict_on_delete()` prevents deleting a category that still contains menu items).
  - **Menu Items (`/admin/menu-items`)** — Create, edit, delete, reorder, search, filter by category/availability, sort (`Name A–Z`, `Price Low–High`, `Price High–Low`, `Recently Added`), paginate (10 per page), upload JPEG/PNG/WebP photos (max 5 MB), and toggle dish availability with one click.
  - **QR Code (`/admin/qr-code`)** — Branded table-tent card pointing dynamically to the current origin (`/`), with **1024×1024 PNG download**, **Print Table Card** layout, and link copy button.
  - **Settings (`/admin/settings`)** — Singleton restaurant profile (`restaurant_settings` table with `UNIQUE` `singleton_key`) for managing restaurant name, tagline, logo, address, phone, email, and opening hours.

## Admin Login

- **URL:** `/login` (guest-only via `RedirectIfAuthenticated`; authenticated admins are redirected to `/admin`)
- Session-based authentication using Bcrypt password hashing (`laravel::hash`).
- Rate-limited login attempts (**5 attempts per minute** per email and client network).
- Sign-out (`POST /logout`) clears the session, regenerates session/CSRF tokens, and triggers Inertia history encryption (`clear_history`).
- Public self-registration is intentionally disabled.

---

## Evaluator Access Guide

1. Start the application (see [Running the Application](#running-the-application)).
2. **Customer Website:** Open `http://localhost:8000/` directly—no login is required.
3. **Admin Dashboard:**
   - First create a demo admin account using your own chosen credentials via the `admin:create` command (see [Admin Account Creation](#admin-account-creation)).
   - Open `http://localhost:8000/admin` (you will be redirected to `http://localhost:8000/login`).
   - Sign in with the `ADMIN_EMAIL` and `ADMIN_PASSWORD` you created.
   - Explore **Dashboard**, **Categories**, **Menu Items**, **QR Code**, and **Settings**.
   - Click **Sign Out** in the sidebar to verify protected routes redirect guests back to `/login`.

---

## Features

| Area | Capabilities |
| --- | --- |
| Public Menu | Live PostgreSQL data, smooth scrolling, category tabs with counts, search, availability filter, INR formatting, responsive mobile layout |
| Authentication | Session login/logout, Bcrypt hashing, 5/min throttling, `Authenticate` & `RedirectIfAuthenticated` middleware, Inertia history encryption, no public signup |
| Categories CRUD | Unique slugs, descriptions, sort ordering, active/inactive visibility, item counts, confirmation modal, FK delete protection |
| Menu Items CRUD | Eager-loaded categories, INR pricing (`min_value(1)`), availability toggle, backend search/filter/sort/pagination, image thumbnails, missing-photo badges |
| Image & Logo Uploads | JPEG/PNG/WebP content-inspected MIME validation, 5 MB limit, random unique filenames on the `public` disk, live previews, old-file cleanup |
| QR Code Generator | Dynamic origin URL (`window.location.origin`), `1024×1024` high-error-correction PNG export, branded printable table card |
| Restaurant Settings | Singleton database record, dynamic branding across homepage and QR card, sensible defaults when unconfigured |
| Demo Seeding | Idempotent seeder (`4` active categories, `17` unique dishes with distinct verified food photos); safe to re-run without duplicates or overwriting uploaded images/users |

---

## Technology Stack

- **Backend:** Rust, Laravel for Rust (`0.5.0`), Tokio, Serde
- **Frontend:** React 19, TypeScript, Inertia.js (`@inertiajs/react` v3), Tailwind CSS v4, Vite Plus
- **Database:** PostgreSQL
- **QR Generation:** `qrcode` (`@types/qrcode`)
- **Typography:** Instrument Serif & Instrument Sans (loaded via Bunny Fonts)

---

## Local Installation

### Prerequisites
- **Rust** (stable toolchain with Cargo)
- **Node.js** `^22.18.0 || ^24.11.0 || >=26.0.0` and `npm`
- **PostgreSQL** (running locally or accessible over network)

### Steps
1. Install frontend dependencies:
   ```sh
   npm install
   ```
2. Copy `.env.example` to `.env` (never commit `.env` files):
   ```sh
   cp .env.example .env
   ```
3. Configure `APP_KEY` (if empty) and PostgreSQL connection variables in `.env` (see below).

---

## Database Setup

### PostgreSQL Configuration
In `.env`, configure your PostgreSQL connection matching your local or hosted database:

```env
DB_CONNECTION=postgres
DATABASE_URL=postgres://postgres:<your-password>@127.0.0.1/laravel
```

*(Default fallback connection is defined in `src/config/database.rs` without hardcoded passwords.)*

### Run Migrations
```sh
cargo run -- migrate
```
*(Or `laravel migrate` if the `laravel` CLI is installed.)*

### Seed Demo Menu Data (Idempotent)
Populate the 4 categories (`Starters`, `Main Course`, `Desserts`, `Beverages`) and 17 menu items (each with a unique verified food photograph):

```sh
cargo run -- db:seed
```

Re-running `db:seed` will **not** create duplicate categories or menu items, will **not** overwrite admin-uploaded images, and will **not** modify or delete existing user accounts.

---

## Admin Account Creation

No credentials are hardcoded in the repository. To create an initial/demo admin account, pass `ADMIN_EMAIL` and `ADMIN_PASSWORD` via environment variables and run `admin:create`:

**PowerShell (Windows):**
```powershell
$env:ADMIN_EMAIL = "admin@yourdomain.example"
$env:ADMIN_PASSWORD = "use-a-strong-password-here"
cargo run -- admin:create
```

**macOS / Linux:**
```sh
ADMIN_EMAIL="admin@yourdomain.example" ADMIN_PASSWORD="use-a-strong-password-here" cargo run -- admin:create
```

The command validates that both values are non-empty, skips creation if the email already exists, hashes the password with `laravel::hash::make` (Bcrypt), and never logs or prints the password.

---

## Running the Application

### Development (Rust Server + Queue Worker + Vite)
```sh
npm run dev
```
- **Customer Website:** `http://localhost:8000/`
- **Admin Dashboard:** `http://localhost:8000/admin`
- **Vite Dev Server:** `http://localhost:5173/`

### Useful Verification Commands
| Command | Purpose |
| --- | --- |
| `cargo check` | Compile-check the Rust backend |
| `cargo test` | Run backend feature tests |
| `npm run check` | Check frontend formatting, linting, and types |
| `npm run types:check` | Run TypeScript type checking (`tsc --noEmit`) |
| `npm run build` | Build production frontend assets into `public/build/` |

---

## Image Storage Requirements

- Uploaded dish photos and restaurant logos are stored on Laravel for Rust's built-in **`public` disk** at `storage/app/public/`:
  - Dish images: `storage/app/public/menu-items/`
  - Restaurant logo: `storage/app/public/restaurant/`
- Files on the `public` disk are served automatically over HTTP at `/storage/<path>`.
- Accepted formats: **JPEG, PNG, and WebP** (content-inspected MIME check), maximum **5 MB** per upload.
- Filenames are randomly generated on upload; original client filenames are never trusted.
- **Note for cloud/container deployments:** Local filesystem storage is ephemeral on many PaaS hosts. For persistent production uploads, configure an S3-compatible disk (`s3`) or Laravel Cloud Object Storage (see `laravel-rust` `docs/filesystem.md`).

---

## Deployment Requirements & Remaining Steps

1. **Production Environment:** Set `APP_ENV=production`, `APP_DEBUG=false`, a strong `APP_KEY`, your production `APP_URL`, and production `DATABASE_URL` via your host's secret manager (never commit `.env`).
2. **Build Assets & Binary:**
   ```sh
   npm run build
   cargo build --release
   ```
3. **Database & Admin:** Run `cargo run --release -- migrate` (and optionally `db:seed`), then run `admin:create` with production `ADMIN_EMAIL` / `ADMIN_PASSWORD`.
4. **HTTPS & QR Code:** Serve over HTTPS so session cookies and authentication stay encrypted. After deployment, open `/admin/qr-code` on the live domain to download/print the final QR code pointing to your production URL.
5. **Persistent File Storage:** Configure S3/object storage if deploying to containers without persistent volumes, and verify upload write permissions if using a persistent local volume.
6. **Version Control Hygiene:** Before pushing to a Git remote, initialize/verify Git status to confirm `.env`, `.env.backup`, `.env.production`, `target/`, and `node_modules/` remain ignored via `.gitignore`.

---

## Security Hygiene

- `.env`, `.env.backup`, and `.env.production` are listed in `.gitignore`.
- All `/admin/*` and `/logout` routes require `Authenticate` middleware.
- All state-changing web requests run through Laravel's `web` middleware group (sessions + CSRF protection).
- Sensitive user fields (`password`, `remember_token`) carry `#[serde(skip)]` so they are never serialized into Inertia props or JSON responses.
- Demo seed data contains zero hardcoded admin passwords or database credentials.

## License

MIT
