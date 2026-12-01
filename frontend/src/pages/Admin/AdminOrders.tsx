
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
  PENDING: "bg-slate-500/10 text-slate-400",
  AWAITING_PAYMENT: "bg-yellow-500/10 text-yellow-400",
  PAID: "bg-emerald-500/10 text-emerald-400",
  IN_PROGRESS: "bg-blue-500/10 text-blue-400",
  COMPLETED: "bg-emerald-500/10 text-emerald-400",
  CANCELLED: "bg-red-500/10 text-red-400",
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
      color: "text-white",
    },
    {
      label: "Aguardando pagamento",
      value: pendingOrders,
      color: "text-yellow-400",
    },
    {
      label: "Pagos",
      value: paidOrders,
      color: "text-emerald-400",
    },
    {
      label: "Em execução",
      value: inProgressOrders,
      color: "text-blue-400",
    },
    {
      label: "Concluídos",
      value: completedOrders,
      color: "text-emerald-400",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Header />

      <main className="mx-auto max-w-7xl px-4 py-10">

        {/* Voltar */}
        <button
          onClick={() => navigate("/admin")}
          className="mb-8 flex items-center gap-2 text-sm text-slate-400 transition hover:text-emerald-400"
        >
          <ArrowLeft size={18} />
          Voltar à administração
        </button>

        {/* Cabeçalho */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">

          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-blue-500/10 p-4 text-blue-400">
              <ShoppingBag size={30} />
            </div>

            <div>
              <h1 className="text-3xl font-bold">
                Gerenciamento de pedidos
              </h1>

              <p className="mt-2 text-sm text-slate-400">
                Acompanhe os pedidos e serviços dos clientes.
              </p>
            </div>
          </div>

          <button
            onClick={loadOrders}
            disabled={busy}
            className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-sm transition hover:bg-slate-800 disabled:opacity-50"
          >
            <RefreshCw
              size={18}
              className={loading ? "animate-spin" : ""}
            />
            Atualizar
          </button>
        </div>

        {/* Mensagens */}
        {success && (
          <div
            role="status"
            className="mb-6 flex items-center gap-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4 text-emerald-400"
          >
            <CheckCircle2 size={20} className="shrink-0" />
            {success}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mb-6 flex items-center gap-3 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-red-400"
          >
            <AlertCircle size={20} className="shrink-0" />
            {error}
          </div>
        )}

        {paymentError && (
          <div
            role="alert"
            className="mb-6 rounded-lg border border-yellow-500/30 bg-yellow-500/10 p-4 text-sm text-yellow-400"
          >
            {paymentError}
          </div>
        )}

        {/* Indicadores */}
        <section className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-5">

          {indicators.map((indicator) => (
            <div
              key={indicator.label}
              className="rounded-xl border border-slate-800 bg-slate-900 p-5"
            >
              <p className="text-sm text-slate-400">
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

        {/* Pesquisa e filtros */}
        <section className="mb-6 flex flex-wrap items-center gap-3">

          <div className="relative min-w-0 flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
            />

            <input
              type="search"
              aria-label="Pesquisar pedidos"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Pesquisar pedido, cliente ou serviço..."
              className="w-full rounded-lg border border-slate-700 bg-slate-900 py-3 pl-10 pr-4 outline-none focus:border-emerald-500"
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
            className="rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 outline-none focus:border-emerald-500"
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
            className="rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 outline-none focus:border-emerald-500"
          >
            <option value="ALL">Todos os tipos</option>
            <option value="CATALOG">Catálogo</option>
            <option value="CUSTOM_PROJECT">
              Projeto personalizado
            </option>
          </select>
        </section>

        {/* Listagem */}
        {loading ? (
          <div className="flex items-center justify-center gap-3 py-16 text-slate-400">
            <RefreshCw
              size={24}
              className="animate-spin"
            />
            Carregando pedidos...
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-700 py-16 text-center">

            <ShoppingBag
              size={40}
              className="mx-auto mb-4 text-slate-600"
            />

            <h3 className="font-semibold">
              Nenhum pedido encontrado
            </h3>

            <p className="mt-2 text-sm text-slate-400">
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
                  className="rounded-xl border border-slate-800 bg-slate-900 p-6"
                >

                  {/* Identificação */}
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">

                    <span
                      title={order.id}
                      className="text-xs text-slate-500"
                    >
                      Pedido #{order.id.slice(0, 8)}
                    </span>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${statusColors[order.status]}`}
                    >
                      {statusLabels[order.status]}
                    </span>
                  </div>

                  <h2 className="mb-2 wrap-break-word text-xl font-bold">
                    {getOrderTitle(order)}
                  </h2>

                  <span
                    className={`text-xs font-medium ${
                      order.type === "CATALOG"
                        ? "text-emerald-400"
                        : "text-violet-400"
                    }`}
                  >
                    {order.type === "CATALOG"
                      ? "Catálogo"
                      : "Projeto personalizado"}
                  </span>

                  <p className="mt-3 text-xs text-slate-500">
                    Criado em {formatDate(order.createdAt)}
                  </p>

                  {/* Cliente */}
                  <div className="my-5 flex items-center gap-3 border-y border-slate-800 py-4">

                    <div className="rounded-lg bg-slate-800 p-3 text-slate-400">
                      <User size={20} />
                    </div>

                    <div className="min-w-0">
                      <p className="text-xs text-slate-500">
                        Cliente
                      </p>

                      <p className="wrap-break-word font-medium">
                        {order.customer?.name ||
                          `Cliente #${order.customerId.slice(0, 8)}`}
                      </p>

                      {order.customer?.email && (
                        <p className="break-all text-sm text-slate-400">
                          {order.customer.email}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Valores e pagamento */}
                  <div className="mb-5 grid grid-cols-2 gap-4">

                    <div>
                      <p className="text-xs text-slate-400">
                        Valor total
                      </p>

                      <p className="mt-1 text-2xl font-bold text-emerald-400">
                        {formatCurrency(order.totalCents)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-400">
                        Último pagamento
                      </p>

                      <p
                        className={`mt-2 text-sm font-medium ${
                          payment?.status === "APPROVED"
                            ? "text-emerald-400"
                            : payment?.status === "PENDING"
                              ? "text-yellow-400"
                              : "text-slate-400"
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

                  {/* Detalhes */}
                  <button
                    onClick={() => toggleDetails(order.id)}
                    aria-expanded={expanded}
                    className="mb-4 flex w-full items-center justify-between rounded-lg bg-slate-800 px-4 py-3 text-sm font-medium transition hover:bg-slate-700"
                  >
                    {expanded
                      ? "Ocultar detalhes"
                      : "Ver detalhes"}

                    {expanded
                      ? <ChevronUp size={18} />
                      : <ChevronDown size={18} />}
                  </button>

                  {expanded && (
                    <div className="mb-5 space-y-4 rounded-lg border border-slate-800 bg-slate-950 p-4">

                      <div>
                        <p className="text-xs text-slate-500">
                          ID completo do pedido
                        </p>

                        <p className="mt-1 break-all font-mono text-xs">
                          {order.id}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-slate-500">
                          ID do cliente
                        </p>

                        <p className="mt-1 break-all font-mono text-xs">
                          {order.customerId}
                        </p>
                      </div>

                      {order.projectRequest && (
                        <div>
                          <h3 className="mb-2 text-sm font-semibold">
                            Descrição do projeto
                          </h3>

                          <p className="whitespace-pre-wrap wrap-break-word text-sm text-slate-400">
                            {order.projectRequest.description}
                          </p>
                        </div>
                      )}

                      {order.items.length > 0 && (
                        <div>
                          <h3 className="mb-3 text-sm font-semibold">
                            Serviços do pedido
                          </h3>

                          <div className="space-y-3">

                            {order.items.map((item) => (
                              <div
                                key={item.id}
                                className="rounded-lg bg-slate-900 p-3"
                              >
                                <p className="text-sm font-medium">
                                  {item.serviceName}
                                </p>

                                <p className="mt-1 text-xs text-slate-400">
                                  Quantidade: {item.quantity}
                                </p>

                                <p className="mt-1 text-xs text-slate-400">
                                  Valor unitário:{" "}
                                  {formatCurrency(
                                    item.unitPriceCents
                                  )}
                                </p>

                                <p className="mt-2 text-sm font-semibold text-emerald-400">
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

                      {payment && (
                        <div className="border-t border-slate-800 pt-4">

                          <h3 className="mb-3 text-sm font-semibold">
                            Informações do pagamento
                          </h3>

                          <p className="text-xs text-slate-500">
                            ID do pagamento
                          </p>

                          <p className="mb-3 mt-1 break-all font-mono text-xs">
                            {payment.id}
                          </p>

                          <p className="text-sm text-slate-400">
                            Método: {payment.paymentMethod}
                          </p>

                          <p className="mt-1 text-sm text-slate-400">
                            Valor:{" "}
                            {formatCurrency(
                              payment.amountCents
                            )}
                          </p>

                          <p className="mt-1 text-sm text-slate-400">
                            Data:{" "}
                            {formatDate(payment.createdAt)}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Ações administrativas */}
                  <div className="border-t border-slate-800 pt-4">

                    {order.status === "PENDING" ||
                    order.status === "AWAITING_PAYMENT" ? (
                      <div className="flex items-center gap-2 rounded-lg bg-yellow-500/10 p-3 text-sm text-yellow-400">
                        <Clock size={18} className="shrink-0" />
                        Aguardando confirmação do pagamento.
                      </div>
                    ) : null}

                    {order.status === "PAID" && (
                      <button
                        onClick={() =>
                          handleChangeStatus(
                            order,
                            "IN_PROGRESS"
                          )
                        }
                        disabled={busy}
                        className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-400 disabled:opacity-50"
                      >
                        <Play size={18} />

                        {processingId === order.id
                          ? "Processando..."
                          : "Iniciar execução"}
                      </button>
                    )}

                    {order.status === "IN_PROGRESS" && (
                      <button
                        onClick={() =>
                          handleChangeStatus(
                            order,
                            "COMPLETED"
                          )
                        }
                        disabled={busy}
                        className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-500 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-50"
                      >
                        <CheckCircle2 size={18} />

                        {processingId === order.id
                          ? "Processando..."
                          : "Concluir serviço"}
                      </button>
                    )}

                    {order.status === "COMPLETED" && (
                      <div className="flex items-center gap-2 rounded-lg bg-emerald-500/10 p-3 text-sm text-emerald-400">
                        <CheckCircle2 size={18} />
                        Serviço concluído.
                      </div>
                    )}

                    {order.status === "CANCELLED" && (
                      <div className="flex items-center gap-2 rounded-lg bg-red-500/10 p-3 text-sm text-red-400">
                        <AlertCircle size={18} />
                        Pedido cancelado.
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </section>
        )}

        {!loading && (
          <p className="mt-6 text-sm text-slate-500">
            Exibindo {filteredOrders.length} de{" "}
            {totalOrders} pedidos.
          </p>
        )}
      </main>
    </div>
  );
}
