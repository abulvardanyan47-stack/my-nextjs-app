import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8000/api",
  withCredentials: true,
  withXSRFToken: true,
  headers: {
    "Accept": "application/json",
    "Content-Type": "application/json",
    "X-Requested-With": "XMLHttpRequest",
  },
});

export const getCsrfCookie = async () => {
  return await axios.get("http://localhost:8000/sanctum/csrf-cookie", {
    withCredentials: true,
  });
};

export const login = async (email, password) => {
  await getCsrfCookie();
  return api.post("/login", { email, password });
};

export const getUser = async () => {
  return api.get("/user");
};

export const register = async (name, email, password, password_confirmation) => {
  await getCsrfCookie();
  return api.post("/register", { name, email, password, password_confirmation });
};


export const logout = async () => {
  try {
    await api.post("/logout");
  } catch (error) {
    console.error("Backend logout error:", error.response?.data || error.message);
  } finally {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    document.cookie = "token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";

    if (api.defaults.headers.common["Authorization"]) {
      delete api.defaults.headers.common["Authorization"];
    }
  }
};

export default api;
