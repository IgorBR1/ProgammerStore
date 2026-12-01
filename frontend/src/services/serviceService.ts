
import api from "./api";

export interface Service {
  id: string;
  name: string;
  description: string;
  priceCents: number;
  isActive: boolean;
}

export interface CreateServiceData {
  name: string;
  description: string;
  priceCents: number;
}

export interface UpdateServiceData {
  name?: string;
  description?: string;
  priceCents?: number;
  isActive?: boolean;
}

interface ServicesResponse {
  services: Service[];
}

interface ServiceResponse {
  message: string;
  service: Service;
}

// Listagem pública do catálogo.
export async function getServices(): Promise<Service[]> {
  const response = await api.get<ServicesResponse>("/services");

  return response.data.services;
}

// Listagem administrativa.
export async function getAdminServices(): Promise<Service[]> {
  const response = await api.get<ServicesResponse>(
    "/services/admin"
  );

  return response.data.services;
}

// Cadastro de serviço.
export async function createService(
  data: CreateServiceData
): Promise<Service> {
  const response = await api.post<ServiceResponse>(
    "/services",
    data
  );

  return response.data.service;
}

// Atualização de serviço.
export async function updateService(
  id: string,
  data: UpdateServiceData
): Promise<Service> {
  const response = await api.put<ServiceResponse>(
    `/services/${id}`,
    data
  );

  return response.data.service;
}

// Desativação de serviço.
export async function deactivateService(
  id: string
): Promise<void> {
  await api.delete(`/services/${id}`);
}

// Reativação de serviço.
export async function reactivateService(
  id: string
): Promise<Service> {
  return updateService(id, {
    isActive: true,
  });
}
