import api from "./api";

export interface HistoryOrderItem {
    id: string;
    serviceId: string;
    serviceName: string;
    quantity: number;
    unitPriceCents: number;
}

export interface HistoryProjectRequest {
    id: string;
    title: string;
    description: string;
}

export interface HistoryOrder {
    id: string;
    type: "CATALOG" | "CUSTOM_PROJECT";
    status: string;
    totalCents: number;
    createdAt: string;
    items: HistoryOrderItem[];
    projectRequest: HistoryProjectRequest | null;
}

export interface HistoryPayment {
    id: string;
    orderId: string;
    status: string;
    paymentMethod: string;
    amountCents: number;
    createdAt: string;
}

export async function getOrderHistory(): Promise<HistoryOrder[]> {
    const response = await api.get("/orders");

    return response.data.orders;
}

export async function getPaymentHistory(): Promise<HistoryPayment[]> {
    const response = await api.get("/payments");

    return response.data.payments;
}