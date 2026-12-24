# 🧳 TravelBox — Smart Travel Essentials E-Commerce & Kit Builder

**TravelBox** is a responsive, frontend-only travel essentials e-commerce web application built with **React**, **React Router**, **Context API**, **Bootstrap 5**, and **custom CSS3**, using browser `LocalStorage` for full client-side persistence.

In addition to browsing **156 verified travel products across 13 categories** with **Indian Rupee (₹)** pricing, users can use the **3-Step Smart Travel Box Builder** to generate personalized, discounted packing bundles tailored to their destination, trip duration, and travel type.

---

## ✨ Key Features

### 🛍️ Customer Storefront
- **156 Real-World Products Across 13 Categories:** `12` products per category (`Travel backpacks`, `Cabin trolley bags`, `Check-in luggage`, `Duffel bags`, `Laptop travel bags`, `Packing cubes and luggage organizers`, `Toiletry and cosmetic bags`, `Passport holders and travel wallets`, `Travel neck pillows`, `Luggage tags and locks`, `Travel pouches`, `Travel accessories`, and `Travel electronics and adapters`).
- **INR (₹) MRP, Selling Price & Discount Engine:** Shared calculation utility (`src/utils/pricing.js`) storing numeric INR values, computing `(MRP - Selling Price) / MRP × 100`, free express shipping threshold (`₹1,999`), and bundle savings consistently across Shop, Product Details, Cart, Checkout, and Order Receipts.
- **Smart Travel Box Builder (`/build-travel-box`):** Rule-based recommendation engine (`src/utils/boxBuilderRules.js`) that scores and selects category-diverse essentials by Destination, Duration, and Travel Type with live customization and one-click cart addition.
- **Search & Multi-Facet Filtering (`/shop`):** Live text search, horizontal category pills, INR price range filters, star rating filters, multi-select brand filters, stock toggle, sorting, and incremental pagination.
- **Per-Customer Isolation & Guest Cart Merge:** Isolated carts, wishlists, profile edits, and order history per customer account, with automatic guest-to-customer cart merging on login or registration.
- **Dark Teal Luxury Checkout & Celebratory Order Confirmation:** Clean cream form cards, automatic catalog stock deduction on order placement, and itemized receipts.

### 🛡️ Super Admin Panel (`/admin`)
- **Desert Luxury Admin Workspace:** Custom SVG-curved sidebar (`AdminSidebar.jsx`) with role-guarded routes (`ProtectedRoute.jsx`).
- **Full Store CRUD:** Manage products (with `MRP >= Selling Price` validation), categories, curated travel kits, customer account activation, order status updates (`Pending` → `Confirmed` → `Shipped` → `Delivered` / `Cancelled`), revenue analytics, and global store settings.

---

## 🛠️ Tech Stack

- **Frontend:** React `18.3.1`, React Router DOM `7.1.1`, JavaScript (ES6+)
- **Styling & UI:** CSS3 custom design system, Bootstrap `5.3.3`, Lucide React `0.469.0`
- **Build Tooling:** Vite `6.0.5`
- **Persistence:** Browser `LocalStorage` with versioned seed synchronization (`CURRENT_CATALOG_VERSION`)

---

## 📁 Project Structure

```text
TravelBox/
├── public/images/                # Hero, checkout, confirmation, and admin background visuals
├── src/
│   ├── App.jsx                   # Routes & role-based ProtectedRoute guards
│   ├── index.css                 # Custom CSS theme system & responsive styling
│   ├── components/               # Navbar, Footer, ProductCard, SearchBar, AdminSidebar, etc.
│   ├── context/                  # AuthContext, StoreContext, ToastContext
│   ├── data/initialData.js       # 156 products, 13 categories, kits, sample orders, seed users
│   ├── hooks/useScrollReveal.js  # IntersectionObserver scroll-reveal hook
│   ├── pages/                    # Home, Shop, ProductDetails, TravelBoxBuilder, Cart, Wishlist, Checkout, OrderConfirmation, CustomerDashboard, MyOrders, Login, Register
│   ├── pages/admin/              # AdminDashboard, Products, Categories, Kits, Customers, Orders, Settings
│   └── utils/                    # pricing.js, boxBuilderRules.js, localStorage.js, formatters.js
├── index.html
├── package.json
└── vite.config.js
```

---

## 🚀 Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev

# 3. Build for production
npm run build

# 4. Preview production build
npm run preview
```

---

## 🔑 Demo Credentials

- **Super Admin (`/admin`):** `admin@travelbox.com` / `Admin@123` *(public admin registration is disabled)*
- **Sample Customer (`/login`):** `maya.lin@example.com` / `Travel@123` *(or register a new customer via `/register`)*

---

## ⚠️ Demonstration Notice

> This is a **frontend-only portfolio/demonstration project** using browser `LocalStorage` for authentication and data persistence. Client-side storage is not intended as production server-grade authentication or security.
