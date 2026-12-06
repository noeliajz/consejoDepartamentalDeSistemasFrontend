import axios from "axios";

export const API_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:5000/api";

const api = axios.create({
  baseURL: API_URL,
  timeout: 20000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401) {
      const path = window.location.pathname;
      if (path !== "/" && path !== "/Login" && path !== "/Registro" && path !== "/OlvidarContrasenia") {
        localStorage.removeItem("token");
        localStorage.removeItem("usuario");
      }
    }
    return Promise.reject(error);
  }
);

export const descargarArchivo = async (endpoint, filename) => {
  const response = await api.get(endpoint, { responseType: "blob" });
  const blobUrl = window.URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement("a");
  link.href = blobUrl;
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(blobUrl);
};

export const getErrorMessage = (error, fallback = "Ocurrió un error al procesar la solicitud.") => {
  return (
    error?.response?.data?.error ||
    error?.response?.data?.mensaje ||
    error?.message ||
    fallback
  );
};

export default api;
