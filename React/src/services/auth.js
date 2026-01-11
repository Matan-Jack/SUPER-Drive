// services/authService.js

export function getToken() {
  return localStorage.getItem("token");
}

export async function checkAuth() {
  const token = localStorage.getItem("token");
  if (!token) {
    throw new Error("Not authenticated");
  }

  const res = await fetch("/api/auth/check", {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  if (!res.ok) {
    if (res.status === 401) {
      window.location.href = '/login';
      throw new Error("Unauthorized");
    }
    throw new Error("Not authenticated");
  }
  return await res.json();
}
