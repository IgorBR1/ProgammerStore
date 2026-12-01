
import api from "./api";

export type ProjectRequestStatus =
  | "SUBMITTED"
  | "IN_REVIEW"
  | "QUOTED"
  | "ACCEPTED"
  | "REJECTED"
  | "CONVERTED";

export interface ProjectRequest {
  id: string;
  customerId: string;
  title: string;
  description: string;
  requirements: string | null;
  budgetCents: number | null;
  quotedPriceCents: number | null;
  status: ProjectRequestStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProjectRequestData {
  title: string;
  description: string;
  requirements?: string;
  budgetCents?: number;
}

// Criar solicitação de projeto
export async function createProjectRequest(
  data: CreateProjectRequestData
): Promise<ProjectRequest> {
  const response = await api.post("/project-requests", data);

  return response.data.projectRequest;
}

// Listar solicitações
export async function getProjectRequests(): Promise<ProjectRequest[]> {
  const response = await api.get("/project-requests");

  return response.data.requests;
}

// Consultar solicitação por ID
export async function getProjectRequestById(
  id: string
): Promise<ProjectRequest> {
  const response = await api.get(`/project-requests/${id}`);

  return response.data.projectRequest;
}

// Aceitar ou rejeitar orçamento
export async function respondToProjectRequest(
  id: string,
  status: "ACCEPTED" | "REJECTED"
): Promise<ProjectRequest> {
  const response = await api.patch(
    `/project-requests/${id}/respond`,
    { status }
  );

  return response.data.projectRequest;
}

// Dados para análise administrativa
export interface ReviewProjectRequestData {
  status: "IN_REVIEW" | "QUOTED";
  quotedPriceCents?: number;
}

// Pedido gerado pela conversão
export interface ConvertedProjectOrder {
  id: string;
  customerId: string;
  projectRequestId: string;
  type: string;
  status: string;
  totalCents: number;
  createdAt: string;
}

// Analisar solicitação e enviar orçamento (ADMIN)
export async function reviewProjectRequest(
  id: string,
  data: ReviewProjectRequestData
): Promise<ProjectRequest> {
  const response = await api.patch(
    `/project-requests/${id}/review`,
    data
  );

  return response.data.projectRequest;
}

// Converter solicitação em pedido (ADMIN)
export async function convertProjectRequest(
  id: string
): Promise<ConvertedProjectOrder> {
  const response = await api.post(
    `/project-requests/${id}/convert`
  );

  return response.data.order;
}
