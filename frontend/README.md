# Luxe & Loom — China-to-Bangladesh Import & E-Commerce Frontend

Premium, mobile-first React (Vite) frontend application for **Luxe & Loom**, a cross-border China-to-Bangladesh import shopping platform.

## Tech Stack
- React.js (Vite) + JavaScript
- Tailwind CSS + shadcn/ui style Radix UI primitives
- Lucide React icons & Framer Motion animations
- React Router DOM v6
- React Context API + `localStorage` persistence
- React Hook Form + Zod schema validation

## Running Locally
```bash
cd frontend
npm install
npm run dev
```

## Build Production Bundle
```bash
npm run build
```

## Key Features
- **21 Customer Website Pages**: Homepage, All Products, Category Products, Product Details (with live CNY -> BDT breakdown), Search Results, Cart, Checkout (Bangladesh districts & bKash/Nagad/COD), Auth (Login/Register/Forgot Password), Customer Dashboard (Overview, Orders, Order Details, Tracking, Wishlist, Addresses, Profile, Notifications), 10-Stage Shipment Tracking, Request a Product, About, Contact, FAQ, Privacy Policy, and Terms & Conditions.
- **21-Section Admin Dashboard** (`/admin`): Executive overview with Monthly Revenue Chart, Product CRUD & Multiple Image Upload, Simulated Marketplace Product Import (`1688`, `Taobao`, `Tmall`, `JD.com`, `Alibaba`), Category & Brand Management, Live CNY-to-BDT Currency Management, 10-Stage Shipment & Order Control, Shipping Management, Product Requests, Coupons, Banners, Reviews, Analytics, and Settings.
