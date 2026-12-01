import api from "./api";

export interface LoginData {
  email: string;
  password: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  role: "USER" | "ADMIN";
}

interface LoginResponse {
  message: string;
  token: string;
  customer: Customer;
}

interface MeResponse {
  customer: Customer & {
    createdAt: string;
  };
}

export async function login(data: LoginData) {
  const response = await api.post<LoginResponse>(
    "/auth/login",
    data
  );

  return response.data;
}

export async function getAuthenticatedUser(token: string) {
  const response = await api.get<MeResponse>("/auth/me", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data.customer;
}