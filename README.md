# 🛍️ NovaCart — Modern E-Commerce Platform

A modern, responsive e-commerce web application built with **Next.js, TypeScript, Tailwind CSS, and Supabase**. NovaCart provides a complete online shopping experience with product discovery, authentication, cart management, wishlist, checkout, and order tracking.

<p align="center">
  <a href="https://novacart-drab.vercel.app/"><strong>🌐 Live Demo</strong></a> ·
  <a href="https://github.com/aditya24-hum/NovaCart"><strong>📂 GitHub Repository</strong></a>
</p>

---

## ✨ Features

### 🛒 Shopping Experience
- Browse products and product categories
- Search, filter, and sort products
- View detailed product information
- Add and remove products from cart
- Manage product quantities
- Wishlist functionality
- Responsive shopping experience

### 👤 Authentication & Account
- User registration and login
- Secure authentication with Supabase
- User account dashboard
- Manage delivery addresses
- Add, edit, delete, and select default addresses

### 📦 Orders & Checkout
- Checkout and delivery address selection
- Order creation and order history
- Detailed order receipts
- Order status tracking
- Payment success, failure, and cancellation flows

### 💳 Demo Payment System
- Simulated payment processing
- Demo transaction references
- Order confirmation and cancellation
- Inventory updates during order processing

**Note:** Payments are simulated for demonstration purposes. No real money is processed.

---

## 🧰 Tech Stack

| Technology | Purpose |
|---|---|
| Next.js | React framework and application routing |
| React | User interface |
| TypeScript | Type safety |
| Tailwind CSS | Styling and responsive design |
| Supabase | Backend and database |
| PostgreSQL | Database |
| Supabase Auth | User authentication |
| Git & GitHub | Version control |
| Vercel | Deployment and hosting |

---

## 🚀 Live Preview

**Visit the deployed application:**

https://novacart-drab.vercel.app/

---

## ⚙️ Run Locally

### 1. Clone the repository

```bash
git clone https://github.com/aditya24-hum/NovaCart.git
```

### 2. Navigate to the project

```bash
cd NovaCart
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env.local` file in the project root.

Add your Supabase project credentials using the variable names expected by the application:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

If your application uses `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` instead, use that exact variable name.

Never commit your actual credentials or service-role key.

### 5. Start the development server

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

---

## 🗄️ Backend Setup

NovaCart uses Supabase for its backend infrastructure.

1. Create a Supabase project.
2. Configure the required database tables and Row Level Security policies.
3. Run the project's database seed script where applicable.
4. Configure Supabase Authentication redirect URLs.
5. Add the Supabase environment variables to `.env.local`.

---

## 📁 Project Structure

```text
NovaCart/
├── public/
├── src/
│   ├── app/
│   │   ├── account/
│   │   ├── api/
│   │   ├── auth/
│   │   ├── checkout/
│   │   ├── products/
│   │   └── ...
│   ├── components/
│   │   ├── account/
│   │   └── layout/
│   ├── context/
│   └── lib/
├── supabase/
│   └── seed.sql
├── package.json
├── tsconfig.json
└── README.md
```

---

## 📱 Responsive Design

NovaCart is designed to provide a responsive shopping experience across desktop, tablet, and mobile devices.

---

## 🔒 Security Notes

- Supabase authentication for user accounts.
- Row Level Security for protected user data.
- Server-side validation for order creation.
- Stock and order processing handled through secure database functions.
- Environment variables used for project configuration.

---

## 🎯 Future Improvements

- Real payment gateway integration
- Product reviews and ratings
- Admin dashboard
- Advanced inventory management
- Order email notifications
- Enhanced analytics

---

## 👨‍💻 Developer

**Aditya Gupta**

B.Tech Information Technology Student | Frontend & Full-Stack Web Developer

- GitHub: [@aditya24-hum](https://github.com/aditya24-hum)
- Project: [NovaCart](https://github.com/aditya24-hum/NovaCart)
- Live Website: [novacart-drab.vercel.app](https://novacart-drab.vercel.app/)

---

⭐ If you like this project, consider giving the repository a star!
