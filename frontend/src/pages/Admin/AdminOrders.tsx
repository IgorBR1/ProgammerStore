
import { useEffect, useState } from "react";

import {
  ArrowLeft,
  ShoppingBag,
  Search,
  RefreshCw,
  User,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  AlertCircle,
  Clock,
  Play,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import { isAxiosError } from "axios";

import Header from "../../components/layout/Header";

import {
  getOrders,
  updateOrderStatus,
} from "../../services/orderService";

import type {
  Order,
  OrderStatus,
  AdminOrderStatus,
} from "../../services/orderService";

import {
  getPaymentHistory,
} from "../../services/historyService";

import type {
  HistoryPayment,
} from "../../services/historyService";

import "./AdminPage.css";

type StatusFilter = "ALL" | OrderStatus;

type TypeFilter =
  | "ALL"
  | "CATALOG"
  | "CUSTOM_PROJECT";

const statusLabels: Record<OrderStatus, string> = {
  PENDING: "Pendente",
  AWAITING_PAYMENT: "Aguardando pagamento",
  PAID: "Pago",
  IN_PROGRESS: "Em execução",
  COMPLETED: "Concluído",
  CANCELLED: "Cancelado",
};

const statusColors: Record<OrderStatus, string> = {
  PENDING: "admin-status-neutral",
  AWAITING_PAYMENT: "admin-status-warning",
  PAID: "admin-status-active",
  IN_PROGRESS: "admin-status-info",
  COMPLETED: "admin-status-active",
  CANCELLED: "admin-status-inactive",
};

const paymentLabels: Record<string, string> = {
  PENDING: "Aguardando pagamento",
  APPROVED: "Aprovado",
  DECLINED: "Recusado",
  FAILED: "Falhou",
  CANCELLED: "Cancelado",
  EXPIRED: "Expirado",
};

const actionLabels: Record<AdminOrderStatus, string> = {
  AWAITING_PAYMENT: "Aguardar pagamento",
  IN_PROGRESS: "Iniciar execução",
  COMPLETED: "Concluir serviço",
  CANCELLED: "Cancelar pedido",
};

function formatCurrency(cents: number) {
  return (cents / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function formatDate(date: string) {
  return new Date(date).toLocaleString("pt-BR");
}

function getOrderTitle(order: Order) {
  if (order.type === "CUSTOM_PROJECT") {
    return (
      order.projectRequest?.title ||
      "Projeto personalizado"
    );
  }

  if (order.items.length === 1) {
    return order.items[0].serviceName;
  }

  return `Pedido com ${order.items.length} serviços`;
}

function getErrorMessage(
  error: unknown,
  fallback: string
) {
  if (isAxiosError(error)) {
    return error.response?.data?.message || fallback;
  }

  return fallback;
}

export default function AdminOrders() {
  const navigate = useNavigate();

  const [orders, setOrders] = useState<Order[]>([]);

  const [payments, setPayments] =
    useState<HistoryPayment[]>([]);

  const [loading, setLoading] = useState(true);

  const [processingId, setProcessingId] =
    useState<string | null>(null);

  const [search, setSearch] = useState("");

  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("ALL");

  const [typeFilter, setTypeFilter] =
    useState<TypeFilter>("ALL");

  const [expandedOrders, setExpandedOrders] =
    useState<string[]>([]);

  const [error, setError] = useState("");
  const [paymentError, setPaymentError] = useState("");
  const [success, setSuccess] = useState("");

  const busy = loading || processingId !== null;

  // Carregar pedidos e pagamentos.
  async function loadOrders() {
    setLoading(true);
    setError("");
    setPaymentError("");

    try {
      const [ordersResult, paymentsResult] =
        await Promise.allSettled([
          getOrders(),
          getPaymentHistory(),
        ]);

      if (ordersResult.status === "fulfilled") {
        setOrders(ordersResult.value);
      } else {
        setError(
          getErrorMessage(
            ordersResult.reason,
            "Não foi possível carregar os pedidos."
          )
        );
      }

      if (paymentsResult.status === "fulfilled") {
        setPayments(paymentsResult.value);
      } else {
        setPayments([]);

        setPaymentError(
          "Não foi possível consultar os pagamentos."
        );
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadOrders();
  }, []);

  // Localizar o pagamento mais recente do pedido.
  function getLatestPayment(orderId: string) {
    return payments
      .filter((payment) => payment.orderId === orderId)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime()
      )[0];
  }

  // Expandir ou recolher detalhes.
  function toggleDetails(orderId: string) {
    setExpandedOrders((previous) =>
      previous.includes(orderId)
        ? previous.filter((id) => id !== orderId)
        : [...previous, orderId]
    );
  }

  // Atualizar status.
  async function handleChangeStatus(
    order: Order,
    newStatus: AdminOrderStatus
  ) {
    if (busy) return;

    const confirmed = window.confirm(
      `Deseja ${actionLabels[newStatus].toLowerCase()}?`
    );

    if (!confirmed) return;

    setProcessingId(order.id);
    setError("");
    setSuccess("");

    try {
      const updated = await updateOrderStatus(
        order.id,
        newStatus
      );

      setOrders((previous) =>
        previous.map((current) =>
          current.id === updated.id
            ? { ...current, ...updated }
            : current
        )
      );

      setSuccess(
        "Status do pedido atualizado com sucesso!"
      );
    } catch (error) {
      setError(
        getErrorMessage(
          error,
          "Não foi possível atualizar o pedido."
        )
      );
    } finally {
      setProcessingId(null);
    }
  }

  // Indicadores.
  const totalOrders = orders.length;

  const pendingOrders = orders.filter(
    (order) =>
      order.status === "PENDING" ||
      order.status === "AWAITING_PAYMENT"
  ).length;

  const paidOrders = orders.filter(
    (order) => order.status === "PAID"
  ).length;

  const inProgressOrders = orders.filter(
    (order) => order.status === "IN_PROGRESS"
  ).length;

  const completedOrders = orders.filter(
    (order) => order.status === "COMPLETED"
  ).length;

  // Pesquisa e filtros.
  const filteredOrders = orders.filter((order) => {
    const term = search.trim().toLowerCase();

    const searchableContent = [
      order.id,
      order.customerId,
      order.customer?.name || "",
      order.customer?.email || "",
      order.projectRequest?.title || "",
      ...order.items.map((item) => item.serviceName),
    ]
      .join(" ")
      .toLowerCase();

    const matchesSearch =
      searchableContent.includes(term);

    const matchesStatus =
      statusFilter === "ALL" ||
      order.status === statusFilter;

    const matchesType =
      typeFilter === "ALL" ||
      order.type === typeFilter;

    return (
      matchesSearch &&
      matchesStatus &&
      matchesType
    );
  });

  const indicators = [
  {
    label: "Total de pedidos",
    value: totalOrders,
    color: "admin-metric-value",
  },
  {
    label: "Aguardando pagamento",
    value: pendingOrders,
    color: "admin-metric-warning",
  },
  {
    label: "Pagos",
    value: paidOrders,
    color: "admin-metric-value",
  },
  {
    label: "Em execução",
    value: inProgressOrders,
    color: "admin-metric-info",
  },
  {
    label: "Concluídos",
    value: completedOrders,
    color: "admin-metric-value",
  },
];


return (
  <div className="admin-page min-h-screen">

    <Header />

    <main className="mx-auto max-w-7xl px-4 py-10">

      {/* VOLTAR À ADMINISTRAÇÃO */}

      <button
        onClick={() => navigate("/admin")}
        className="admin-link mb-8 flex items-center gap-2 text-sm"
      >
        <ArrowLeft size={18} />
        Voltar à administração
      </button>

      {/* CABEÇALHO */}

      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">

        <div className="flex items-center gap-4">

          <div className="admin-module-icon shrink-0 p-4">
            <ShoppingBag size={30} />
          </div>

          <div>

            <h1 className="admin-title text-2xl font-bold sm:text-3xl">
              Gerenciamento de pedidos
            </h1>

            <p className="admin-description mt-2 text-sm">
              Acompanhe os pedidos e serviços dos clientes.
            </p>

          </div>

        </div>

        <button
          onClick={loadOrders}
          disabled={busy}
          className="admin-button-secondary flex items-center gap-2 px-4 py-3 text-sm"
        >

          <RefreshCw
            size={18}
            className={loading ? "animate-spin" : ""}
          />

          {loading ? "Atualizando..." : "Atualizar"}

        </button>

      </div>

      {/* MENSAGENS DE SUCESSO */}

      {success && (

        <div
          role="status"
          className="admin-success mb-6 flex items-center gap-3 p-4"
        >

          <CheckCircle2
            size={20}
            className="shrink-0"
          />

          {success}

        </div>

      )}

      {/* MENSAGENS DE ERRO */}

      {error && (

        <div
          role="alert"
          className="admin-error mb-6 flex items-center gap-3 p-4"
        >

          <AlertCircle
            size={20}
            className="shrink-0"
          />

          {error}

        </div>

      )}

      {/* ERRO NA CONSULTA DOS PAGAMENTOS */}

      {paymentError && (

        <div
          role="alert"
          className="admin-warning mb-6 flex items-center gap-3 p-4 text-sm"
        >

          <AlertCircle
            size={20}
            className="shrink-0"
          />

          {paymentError}

        </div>

      )}

      {/* INDICADORES */}

      <section className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-5">

        {indicators.map((indicator) => (

          <div
            key={indicator.label}
            className="admin-card min-w-0 p-4 sm:p-5"
          >

            <p className="admin-metric-label">

              {indicator.label}

            </p>

            <p
              className={`mt-2 text-3xl font-bold ${indicator.color}`}
            >

              {loading ? "—" : indicator.value}

            </p>

          </div>

        ))}

      </section>

      {/* PESQUISA E FILTROS */}

      <section className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-center">

        <div className="relative min-w-0 flex-1">

          <Search
            size={18}
            className="admin-icon absolute left-3 top-1/2 -translate-y-1/2"
          />

          <input
            type="search"
            aria-label="Pesquisar pedidos"
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            placeholder="Pesquisar pedido, cliente ou serviço..."
            className="admin-input w-full py-3 pl-10 pr-4"
          />

        </div>

        <select
          aria-label="Filtrar por status"
          value={statusFilter}
          onChange={(event) =>
            setStatusFilter(
              event.target.value as StatusFilter
            )
          }
          className="admin-select px-4 py-3"
        >

          <option value="ALL">
            Todos os status
          </option>

          {Object.entries(statusLabels).map(
            ([value, label]) => (

              <option key={value} value={value}>
                {label}
              </option>

            )
          )}

        </select>

        <select
          aria-label="Filtrar por tipo"
          value={typeFilter}
          onChange={(event) =>
            setTypeFilter(
              event.target.value as TypeFilter
            )
          }
          className="admin-select px-4 py-3"
        >

          <option value="ALL">
            Todos os tipos
          </option>

          <option value="CATALOG">
            Catálogo
          </option>

          <option value="CUSTOM_PROJECT">
            Projeto personalizado
          </option>

        </select>

      </section>

      {/* LISTAGEM DE PEDIDOS */}

      {loading ? (

        <div className="admin-loading flex items-center justify-center gap-3 py-16">

          <RefreshCw
            size={24}
            className="animate-spin"
          />

          Carregando pedidos...

        </div>

      ) : filteredOrders.length === 0 ? (

        <div className="admin-empty px-4 py-16 text-center">

          <ShoppingBag
            size={40}
            className="admin-icon mx-auto mb-4"
          />

          <h3 className="admin-title font-semibold">
            Nenhum pedido encontrado
          </h3>

          <p className="admin-text mt-2 text-sm">
            Verifique os filtros selecionados.
          </p>

        </div>

      ) : (

        <section className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2">

          {filteredOrders.map((order) => {

            const payment = getLatestPayment(order.id);

            const expanded =
              expandedOrders.includes(order.id);

            return (

              <article
                key={order.id}
                className="admin-card min-w-0 p-5 sm:p-6"
              >

                {/* IDENTIFICAÇÃO DO PEDIDO */}

                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">

                  <span
                    title={order.id}
                    className="admin-id text-xs"
                  >

                    Pedido #{order.id.slice(0, 8)}

                  </span>

                  <span
                    className={`admin-status px-3 py-1 font-semibold ${
                      statusColors[order.status]
                    }`}
                  >

                    {statusLabels[order.status]}

                  </span>

                </div>

                <h2 className="admin-title mb-2 wrap-break-word text-xl font-bold">

                  {getOrderTitle(order)}

                </h2>

                {/* TIPO DO PEDIDO */}

                <span
                  className={`text-xs font-medium ${
                    order.type === "CATALOG"
                      ? "admin-order-catalog"
                      : "admin-order-custom"
                  }`}
                >

                  {order.type === "CATALOG"
                    ? "Catálogo"
                    : "Projeto personalizado"}

                </span>

                <p className="admin-text mt-3 text-xs">

                  Criado em {formatDate(order.createdAt)}

                </p>

                {/* CLIENTE */}

                <div className="admin-divider my-5 flex items-center gap-3 pt-4">

                  <div className="admin-module-icon shrink-0 p-3">

                    <User size={20} />

                  </div>

                  <div className="min-w-0">

                    <p className="admin-metric-label">
                      Cliente
                    </p>

                    <p className="wrap-break-word font-medium">

                      {order.customer?.name ||
                        `Cliente #${order.customerId.slice(0, 8)}`}

                    </p>

                    {order.customer?.email && (

                      <p className="admin-text break-all text-sm">

                        {order.customer.email}

                      </p>

                    )}

                  </div>

                </div>

                {/* VALORES E PAGAMENTO */}

                <div className="admin-divider mb-5 grid grid-cols-2 gap-4 pt-4">

                  <div className="min-w-0">

                    <p className="admin-metric-label">
                      Valor total
                    </p>

                    <p className="admin-price mt-1 wrap-break-word text-xl font-bold sm:text-2xl">

                      {formatCurrency(order.totalCents)}

                    </p>

                  </div>

                  <div className="min-w-0">

                    <p className="admin-metric-label">
                      Último pagamento
                    </p>

                    <p
                      className={`mt-2 text-sm font-medium ${
                        payment?.status === "APPROVED"
                          ? "admin-metric-value"
                          : payment?.status === "PENDING"
                            ? "admin-metric-warning"
                            : "admin-text"
                      }`}
                    >

                      {paymentError
                        ? "Consulta indisponível"
                        : payment
                          ? paymentLabels[payment.status] ||
                            payment.status
                          : "Não registrado"}

                    </p>

                  </div>

                </div>

                {/* EXPANDIR DETALHES */}

                <button
                  onClick={() => toggleDetails(order.id)}
                  aria-expanded={expanded}
                  className="admin-button-secondary mb-4 flex w-full items-center justify-between px-4 py-3 text-sm font-medium"
                >

                  {expanded
                    ? "Ocultar detalhes"
                    : "Ver detalhes"}

                  {expanded
                    ? <ChevronUp size={18} />
                    : <ChevronDown size={18} />}

                </button>

                {/* DETALHES DO PEDIDO */}

                {expanded && (

                  <div className="admin-inner-card mb-5 space-y-4 p-4">

                    <div>

                      <p className="admin-metric-label">
                        ID completo do pedido
                      </p>

                      <p className="admin-id mt-1 break-all text-xs">

                        {order.id}

                      </p>

                    </div>

                    <div>

                      <p className="admin-metric-label">
                        ID do cliente
                      </p>

                      <p className="admin-id mt-1 break-all text-xs">

                        {order.customerId}

                      </p>

                    </div>

                    {/* PROJETO PERSONALIZADO */}

                    {order.projectRequest && (

                      <div>

                        <h3 className="admin-title mb-2 text-sm font-semibold">
                          Descrição do projeto
                        </h3>

                        <p className="admin-text whitespace-pre-wrap wrap-break-word text-sm">

                          {order.projectRequest.description}

                        </p>

                      </div>

                    )}

                    {/* SERVIÇOS DO PEDIDO */}

                    {order.items.length > 0 && (

                      <div>

                        <h3 className="admin-title mb-3 text-sm font-semibold">
                          Serviços do pedido
                        </h3>

                        <div className="space-y-3">

                          {order.items.map((item) => (

                            <div
                              key={item.id}
                              className="admin-card p-3"
                            >

                              <p className="wrap-break-word text-sm font-medium">

                                {item.serviceName}

                              </p>

                              <p className="admin-text mt-1 text-xs">

                                Quantidade: {item.quantity}

                              </p>

                              <p className="admin-text mt-1 text-xs">

                                Valor unitário:{" "}

                                {formatCurrency(
                                  item.unitPriceCents
                                )}

                              </p>

                              <p className="admin-price mt-2 text-sm font-semibold">

                                Subtotal:{" "}

                                {formatCurrency(
                                  item.quantity *
                                  item.unitPriceCents
                                )}

                              </p>

                            </div>

                          ))}

                        </div>

                      </div>

                    )}

                    {/* INFORMAÇÕES DO PAGAMENTO */}

                    {payment && (

                      <div className="admin-divider pt-4">

                        <h3 className="admin-title mb-3 text-sm font-semibold">
                          Informações do pagamento
                        </h3>

                        <p className="admin-metric-label">
                          ID do pagamento
                        </p>

                        <p className="admin-id mb-3 mt-1 break-all text-xs">

                          {payment.id}

                        </p>

                        <p className="admin-text text-sm">

                          Método: {payment.paymentMethod}

                        </p>

                        <p className="admin-text mt-1 text-sm">

                          Valor:{" "}

                          {formatCurrency(
                            payment.amountCents
                          )}

                        </p>

                        <p className="admin-text mt-1 text-sm">

                          Data:{" "}

                          {formatDate(payment.createdAt)}

                        </p>

                      </div>

                    )}

                  </div>

                )}

                {/* AÇÕES ADMINISTRATIVAS */}

                <div className="admin-divider pt-4">

                  {/* AGUARDANDO PAGAMENTO */}

                  {(order.status === "PENDING" ||
                    order.status === "AWAITING_PAYMENT") && (

                    <div className="admin-warning flex items-center gap-2 p-3 text-sm">

                      <Clock
                        size={18}
                        className="shrink-0"
                      />

                      Aguardando confirmação do pagamento.

                    </div>

                  )}

                  {/* INICIAR EXECUÇÃO */}

                  {order.status === "PAID" && (

                    <button
                      onClick={() =>
                        handleChangeStatus(
                          order,
                          "IN_PROGRESS"
                        )
                      }
                      disabled={busy}
                      className="admin-button-info flex w-full items-center justify-center gap-2 px-4 py-3 text-sm font-semibold"
                    >

                      <Play size={18} />

                      {processingId === order.id
                        ? "Processando..."
                        : "Iniciar execução"}

                    </button>

                  )}

                  {/* CONCLUIR SERVIÇO */}

                  {order.status === "IN_PROGRESS" && (

                    <button
                      onClick={() =>
                        handleChangeStatus(
                          order,
                          "COMPLETED"
                        )
                      }
                      disabled={busy}
                      className="admin-button flex w-full items-center justify-center gap-2 px-4 py-3 text-sm font-semibold"
                    >

                      <CheckCircle2 size={18} />

                      {processingId === order.id
                        ? "Processando..."
                        : "Concluir serviço"}

                    </button>

                  )}

                  {/* SERVIÇO CONCLUÍDO */}

                  {order.status === "COMPLETED" && (

                    <div className="admin-success flex items-center gap-2 p-3 text-sm">

                      <CheckCircle2
                        size={18}
                        className="shrink-0"
                      />

                      Serviço concluído.

                    </div>

                  )}

                  {/* PEDIDO CANCELADO */}

                  {order.status === "CANCELLED" && (

                    <div className="admin-error flex items-center gap-2 p-3 text-sm">

                      <AlertCircle
                        size={18}
                        className="shrink-0"
                      />

                      Pedido cancelado.

                    </div>

                  )}

                </div>

              </article>

            );

          })}

        </section>

      )}

      {/* CONTADOR DE RESULTADOS */}

      {!loading && (

        <p className="admin-text mt-6 text-sm">

          Exibindo {filteredOrders.length} de{" "}
          {totalOrders} pedidos.

        </p>

      )}

    </main>

  </div>
);
}
