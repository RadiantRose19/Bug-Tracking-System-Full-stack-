const BASE_URL = "http://localhost:3001";

const handleResponse = async (response) => {
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = body?.message || response.statusText || "Request failed";
    throw new Error(message);
  }
  return body;
};

export const registerUser = async (payload) => {
  const response = await fetch(`${BASE_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleResponse(response);
};

export const loginUser = async (payload) => {
  const response = await fetch(`${BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleResponse(response);
};

export const getUsers = async (token, page = 1, limit = 10) => {
  const response = await fetch(`${BASE_URL}/users?page=${page}&limit=${limit}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return handleResponse(response);
};

export const syncDataset = async (token) => {
  const response = await fetch(`${BASE_URL}/sync`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return handleResponse(response);
};

export const getDataset = async () => {
  const response = await fetch(`${BASE_URL}/dataset`);
  return handleResponse(response);
};
