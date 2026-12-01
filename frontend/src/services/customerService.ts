
import api from "./api";

export interface RegisterData {
  name: string;
  email: string;
  password: string;
}

export interface RegisterResponse {
  message: string;
  customer: {
    id: string;
    name: string;
    email: string;
    role: string;
    createdAt: string;
  };
}

export async function registerCustomer(
  data: RegisterData
): Promise<RegisterResponse> {
  const response = await api.post("/customers/register", data);

  return response.data;
}
