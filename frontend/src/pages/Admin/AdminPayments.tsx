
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

import "./AdminPage.css"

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
  PENDING: "admin-status-warning",
  APPROVED: "admin-status-active",
  DECLINED: "admin-status-inactive",
  FAILED: "admin-status-inactive",
  CANCELLED: "admin-status-orange",
  EXPIRED: "admin-status-neutral",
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
    color: "admin-button-secondary",
  },
  {
    action: "decline",
    label: "Recusar",
    icon: XCircle,
    color: "admin-button-danger",
  },
  {
    action: "cancel",
    label: "Cancelar",
    icon: Ban,
    color: "admin-button-orange",
  },
  {
    action: "expire",
    label: "Expirar",
    icon: Clock,
    color: "admin-button-neutral",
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
    color: "admin-metric-value",
  },
  {
    label: "Aprovados",
    value: approvedPayments.length,
    color: "admin-metric-value",
  },
  {
    label: "Pendentes",
    value: pendingPayments.length,
    color: "admin-metric-warning",
  },
  {
    label: "Simulados",
    value: simulatedPayments.length,
    color: "admin-financial-simulated",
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
            <CreditCard size={30} />
          </div>

          <div>

            <h1 className="admin-title text-2xl font-bold sm:text-3xl">
              Gerenciamento de pagamentos
            </h1>

            <p className="admin-description mt-2 text-sm">
              Acompanhe e gerencie as transações PIX.
            </p>

          </div>

        </div>

        <button
          onClick={loadPayments}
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

      {/* AMBIENTE DE SIMULAÇÃO */}

      {simulationsEnabled && (

        <div className="admin-warning mb-6 flex items-center gap-3 p-4">

          <FlaskConical
            size={24}
            className="shrink-0"
          />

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

      {/* INDICADORES */}

      <section className="mb-5 grid grid-cols-2 gap-4 lg:grid-cols-4">

        {indicators.map((indicator) => (

          <div
            key={indicator.label}
            className="admin-card min-w-0 p-4 sm:p-5"
          >

            <p className="admin-metric-label">
              {indicator.label}
            </p>

            <p className={`mt-2 text-3xl font-bold ${indicator.color}`}>

              {loading ? "—" : indicator.value}

            </p>

          </div>

        ))}

      </section>

      {/* VALORES APROVADOS */}

      <section className="mb-8 grid gap-4 md:grid-cols-2">

        <div className="admin-card p-5">

          <p className="admin-metric-label">
            Total aprovado — pagamentos reais
          </p>

          <p className="admin-financial-real mt-2 wrap-break-word text-2xl font-bold sm:text-3xl">

            {loading
              ? "—"
              : formatCurrency(realApprovedAmount)}

          </p>

          <p className="admin-text mt-2 text-xs">
            Considera somente pagamentos não simulados.
          </p>

        </div>

        <div className="admin-card p-5">

          <p className="admin-metric-label">
            Total aprovado — pagamentos simulados
          </p>

          <p className="admin-financial-simulated mt-2 wrap-break-word text-2xl font-bold sm:text-3xl">

            {loading
              ? "—"
              : formatCurrency(simulatedApprovedAmount)}

          </p>

          <p className="admin-text mt-2 text-xs">
            Valores fictícios de testes.
          </p>

        </div>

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
            aria-label="Pesquisar pagamentos"
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            placeholder="Pesquisar pagamento, pedido ou cliente..."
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
          className="admin-select px-4 py-3"
        >

          <option value="ALL">
            Todos os ambientes
          </option>

          <option value="REAL">
            Reais
          </option>

          <option value="SIMULATED">
            Simulados
          </option>

        </select>

      </section>

      {/* LISTAGEM DE PAGAMENTOS */}

      {loading ? (

        <div className="admin-loading flex items-center justify-center gap-3 py-16">

          <RefreshCw
            size={24}
            className="animate-spin"
          />

          Carregando pagamentos...

        </div>

      ) : filteredPayments.length === 0 ? (

        <div className="admin-empty px-4 py-16 text-center">

          <CreditCard
            size={40}
            className="admin-icon mx-auto mb-4"
          />

          <h3 className="admin-title font-semibold">
            Nenhum pagamento encontrado
          </h3>

          <p className="admin-text mt-2 text-sm">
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
                className="admin-card min-w-0 p-5 sm:p-6"
              >

                {/* IDENTIFICAÇÃO DO PAGAMENTO */}

                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">

                  <span
                    title={payment.id}
                    className="admin-id text-xs"
                  >
                    Pagamento #{payment.id.slice(0, 8)}
                  </span>

                  <span
                    className={`admin-status px-3 py-1 font-semibold ${
                      statusColors[payment.status]
                    }`}
                  >

                    {statusLabels[payment.status]}

                  </span>

                </div>

                <h2 className="admin-title text-xl font-bold">

                  Pagamento {payment.paymentMethod}

                </h2>

                <p className="admin-price mt-2 wrap-break-word text-3xl font-bold">

                  {formatCurrency(payment.amountCents)}

                </p>

                <p className="admin-text mt-2 text-xs">

                  Criado em {formatDate(payment.createdAt)}

                </p>

                {/* AMBIENTE DO PAGAMENTO */}

                <div className="my-4">

                  {payment.simulated ? (

                    <div className="admin-info flex items-center gap-2 p-3 text-sm">

                      <FlaskConical
                        size={18}
                        className="shrink-0"
                      />

                      Pagamento simulado

                    </div>

                  ) : (

                    <span className="admin-text text-xs">

                      {payment.externalId
                        ? "Pagamento não simulado"
                        : "Sem confirmação do gateway"}

                    </span>

                  )}

                </div>

                {/* CLIENTE E PEDIDO */}

                <div className="admin-divider mb-5 grid grid-cols-2 gap-4 pt-4">

                  <div className="min-w-0">

                    <p className="admin-metric-label">
                      Cliente
                    </p>

                    <p className="mt-1 wrap-break-word text-sm font-medium">

                      {payment.order?.customer?.name ||
                        "Não informado"}

                    </p>

                    <p className="admin-text mt-1 break-all text-xs">

                      {payment.order?.customer?.email}

                    </p>

                  </div>

                  <div className="min-w-0">

                    <p className="admin-metric-label">
                      Pedido
                    </p>

                    <p className="admin-id mt-1 text-sm font-medium">

                      #{payment.orderId.slice(0, 8)}

                    </p>

                    <p className="admin-text mt-1 text-xs">

                      {payment.order
                        ? orderStatusLabels[payment.order.status] ||
                          payment.order.status
                        : "Não informado"}

                    </p>

                  </div>

                </div>

                {/* INFORMAÇÕES DO GATEWAY */}

                <div className="admin-divider mb-5 space-y-2 pt-4 text-sm">

                  <p className="admin-text">

                    Gateway:{" "}

                    <span className="admin-title">

                      {payment.provider === "JUNTOS_SE_FAZ"
                        ? "Juntos e Faz"
                        : payment.provider}

                    </span>

                  </p>

                  <p className="admin-text">

                    Status externo:{" "}

                    <span className="admin-id">

                      {payment.gatewayStatus || "Não informado"}

                    </span>

                  </p>

                </div>

                {/* EXPANDIR DETALHES */}

                <button
                  onClick={() => toggleDetails(payment.id)}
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

                {/* DETALHES DO PAGAMENTO */}

                {expanded && (

                  <div className="admin-inner-card mb-5 space-y-4 p-4">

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

                        <p className="admin-metric-label">

                          {item.label}

                        </p>

                        <div className="mt-1 flex items-center gap-2">

                          <p className="admin-id min-w-0 flex-1 break-all text-xs">

                            {item.value || "Não informado"}

                          </p>

                          {item.value && (

                            <button
                              aria-label={`Copiar ${item.label}`}
                              onClick={() => copyText(item.value!)}
                              className="admin-copy shrink-0 p-2"
                            >

                              <Copy size={16} />

                            </button>

                          )}

                        </div>

                      </div>

                    ))}

                    {/* PROJETO PERSONALIZADO */}

                    {payment.order?.projectRequest && (

                      <div>

                        <p className="admin-metric-label">
                          Projeto personalizado
                        </p>

                        <p className="admin-title mt-1 wrap-break-word text-sm">

                          {payment.order.projectRequest.title}

                        </p>

                      </div>

                    )}

                    {/* SERVIÇOS ADQUIRIDOS */}

                    {(payment.order?.items?.length ?? 0) > 0 && (

                      <div>

                        <p className="admin-metric-label mb-2">
                          Serviços adquiridos
                        </p>

                        {payment.order?.items?.map((item) => (

                          <div
                            key={item.id}
                            className="admin-card mb-2 p-3"
                          >

                            <p className="wrap-break-word text-sm">

                              {item.serviceName}

                            </p>

                            <p className="admin-text mt-1 text-xs">

                              Quantidade: {item.quantity}

                            </p>

                          </div>

                        ))}

                      </div>

                    )}

                    <p className="admin-text text-xs">

                      Última atualização:{" "}
                      {formatDate(payment.updatedAt)}

                    </p>

                  </div>

                )}

                {/* SINCRONIZAR PAGAMENTO */}

                {canSync && (

                  <button
                    onClick={() => handleSync(payment)}
                    disabled={busy}
                    className="admin-button-info mb-4 flex w-full items-center justify-center gap-2 px-4 py-3 text-sm font-medium"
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

                {/* SIMULAÇÕES ADMINISTRATIVAS */}

                {canSimulate && (

                  <div className="admin-divider pt-4">

                    <p className="admin-metric-warning mb-3 flex items-center gap-2 text-sm font-medium">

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
                            className={`flex items-center justify-center gap-2 px-3 py-3 text-sm font-medium ${item.color}`}
                          >

                            <Icon
                              size={16}
                              className="shrink-0"
                            />

                            {item.label}

                          </button>

                        );

                      })}

                    </div>

                  </div>

                )}

                {/* PAGAMENTO SEM IDENTIFICADOR EXTERNO */}

                {payment.status === "PENDING" &&
                  !payment.externalId && (

                    <div className="admin-warning flex items-center gap-2 p-3 text-sm">

                      <AlertCircle
                        size={18}
                        className="shrink-0"
                      />

                      Pagamento sem identificador externo.

                    </div>

                  )}

                {/* PAGAMENTO FINALIZADO */}

                {payment.status !== "PENDING" && (

                  <div className="admin-finalized p-3 text-center text-sm">

                    Pagamento finalizado. Nenhuma ação disponível.

                  </div>

                )}

              </article>

            );

          })}

        </section>

      )}

      {/* CONTADOR DE RESULTADOS */}

      {!loading && (

        <p className="admin-text mt-6 text-sm">

          Exibindo {filteredPayments.length} de{" "}
          {payments.length} pagamentos.

        </p>

      )}

    </main>

  </div>
);
}
