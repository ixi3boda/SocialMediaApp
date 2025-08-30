import axios from "axios";

export const defaultProfilePic =
  "https://upload.wikimedia.org/wikipedia/commons/8/89/Portrait_Placeholder.png";

export const API_HOST = "http://localhost:8080/api";

export const API_ORIGIN = (() => {
  try {
    return new URL(API_HOST).origin;
  } catch {
    return "http://localhost:8080";
  }
})();

export function toPublicUrl(path) {
  if (!path) return defaultProfilePic;
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  return `${API_ORIGIN}${cleanPath}`;
}

const api = axios.create({
  baseURL: API_HOST,
});

export const setAuthToken = (token) => {
  if (token) api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  else delete api.defaults.headers.common["Authorization"];
};

export default api;
