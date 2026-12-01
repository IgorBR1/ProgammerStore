import api from "./api";
import type { Order } from "./orderService";

export type PaymentStatus = "PENDING" | "APPROVED" | "DECLINED" | "FAILED" | "CANCELLED" | "EXPIRED";
export type PaymentSimulationAction = "approve" | "decline" | "cancel" | "expire";

export interface Payment {
  id: string;
  provider: string;
  externalId: string | null;
  status: PaymentStatus;
  amountCents: number;
  paymentMethod: string;
  gatewayStatus: string | null;
  pixCode: string | null;
  simulated: boolean;
  orderId: string;
  createdAt?: string;
  updatedAt?: string;
  order?: Order;
}

interface PaymentResponse {
  message: string;
  payment: Payment;
}

export interface GetPaymentsResponse {
  message: string;
  simulationsEnabled?: boolean;
  payments: Payment[];
}

export async function createPayment(orderId: string): Promise<Payment> {
  const response = await api.post<PaymentResponse>("/payments", { orderId, paymentMethod: "PIX" });
  return response.data.payment;
}

export async function getPaymentByOrderId(orderId: string): Promise<Payment | null> {
  const response = await api.get<GetPaymentsResponse>("/payments");
  return response.data.payments.find(item => item.orderId === orderId) ?? null;
}

export async function syncPaymentStatus(paymentId: string): Promise<Payment> {
  const response = await api.get<PaymentResponse>(`/payments/${paymentId}/sync`);
  return response.data.payment;
}

export async function getPayments(): Promise<Payment[]> {
  const response = await api.get<GetPaymentsResponse>("/payments");
  return response.data.payments;
}

export async function getAdminPayments(): Promise<{ payments: Payment[]; simulationsEnabled: boolean }> {
  const response = await api.get<GetPaymentsResponse>("/payments");
  return { payments: response.data.payments, simulationsEnabled: response.data.simulationsEnabled === true };
}

export async function simulatePayment(paymentId: string, action: PaymentSimulationAction): Promise<Payment> {
  const response = await api.post<PaymentResponse>(`/payments/${paymentId}/simulate`, { action });
  return response.data.payment;
}
