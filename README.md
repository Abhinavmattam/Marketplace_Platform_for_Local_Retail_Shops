# Marketplace Platform for Local Retail Shops

A full-stack marketplace application designed to bridge the gap between local retail shops and customers. This platform provides dedicated interfaces for both shop owners and customers, complete with real-time order tracking, geographical location picking, and secure authentication.

## Project Structure

The project is divided into three main components:

- **`backend/`**: A Node.js and Express backend server powered by SQLite. Handles user authentication (JWT), product management, order processing, and geocoding services.
- **`customer-app/`**: A React frontend tailored for customers. Allows users to browse nearby shops, view products, add items to their cart, place orders, and pick precise delivery locations using an interactive map.
- **`frontend/`**: A React frontend designed as an admin dashboard for shop owners. It enables shopkeepers to manage their profile, add products to their inventory, and track incoming orders with exact customer coordinate mapping.

## Key Features

- **Role-Based Authentication**: Secure login and registration flows separating "customer" and "shop" roles.
- **Interactive Map Integration**: Powered by Leaflet and OpenStreetMap.
  - Customers can drop a pin on a map during signup to set their exact delivery location.
  - Shop owners can view the precise location of incoming orders on a popup map.
- **Real-Time Database Interaction**: Fast, local SQLite database for handling products, users, and orders.
- **Responsive Design**: Modern, responsive UI built with Tailwind CSS and styled with Lucide React icons.

## Setup Instructions

### Prerequisites
- Node.js (v16+ recommended)
- npm or yarn

### 1. Backend Setup
```bash
cd backend
npm install
npm start
```
The backend server runs on `http://localhost:5000` by default.

### 2. Shopper App (Customer Portal)
```bash
cd customer-app
npm install
npm run dev
```

### 3. Shop Owner Dashboard
```bash
cd frontend
npm install
npm run dev
```

## Technologies Used

- **Frontend**: React, React Router, Vite, React-Leaflet, Axios, Lucide React
- **Backend**: Node.js, Express, SQLite3, BcryptJS, JSON Web Tokens (JWT)
- **Mapping & Geocoding**: Leaflet, Nominatim OpenStreetMap API
