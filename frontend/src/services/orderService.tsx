
import api from "./api";

export type OrderStatus =
  | "PENDING"
  | "AWAITING_PAYMENT"
  | "PAID"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED";

export type OrderType =
  | "CATALOG"
  | "CUSTOM_PROJECT";

export type AdminOrderStatus =
  | "AWAITING_PAYMENT"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED";

export interface CreateOrderItem {
  serviceId: string;
  quantity: number;
}

export interface OrderItem {
  id: string;
  serviceId: string;
  serviceName: string;
  quantity: number;
  unitPriceCents: number;
}

export interface OrderCustomer {
  id: string;
  name: string;
  email: string;
}

export interface OrderProjectRequest {
  id: string;
  title: string;
  description: string;
}

export interface Order {
  id: string;
  type: OrderType;
  status: OrderStatus;
  totalCents: number;
  customerId: string;
  createdAt: string;
  updatedAt?: string;
  items: OrderItem[];
  customer?: OrderCustomer | null;
  projectRequest?: OrderProjectRequest | null;
}

interface CreateOrderResponse {
  message: string;
  order: Order;
}

interface GetOrderResponse {
  message: string;
  order: Order;
}

interface ListOrdersResponse {
  message: string;
  orders: Order[];
}

// Criar pedido.
export async function createOrder(
  items: CreateOrderItem[]
): Promise<Order> {
  const response = await api.post<CreateOrderResponse>(
    "/orders",
    { items }
  );

  return response.data.order;
}

// Consultar pedido por ID.
export async function getOrderById(
  orderId: string
): Promise<Order> {
  const response = await api.get<GetOrderResponse>(
    `/orders/${orderId}`
  );

  return response.data.order;
}

// Listar pedidos conforme as permissões do usuário.
export async function getOrders(): Promise<Order[]> {
  const response = await api.get<ListOrdersResponse>(
    "/orders"
  );

  return response.data.orders;
}

// Atualizar status administrativo.
export async function updateOrderStatus(
  orderId: string,
  status: AdminOrderStatus
): Promise<Order> {
  const response = await api.patch<GetOrderResponse>(
    `/orders/${orderId}/status`,
    { status }
  );

  return response.data.order;
}
