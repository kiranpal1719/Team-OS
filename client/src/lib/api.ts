import axios from "axios";

export const api = axios.create({
  // Dev me "/api" (Vite proxy), deploy me VITE_API_URL
  baseURL: import.meta.env.VITE_API_URL || "/api",
  withCredentials: true, // cookie (JWT) har request ke saath jayegi
});

// Server ke error response se user ko dikhane layak message nikalo
export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data;
    if (data?.errors) {
      const first = Object.values(data.errors).flat()[0];
      if (typeof first === "string") return first;
    }
    return data?.message ?? "Server se connect nahi ho paya";
  }
  return "Kuch galat ho gaya";
}