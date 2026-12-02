import axios from "axios";

// Frontend-only demo: products are fetched straight from DummyJSON (CORS-enabled).
// The cart lives in localStorage (see cartService.ts). The original Spring Boot
// proxy in cartservice/ is no longer needed to run the UI.
const api = axios.create({
  baseURL: "https://dummyjson.com",
  headers: {
    "Content-Type": "application/json",
  },
});

export default api;
