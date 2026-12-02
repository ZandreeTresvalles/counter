# ShopFrontend&SpringbootBackend

A complete stack e-commerce frontend built with **React**, **TypeScript**, **Vite**, and **React Query** with it's backend built using **Spring-Boot-Web** and **Spring-Webflux**.  
This app features product search, paginated product listing, a real-time cart with dropdown, and a checkout .

> **Deployed demo:** runs frontend-only against [dummyjson.com](https://dummyjson.com) with a local (localStorage) cart; `cartservice/` documents the original full-stack design and is not needed.

---

## 🛍️ Features

- **Product Listing:** Browse and search products with pagination.
- **Cart:** Add products to your cart, update quantities, and remove items. Cart count updates in real time.
- **Cart Dropdown:** Hover over the cart icon to preview your cart and quickly access the cart page.
- **Checkout:** Fill out a checkout form and see a summary of your order. Delivery date is randomized for demo.
- **API Integration:** All data is fetched from a backend API locally.
- **Modern UI:** Design and styling using custom CSS.

---

## 🚀 Getting Started

### 1. **Install Requirements**

- **Java 17+** (for backend)
- **Node.js 18+** and **npm** (for frontend)
- **Maven Wrapper (`mvnw`)** is included, so you don't need to install Maven globally

You can check if you have them installed:

```sh
java -version
node -v
npm -v
```

If you don't have Java, download from [Adoptium](https://adoptium.net/) or [Oracle](https://www.oracle.com/java/technologies/downloads/).  
Node and npm can be downloaded from [nodejs.org](https://nodejs.org/).

---

### 2. **Clone the repository**

```sh
git clone https://github.com/your-username/shopfrontend.git
cd shopfrontend
```

---

### 3. **Install frontend dependencies**

```sh
npm install
```

---

### 4. **Run the Backend API**

Open a new terminal and go to the backend folder (`cartservice`):

```sh
cd cartservice
./mvnw spring-boot:run
```

or on Windows:

```sh
cd cartservice
mvnw spring-boot:run
```

The backend will start at `http://localhost:8080` by default.

---

### 5. **Configure the API (optional)**

- By default, the app expects a backend API running at `http://localhost:8080`.
- If your API runs elsewhere, update the `baseURL` in `src/services/api.ts`.

---

### 6. **Start the frontend development server**

In the main project folder:

```sh
npm run dev
```

- Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## Setup Notes

- **Backend Required:**  
  This frontend expects a compatible backend API (see `/services/api.ts` for endpoints).  
  Make sure your backend is running before using the app.

- **Environment Variables:**  
  If you want to use a different API URL, you can edit `src/services/api.ts` or set up a `.env` file and use [Vite environment variables](https://vitejs.dev/guide/env-and-mode.html).

---
