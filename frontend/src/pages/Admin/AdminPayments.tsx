
import { useEffect, useState } from "react";

import {
  ArrowLeft,
  CreditCard,
  RefreshCw,
  Search,
  CheckCircle2,
  AlertCircle,
  FlaskConical,
  XCircle,
  Ban,
  Clock,
  ChevronDown,
  ChevronUp,
  Copy,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import { isAxiosError } from "axios";

import Header from "../../components/layout/Header";

import {
  getAdminPayments,
  syncPaymentStatus,
  simulatePayment,
} from "../../services/paymentService";

import type {
  Payment,
  PaymentStatus,
  PaymentSimulationAction,
} from "../../services/paymentService";

type StatusFilter = "ALL" | PaymentStatus;
type EnvironmentFilter = "ALL" | "REAL" | "SIMULATED";

const statusLabels: Record<PaymentStatus, string> = {
  PENDING: "Pendente",
  APPROVED: "Aprovado",
  DECLINED: "Recusado",
  FAILED: "Falhou",
  CANCELLED: "Cancelado",
  EXPIRED: "Expirado",
};

const statusColors: Record<PaymentStatus, string> = {
  PENDING: "bg-yellow-500/10 text-yellow-400",
  APPROVED: "bg-emerald-500/10 text-emerald-400",
  DECLINED: "bg-red-500/10 text-red-400",
  FAILED: "bg-red-500/10 text-red-400",
  CANCELLED: "bg-orange-500/10 text-orange-400",
  EXPIRED: "bg-slate-500/10 text-slate-400",
};

const orderStatusLabels: Record<string, string> = {
  PENDING: "Pendente",
  AWAITING_PAYMENT: "Aguardando pagamento",
  PAID: "Pago",
  IN_PROGRESS: "Em execução",
  COMPLETED: "Concluído",
  CANCELLED: "Cancelado",
};

const simulationActions = [
  {
    action: "approve",
    label: "Aprovar",
    icon: CheckCircle2,
    color: "border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10",
  },
  {
    action: "decline",
    label: "Recusar",
    icon: XCircle,
    color: "border-red-500/30 text-red-400 hover:bg-red-500/10",
  },
  {
    action: "cancel",
    label: "Cancelar",
    icon: Ban,
    color: "border-orange-500/30 text-orange-400 hover:bg-orange-500/10",
  },
  {
    action: "expire",
    label: "Expirar",
    icon: Clock,
    color: "border-slate-600 text-slate-400 hover:bg-slate-800",
  },
] as const;

function formatCurrency(cents: number) {
  return (cents / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function formatDate(date?: string) {
  return date
    ? new Date(date).toLocaleString("pt-BR")
    : "Não informado";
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

export default function AdminPayments() {
  const navigate = useNavigate();

  const [payments, setPayments] = useState<Payment[]>([]);

  const [simulationsEnabled, setSimulationsEnabled] =
    useState(false);

  const [loading, setLoading] = useState(true);

  const [processingId, setProcessingId] =
    useState<string | null>(null);

  const [search, setSearch] = useState("");

  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("ALL");

  const [environmentFilter, setEnvironmentFilter] =
    useState<EnvironmentFilter>("ALL");

  const [expandedPayments, setExpandedPayments] =
    useState<string[]>([]);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const busy = loading || processingId !== null;

  // Carregar pagamentos.
  async function loadPayments() {
    setLoading(true);
    setError("");
    setSimulationsEnabled(false);

    try {
      const result = await getAdminPayments();

      setPayments(result.payments);
      setSimulationsEnabled(result.simulationsEnabled);
    } catch (error) {
      setError(
        getErrorMessage(
          error,
          "Não foi possível carregar os pagamentos."
        )
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadPayments();
  }, []);

  // Expandir detalhes.
  function toggleDetails(paymentId: string) {
    setExpandedPayments((previous) =>
      previous.includes(paymentId)
        ? previous.filter((id) => id !== paymentId)
        : [...previous, paymentId]
    );
  }

  // Copiar identificadores.
  async function copyText(value: string) {
    setError("");
    setSuccess("");

    try {
      await navigator.clipboard.writeText(value);
      setSuccess("Informação copiada com sucesso!");
    } catch {
      setError("Não foi possível copiar a informação.");
    }
  }

  // Preservar os dados relacionados do pagamento.
  function updateLocalPayment(updated: Payment) {
    setPayments((previous) =>
      previous.map((current) =>
        current.id === updated.id
          ? {
              ...current,
              ...updated,
              order: updated.order
                ? {
                    ...current.order,
                    ...updated.order,
                  }
                : current.order,
            }
          : current
      )
    );
  }

  // Sincronizar pagamento.
  async function handleSync(payment: Payment) {
    if (
      busy ||
      payment.status !== "PENDING" ||
      !payment.externalId
    ) {
      return;
    }

    setProcessingId(payment.id);
    setError("");
    setSuccess("");

    try {
      const updated = await syncPaymentStatus(payment.id);

      updateLocalPayment(updated);

      setSuccess(
        "Pagamento sincronizado com sucesso!"
      );
    } catch (error) {
      setError(
        getErrorMessage(
          error,
          "Não foi possível sincronizar o pagamento."
        )
      );
    } finally {
      setProcessingId(null);
    }
  }

  // Executar simulação administrativa.
  async function handleSimulation(
    payment: Payment,
    action: PaymentSimulationAction
  ) {
    if (
      busy ||
      !simulationsEnabled ||
      !payment.simulated ||
      !payment.externalId ||
      payment.status !== "PENDING" ||
      payment.order?.status !== "AWAITING_PAYMENT"
    ) {
      return;
    }

    const actionLabel = simulationActions.find(
      (item) => item.action === action
    )?.label;

    const confirmed = window.confirm(
      `Deseja simular a ação "${actionLabel}" neste pagamento?\n\n` +
      `Valor: ${formatCurrency(payment.amountCents)}\n` +
      "Esta operação poderá alterar o status do pedido."
    );

    if (!confirmed) return;

    setProcessingId(payment.id);
    setError("");
    setSuccess("");

    try {
      const updated = await simulatePayment(
        payment.id,
        action
      );

      updateLocalPayment(updated);

      setSuccess(
        `Simulação realizada com sucesso. Status: ${
          statusLabels[updated.status]
        }.`
      );
    } catch (error) {
      setError(
        getErrorMessage(
          error,
          "Não foi possível simular o pagamento."
        )
      );
    } finally {
      setProcessingId(null);
    }
  }

  // Indicadores.
  const approvedPayments = payments.filter(
    (payment) => payment.status === "APPROVED"
  );

  const pendingPayments = payments.filter(
    (payment) => payment.status === "PENDING"
  );

  const simulatedPayments = payments.filter(
    (payment) => payment.simulated
  );

  const realApprovedAmount = approvedPayments
    .filter((payment) => !payment.simulated)
    .reduce(
      (total, payment) => total + payment.amountCents,
      0
    );

  const simulatedApprovedAmount = approvedPayments
    .filter((payment) => payment.simulated)
    .reduce(
      (total, payment) => total + payment.amountCents,
      0
    );

  const indicators = [
    {
      label: "Total de pagamentos",
      value: payments.length,
      color: "text-white",
    },
    {
      label: "Aprovados",
      value: approvedPayments.length,
      color: "text-emerald-400",
    },
    {
      label: "Pendentes",
      value: pendingPayments.length,
      color: "text-yellow-400",
    },
    {
      label: "Simulados",
      value: simulatedPayments.length,
      color: "text-violet-400",
    },
  ];

  // Pesquisa e filtros.
  const filteredPayments = payments.filter((payment) => {
    const term = search.trim().toLowerCase();

    const searchableContent = [
      payment.id,
      payment.externalId || "",
      payment.orderId,
      payment.provider,
      payment.order?.customer?.name || "",
      payment.order?.customer?.email || "",
      payment.order?.projectRequest?.title || "",
      ...(payment.order?.items || []).map(
        (item) => item.serviceName
      ),
    ]
      .join(" ")
      .toLowerCase();

    const matchesSearch =
      searchableContent.includes(term);

    const matchesStatus =
      statusFilter === "ALL" ||
      payment.status === statusFilter;

    const matchesEnvironment =
      environmentFilter === "ALL" ||
      (
        environmentFilter === "SIMULATED" &&
        payment.simulated
      ) ||
      (
        environmentFilter === "REAL" &&
        !payment.simulated &&
        Boolean(payment.externalId)
      );

    return (
      matchesSearch &&
      matchesStatus &&
      matchesEnvironment
    );
  });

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
            <div className="rounded-xl bg-yellow-500/10 p-4 text-yellow-400">
              <CreditCard size={30} />
            </div>

            <div>
              <h1 className="text-3xl font-bold">
                Gerenciamento de pagamentos
              </h1>

              <p className="mt-2 text-sm text-slate-400">
                Acompanhe e gerencie as transações PIX.
              </p>
            </div>
          </div>

          <button
            onClick={loadPayments}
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

        {/* Ambiente */}
        {simulationsEnabled && (
          <div className="mb-6 flex items-center gap-3 rounded-xl border border-yellow-500/30 bg-yellow-500/10 p-4 text-yellow-400">
            <FlaskConical size={24} className="shrink-0" />

            <div>
              <p className="font-semibold">
                Ambiente de simulação habilitado
              </p>

              <p className="mt-1 text-sm">
                Operações simuladas não movimentam dinheiro real.
              </p>
            </div>
          </div>
        )}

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

        {/* Indicadores */}
        <section className="mb-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {indicators.map((indicator) => (
            <div
              key={indicator.label}
              className="rounded-xl border border-slate-800 bg-slate-900 p-5"
            >
              <p className="text-sm text-slate-400">
                {indicator.label}
              </p>

              <p className={`mt-2 text-3xl font-bold ${indicator.color}`}>
                {loading ? "—" : indicator.value}
              </p>
            </div>
          ))}
        </section>

        {/* Valores aprovados */}
        <section className="mb-8 grid gap-4 md:grid-cols-2">

          <div className="rounded-xl border border-emerald-500/20 bg-slate-900 p-5">
            <p className="text-sm text-slate-400">
              Total aprovado — pagamentos reais
            </p>

            <p className="mt-2 text-3xl font-bold text-emerald-400">
              {loading
                ? "—"
                : formatCurrency(realApprovedAmount)}
            </p>
          </div>

          <div className="rounded-xl border border-violet-500/20 bg-slate-900 p-5">
            <p className="text-sm text-slate-400">
              Total aprovado — pagamentos simulados
            </p>

            <p className="mt-2 text-3xl font-bold text-violet-400">
              {loading
                ? "—"
                : formatCurrency(simulatedApprovedAmount)}
            </p>

            <p className="mt-2 text-xs text-slate-500">
              Valores fictícios de testes.
            </p>
          </div>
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
              aria-label="Pesquisar pagamentos"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Pesquisar pagamento, pedido ou cliente..."
              className="w-full rounded-lg border border-slate-700 bg-slate-900 py-3 pl-10 pr-4 outline-none focus:border-emerald-500"
            />
          </div>

          <select
            aria-label="Filtrar por status"
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value as StatusFilter)
            }
            className="rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 outline-none focus:border-emerald-500"
          >
            <option value="ALL">Todos os status</option>

            {Object.entries(statusLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>

          <select
            aria-label="Filtrar por ambiente"
            value={environmentFilter}
            onChange={(event) =>
              setEnvironmentFilter(
                event.target.value as EnvironmentFilter
              )
            }
            className="rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 outline-none focus:border-emerald-500"
          >
            <option value="ALL">Todos os ambientes</option>
            <option value="REAL">Reais</option>
            <option value="SIMULATED">Simulados</option>
          </select>
        </section>

        {/* Listagem */}
        {loading ? (
          <div className="flex items-center justify-center gap-3 py-16 text-slate-400">
            <RefreshCw size={24} className="animate-spin" />
            Carregando pagamentos...
          </div>
        ) : filteredPayments.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-700 py-16 text-center">
            <CreditCard
              size={40}
              className="mx-auto mb-4 text-slate-600"
            />

            <h3 className="font-semibold">
              Nenhum pagamento encontrado
            </h3>

            <p className="mt-2 text-sm text-slate-400">
              Verifique os filtros selecionados.
            </p>
          </div>
        ) : (
          <section className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2">

            {filteredPayments.map((payment) => {
              const expanded = expandedPayments.includes(
                payment.id
              );

              const canSync =
                payment.status === "PENDING" &&
                Boolean(payment.externalId);

              const canSimulate =
                simulationsEnabled &&
                payment.simulated &&
                canSync &&
                payment.order?.status === "AWAITING_PAYMENT";

              return (
                <article
                  key={payment.id}
                  className="rounded-xl border border-slate-800 bg-slate-900 p-6"
                >

                  {/* Identificação */}
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">

                    <span
                      title={payment.id}
                      className="text-xs text-slate-500"
                    >
                      Pagamento #{payment.id.slice(0, 8)}
                    </span>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${statusColors[payment.status]}`}
                    >
                      {statusLabels[payment.status]}
                    </span>
                  </div>

                  <h2 className="text-xl font-bold">
                    Pagamento {payment.paymentMethod}
                  </h2>

                  <p className="mt-2 text-3xl font-bold text-emerald-400">
                    {formatCurrency(payment.amountCents)}
                  </p>

                  <p className="mt-2 text-xs text-slate-500">
                    Criado em {formatDate(payment.createdAt)}
                  </p>

                  {/* Ambiente */}
                  <div className="my-4">
                    {payment.simulated ? (
                      <div className="flex items-center gap-2 rounded-lg bg-violet-500/10 p-3 text-sm text-violet-400">
                        <FlaskConical size={18} />
                        Pagamento simulado
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400">
                        {payment.externalId
                          ? "Pagamento não simulado"
                          : "Sem confirmação do gateway"}
                      </span>
                    )}
                  </div>

                  {/* Cliente e pedido */}
                  <div className="mb-5 grid grid-cols-2 gap-4 border-y border-slate-800 py-4">

                    <div className="min-w-0">
                      <p className="text-xs text-slate-500">
                        Cliente
                      </p>

                      <p className="mt-1 wrap-break-word text-sm font-medium">
                        {payment.order?.customer?.name ||
                          "Não informado"}
                      </p>

                      <p className="mt-1 break-all text-xs text-slate-400">
                        {payment.order?.customer?.email}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">
                        Pedido
                      </p>

                      <p className="mt-1 text-sm font-medium">
                        #{payment.orderId.slice(0, 8)}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        {payment.order
                          ? orderStatusLabels[payment.order.status] ||
                            payment.order.status
                          : "Não informado"}
                      </p>
                    </div>
                  </div>

                  {/* Gateway */}
                  <div className="mb-5 space-y-2 text-sm">

                    <p className="text-slate-400">
                      Gateway:{" "}
                      <span className="text-white">
                        {payment.provider === "JUNTOS_SE_FAZ"
                          ? "Juntos e Faz"
                          : payment.provider}
                      </span>
                    </p>

                    <p className="text-slate-400">
                      Status externo:{" "}
                      <span className="text-white">
                        {payment.gatewayStatus || "Não informado"}
                      </span>
                    </p>
                  </div>

                  {/* Detalhes */}
                  <button
                    onClick={() => toggleDetails(payment.id)}
                    aria-expanded={expanded}
                    className="mb-4 flex w-full items-center justify-between rounded-lg bg-slate-800 px-4 py-3 text-sm font-medium transition hover:bg-slate-700"
                  >
                    {expanded ? "Ocultar detalhes" : "Ver detalhes"}

                    {expanded
                      ? <ChevronUp size={18} />
                      : <ChevronDown size={18} />}
                  </button>

                  {expanded && (
                    <div className="mb-5 space-y-4 rounded-lg border border-slate-800 bg-slate-950 p-4">

                      {[
                        {
                          label: "ID interno do pagamento",
                          value: payment.id,
                        },
                        {
                          label: "ID externo do gateway",
                          value: payment.externalId,
                        },
                        {
                          label: "ID do pedido",
                          value: payment.orderId,
                        },
                      ].map((item) => (
                        <div key={item.label}>
                          <p className="text-xs text-slate-500">
                            {item.label}
                          </p>

                          <div className="mt-1 flex items-center gap-2">
                            <p className="flex-1 break-all font-mono text-xs">
                              {item.value || "Não informado"}
                            </p>

                            {item.value && (
                              <button
                                aria-label={`Copiar ${item.label}`}
                                onClick={() => copyText(item.value!)}
                                className="rounded-md p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
                              >
                                <Copy size={16} />
                              </button>
                            )}
                          </div>
                        </div>
                      ))}

                      {payment.order?.projectRequest && (
                        <div>
                          <p className="text-xs text-slate-500">
                            Projeto personalizado
                          </p>

                          <p className="mt-1 wrap-break-word text-sm">
                            {payment.order.projectRequest.title}
                          </p>
                        </div>
                      )}

                      {(payment.order?.items?.length ?? 0) > 0 && (
                        <div>
                          <p className="mb-2 text-xs text-slate-500">
                            Serviços adquiridos
                          </p>

                          {payment.order?.items?.map((item) => (
                            <div
                              key={item.id}
                              className="mb-2 rounded-lg bg-slate-900 p-3"
                            >
                              <p className="text-sm">
                                {item.serviceName}
                              </p>

                              <p className="mt-1 text-xs text-slate-400">
                                Quantidade: {item.quantity}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}

                      <p className="text-xs text-slate-500">
                        Última atualização:{" "}
                        {formatDate(payment.updatedAt)}
                      </p>
                    </div>
                  )}

                  {/* Sincronização */}
                  {canSync && (
                    <button
                      onClick={() => handleSync(payment)}
                      disabled={busy}
                      className="mb-4 flex w-full items-center justify-center gap-2 rounded-lg border border-blue-500/30 bg-blue-500/10 px-4 py-3 text-sm font-medium text-blue-400 transition hover:bg-blue-500/20 disabled:opacity-50"
                    >
                      <RefreshCw
                        size={18}
                        className={
                          processingId === payment.id
                            ? "animate-spin"
                            : ""
                        }
                      />

                      {processingId === payment.id
                        ? "Processando..."
                        : "Sincronizar pagamento"}
                    </button>
                  )}

                  {/* Simulações */}
                  {canSimulate && (
                    <div className="border-t border-slate-800 pt-4">

                      <p className="mb-3 flex items-center gap-2 text-sm font-medium text-yellow-400">
                        <FlaskConical size={16} />
                        Simular operação
                      </p>

                      <div className="grid grid-cols-2 gap-2">
                        {simulationActions.map((item) => {
                          const Icon = item.icon;

                          return (
                            <button
                              key={item.action}
                              onClick={() =>
                                handleSimulation(
                                  payment,
                                  item.action
                                )
                              }
                              disabled={busy}
                              className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-3 text-sm font-medium transition disabled:opacity-50 ${item.color}`}
                            >
                              <Icon size={16} />
                              {item.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {payment.status === "PENDING" &&
                    !payment.externalId && (
                      <div className="rounded-lg bg-yellow-500/10 p-3 text-sm text-yellow-400">
                        Pagamento sem identificador externo.
                      </div>
                    )}

                  {payment.status !== "PENDING" && (
                    <div className="rounded-lg bg-slate-800/60 p-3 text-center text-sm text-slate-400">
                      Pagamento finalizado. Nenhuma ação disponível.
                    </div>
                  )}
                </article>
              );
            })}
          </section>
        )}

        {!loading && (
          <p className="mt-6 text-sm text-slate-500">
            Exibindo {filteredPayments.length} de{" "}
            {payments.length} pagamentos.
          </p>
        )}
      </main>
    </div>
  );
}
