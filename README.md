# MoloCart

MoloCart is a full-stack online grocery shopping platform built with the MERN stack (MongoDB, Express v5, React 19, Node.js), Tailwind CSS v4, Cloudinary media storage, and Korapay + Cash on Delivery checkout.

## Features

- **Customer Storefront (`/`)**: Category browsing, live search, product details with related products, persistent shopping cart, saved delivery addresses, Korapay online checkout & COD orders, and JWT auth with 6-digit OTP password reset.
- **Seller / Admin Portal (`/seller`)**: Add products with Cloudinary uploads, manage product stock availability, and inspect customer orders.
- **Read-Only Demo Admin Mode**: Safe, server-enforced read-only preview of the Admin portal for recruiters and reviewers.

## Live Demo Access

Recruiters and hiring managers can explore the Admin / Seller dashboard safely without needing credentials:

1. Navigate to **`/seller`** (e.g. `https://molocart.vercel.app/seller`).
2. Click the **"Try Demo Admin (Read-Only)"** button below the login form.
3. Browse the **Product List**, **Orders**, and **Add Product** views freely.

> All mutating actions (creating products, toggling stock, uploading media, triggering payments, or resetting passwords) are enforced read-only at the API layer (`HTTP 403 DEMO_READ_ONLY`) so live data and external storage remain protected.

## Local Development

### 1. Backend (`server/`)
```bash
cd server
cp .env.example .env   # Fill in your MongoDB, JWT, Cloudinary, Korapay & admin values
npm install
npm run seed:demo      # Optional: ensures Demo Admin & non-destructive starter data if DB is empty
npm run server
```

Set `ENABLE_DEMO_ADMIN=true` in `server/.env` (and in your Vercel backend environment variables) to enable the 1-click Demo Admin endpoint (`POST /api/seller/demo-login`).

### 2. Frontend (`client/`)
```bash
cd client
cp .env.example .env
npm install
npm run dev
```
