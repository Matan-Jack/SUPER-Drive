// services/userService.js
export async function getUserById(userId) {
  const token = localStorage.getItem("token");

  const res = await fetch(`/api/users/${userId}`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  if (!res.ok) {
    if (res.status === 401) {
      window.location.href = '/login';
      throw new Error("Unauthorized");
    }
    throw new Error("Failed to fetch user");
  }

  return await res.json();
}

export async function getUserByUsername(username) {
  const token = localStorage.getItem("token");
  
  const res = await fetch(`/api/users/username/${username}`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
  if (!res.ok) {
    if (res.status === 401) {
      window.location.href = '/login';
      throw new Error("Unauthorized");
    }
    if (res.status === 404) {
      throw new Error("User not found");
    }
    throw new Error("Failed to fetch user");
  }

  return await res.json();
}
