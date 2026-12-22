# MoloCart

I built MoloCart as a full-stack online grocery store where shoppers can
browse fresh groceries, manage their cart and pay online or on delivery,
with a seller portal to manage products and orders.

Live demo: https://molocart.vercel.app

Admin demo (read-only): https://molocart.vercel.app/seller — click **Try Demo Admin (Read-Only)** to explore the seller dashboard without needing credentials.

## What it does
- browse groceries by category, best sellers and live search
- view product details, gallery images and related items
- manage a persistent shopping cart synced to your account
- save delivery addresses and checkout with Korapay or Cash on Delivery
- sign up, log in and reset passwords with a 6-digit OTP flow
- add products with Cloudinary image uploads and toggle stock in the seller portal
- track orders from both the customer and seller views
- explore the seller portal safely in server-enforced read-only Demo Admin mode

## Stack
React, Vite, Tailwind CSS, Node.js, Express, MongoDB, Cloudinary, Korapay

## Running it locally

Backend:
```bash
cd server
npm install
cp .env.example .env
npm run server
```

Frontend:
```bash
cd client
npm install
cp .env.example .env
npm run dev
```

You will need your own keys in `server/.env` and `client/.env`. Check `server/.env.example`
and `client/.env.example` for the full list.

Built by Rex.
