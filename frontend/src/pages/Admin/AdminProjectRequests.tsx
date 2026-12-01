
import { useEffect, useState } from "react";
import {
  ClipboardList,
  RefreshCw,
  Search,
  DollarSign,
  ArrowLeft,
CheckCircle2,
AlertCircle,
  PackageCheck,
} from "lucide-react";

import Header from "../../components/layout/Header";

import {
  getProjectRequests,
  reviewProjectRequest,
  convertProjectRequest,
  type ProjectRequest,
  type ProjectRequestStatus,
} from "../../services/ProjectRequestService";

import "./AdminPage.css";
import { useNavigate } from "react-router-dom";

const statusLabels: Record<ProjectRequestStatus, string> = {
  SUBMITTED: "Aguardando análise",
  IN_REVIEW: "Em análise",
  QUOTED: "Orçamento enviado",
  ACCEPTED: "Orçamento aceito",
  REJECTED: "Orçamento rejeitado",
  CONVERTED: "Convertido em pedido",
};

const statusColors: Record<ProjectRequestStatus, string> = {
  SUBMITTED: "admin-status-info",
  IN_REVIEW: "admin-status-warning",
  QUOTED: "admin-status-purple",
  ACCEPTED: "admin-status-active",
  REJECTED: "admin-status-inactive",
  CONVERTED: "admin-status-active",
};

function formatCurrency(value: number) {
  return (value / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export default function AdminProjectRequests() {
    const navigate = useNavigate();

  const [requests, setRequests] = useState<ProjectRequest[]>([]);
  const [quotes, setQuotes] = useState<Record<string, string>>({});

  const [filter, setFilter] = useState<
    ProjectRequestStatus | "ALL"
  >("ALL");

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadRequests() {
    setLoading(true);
    setError("");

    try {
      const result = await getProjectRequests();
      setRequests(result);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Não foi possível carregar as solicitações."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRequests();
  }, []);

  function updateRequest(updated: ProjectRequest) {
    setRequests((current) =>
      current.map((request) =>
        request.id === updated.id ? updated : request
      )
    );
  }

  async function handleStartReview(id: string) {
    setError("");
    setSuccess("");
    setProcessingId(id);

    try {
      const updated = await reviewProjectRequest(id, {
        status: "IN_REVIEW",
      });

      updateRequest(updated);
      setSuccess("Análise iniciada com sucesso!");
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Não foi possível iniciar a análise."
      );
    } finally {
      setProcessingId(null);
    }
  }

  async function handleSendQuote(id: string) {
    setError("");
    setSuccess("");

    const quotedPriceCents = Math.round(
      Number(quotes[id]) * 100
    );

    if (
      !Number.isSafeInteger(quotedPriceCents) ||
      quotedPriceCents <= 0 ||
      quotedPriceCents > 2147483647
    ) {
      setError("Informe um orçamento válido.");
      return;
    }

    const confirmed = window.confirm(
      `Deseja enviar o orçamento de ${formatCurrency(
        quotedPriceCents
      )} ao cliente?`
    );

    if (!confirmed) return;

    setProcessingId(id);

    try {
      const updated = await reviewProjectRequest(id, {
        status: "QUOTED",
        quotedPriceCents,
      });

      updateRequest(updated);
      setSuccess("Orçamento enviado com sucesso!");
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Não foi possível enviar o orçamento."
      );
    } finally {
      setProcessingId(null);
    }
  }

  async function handleConvert(id: string) {
    const confirmed = window.confirm(
      "Deseja converter esta solicitação em um pedido?"
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");
    setProcessingId(id);

    try {
      const order = await convertProjectRequest(id);

      setRequests((current) =>
        current.map((request) =>
          request.id === id
            ? { ...request, status: "CONVERTED" }
            : request
        )
      );

      setSuccess(
        `Pedido #${order.id.slice(0, 8)} criado com sucesso!`
      );
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Não foi possível converter a solicitação."
      );
    } finally {
      setProcessingId(null);
    }
  }

  const filteredRequests = requests.filter((request) => {
    const matchesStatus =
      filter === "ALL" || request.status === filter;

    const searchTerm = search.trim().toLowerCase();

    const matchesSearch =
      request.title.toLowerCase().includes(searchTerm) ||
      request.description.toLowerCase().includes(searchTerm) ||
      request.id.toLowerCase().includes(searchTerm) ||
      request.customerId.toLowerCase().includes(searchTerm);

    return matchesStatus && matchesSearch;
  });

const metrics = [
  {
    label: "Total de solicitações",
    value: requests.length,
    color: "admin-metric-value",
  },
  {
    label: "Aguardando análise",
    value: requests.filter(
      (request) => request.status === "SUBMITTED"
    ).length,
    color: "admin-metric-info",
  },
  {
    label: "Em análise",
    value: requests.filter(
      (request) => request.status === "IN_REVIEW"
    ).length,
    color: "admin-metric-warning",
  },
  {
    label: "Orçamentos aceitos",
    value: requests.filter(
      (request) => request.status === "ACCEPTED"
    ).length,
    color: "admin-metric-value",
  },
];

  const inputClass =
    "admin-input px-4 py-3";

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
            <ClipboardList size={30} />
          </div>

          <div>

            <h1 className="admin-title text-2xl font-bold sm:text-3xl">
              Solicitações de projetos
            </h1>

            <p className="admin-description mt-2 text-sm">
              Analise projetos, envie orçamentos e gerencie
              contratações.
            </p>

          </div>

        </div>

        <button
          onClick={loadRequests}
          disabled={loading || processingId !== null}
          className="admin-button-secondary flex items-center gap-2 px-4 py-3 text-sm"
        >

          <RefreshCw
            size={18}
            className={loading ? "animate-spin" : ""}
          />

          {loading ? "Atualizando..." : "Atualizar"}

        </button>

      </div>

      {/* INDICADORES */}

      <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">

        {metrics.map((metric) => (

          <div
            key={metric.label}
            className="admin-card p-5"
          >

            <p className="admin-metric-label">
              {metric.label}
            </p>

            <p className={`mt-2 text-3xl font-bold ${metric.color}`}>
              {loading ? "—" : metric.value}
            </p>

          </div>

        ))}

      </section>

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

      {/* PESQUISA E FILTROS */}

      <section className="mb-6 flex flex-col gap-4 sm:flex-row">

        <div className="relative min-w-0 flex-1">

          <Search
            size={18}
            className="admin-icon absolute left-3 top-1/2 -translate-y-1/2"
          />

          <input
            type="search"
            aria-label="Pesquisar solicitações"
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            placeholder="Pesquisar solicitações..."
            className="admin-input w-full py-3 pl-10 pr-4"
          />

        </div>

        <select
          aria-label="Filtrar por status"
          value={filter}
          onChange={(event) =>
            setFilter(
              event.target.value as ProjectRequestStatus | "ALL"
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

      </section>

      {/* LISTAGEM DE SOLICITAÇÕES */}

      {loading ? (

        <div className="admin-loading flex items-center justify-center gap-3 py-16">

          <RefreshCw
            size={24}
            className="animate-spin"
          />

          Carregando solicitações...

        </div>

      ) : filteredRequests.length === 0 ? (

        <div className="admin-empty px-4 py-16 text-center">

          <ClipboardList
            size={40}
            className="admin-icon mx-auto mb-4"
          />

          <h3 className="admin-title font-semibold">
            Nenhuma solicitação encontrada
          </h3>

          <p className="admin-text mt-2 text-sm">
            Verifique os filtros ou aguarde novas solicitações.
          </p>

        </div>

      ) : (

        <section className="space-y-5">

          {filteredRequests.map((request) => (

            <article
              key={request.id}
              className="admin-card min-w-0 p-5 sm:p-6"
            >

              {/* IDENTIFICAÇÃO DA SOLICITAÇÃO */}

              <div className="mb-5 flex flex-wrap items-start justify-between gap-4">

                <div className="min-w-0">

                  <h2 className="admin-title wrap-break-word text-xl font-bold">
                    {request.title}
                  </h2>

                  <p
                    title={request.id}
                    className="admin-id mt-1 text-sm"
                  >
                    Solicitação #{request.id.slice(0, 8)}
                  </p>

                  <p className="admin-text mt-1 text-sm">
                    {new Date(request.createdAt).toLocaleString(
                      "pt-BR"
                    )}
                  </p>

                </div>

                <span
                  className={`admin-status px-3 py-1 font-medium ${
                    statusColors[request.status]
                  }`}
                >
                  {statusLabels[request.status]}
                </span>

              </div>

              {/* IDENTIFICAÇÃO DO CLIENTE */}

              <div className="mb-5">

                <p className="admin-label">
                  ID do cliente
                </p>

                <p className="admin-id text-sm">
                  {request.customerId}
                </p>

              </div>

              {/* DESCRIÇÃO DO PROJETO */}

              <div className="mb-5">

                <p className="admin-title mb-2 font-semibold">
                  Descrição do projeto
                </p>

                <p className="whitespace-pre-wrap wrap-break-word text-sm leading-relaxed">
                  {request.description}
                </p>

              </div>

              {/* REQUISITOS */}

              {request.requirements && (

                <div className="admin-inner-card mb-5 p-4">

                  <p className="admin-title mb-2 text-sm font-semibold">
                    Requisitos
                  </p>

                  <p className="admin-text whitespace-pre-wrap wrap-break-word text-sm leading-relaxed">
                    {request.requirements}
                  </p>

                </div>

              )}

              {/* ORÇAMENTOS */}

              <div className="admin-divider grid gap-4 pt-5 sm:grid-cols-2">

                <div>

                  <p className="admin-metric-label">
                    Orçamento do cliente
                  </p>

                  <p className="admin-price mt-1 wrap-break-word text-xl font-bold">

                    {request.budgetCents !== null
                      ? formatCurrency(request.budgetCents)
                      : "Não informado"}

                  </p>

                </div>

                <div>

                  <p className="admin-metric-label">
                    Orçamento enviado
                  </p>

                  <p className="admin-price mt-1 wrap-break-word text-xl font-bold">

                    {request.quotedPriceCents !== null
                      ? formatCurrency(request.quotedPriceCents)
                      : "Não definido"}

                  </p>

                </div>

              </div>

              {/* INICIAR ANÁLISE */}

              {request.status === "SUBMITTED" && (

                <div className="admin-divider mt-5 pt-5">

                  <button
                    onClick={() =>
                      handleStartReview(request.id)
                    }
                    disabled={processingId !== null}
                    className="admin-button flex items-center gap-2 px-5 py-3 font-semibold"
                  >

                    <Search size={18} />

                    {processingId === request.id
                      ? "Processando..."
                      : "Iniciar análise"}

                  </button>

                </div>

              )}

              {/* ENVIAR ORÇAMENTO */}

              {request.status === "IN_REVIEW" && (

                <div className="admin-divider mt-5 pt-5">

                  <label
                    htmlFor={`quote-${request.id}`}
                    className="admin-label"
                  >
                    Definir orçamento em R$
                  </label>

                  <form
                    onSubmit={(event) => {
                      event.preventDefault();
                      handleSendQuote(request.id);
                    }}
                    className="flex flex-col gap-3 sm:flex-row"
                  >

                    <input
                      id={`quote-${request.id}`}
                      type="number"
                      required
                      min="0.01"
                      max="21474836.47"
                      step="0.01"
                      value={quotes[request.id] || ""}
                      onChange={(event) =>
                        setQuotes((current) => ({
                          ...current,
                          [request.id]: event.target.value,
                        }))
                      }
                      placeholder="Ex: 2500.00"
                      className={`${inputClass} min-w-0 sm:max-w-xs`}
                    />

                    <button
                      type="submit"
                      disabled={processingId !== null}
                      className="admin-button flex items-center justify-center gap-2 px-5 py-3 font-semibold"
                    >

                      <DollarSign size={18} />

                      {processingId === request.id
                        ? "Enviando..."
                        : "Enviar orçamento"}

                    </button>

                  </form>

                </div>

              )}

              {/* AGUARDANDO RESPOSTA DO CLIENTE */}

              {request.status === "QUOTED" && (

                <div className="admin-info mt-5 flex items-center gap-3 p-4 text-sm">

                  <DollarSign
                    size={20}
                    className="shrink-0"
                  />

                  Aguardando resposta do cliente ao orçamento.

                </div>

              )}

              {/* CONVERTER EM PEDIDO */}

              {request.status === "ACCEPTED" && (

                <div className="admin-divider mt-5 pt-5">

                  <div className="admin-success mb-4 flex items-center gap-3 p-4 text-sm">

                    <CheckCircle2
                      size={20}
                      className="shrink-0"
                    />

                    <p>
                      O cliente aceitou o orçamento. A solicitação
                      está pronta para ser convertida em pedido.
                    </p>

                  </div>

                  <button
                    onClick={() =>
                      handleConvert(request.id)
                    }
                    disabled={processingId !== null}
                    className="admin-button flex items-center gap-2 px-5 py-3 font-semibold"
                  >

                    <PackageCheck size={18} />

                    {processingId === request.id
                      ? "Convertendo..."
                      : "Converter em pedido"}

                  </button>

                </div>

              )}

              {/* ORÇAMENTO REJEITADO */}

              {request.status === "REJECTED" && (

                <div className="admin-error mt-5 flex items-center gap-3 p-4 text-sm">

                  <AlertCircle
                    size={20}
                    className="shrink-0"
                  />

                  O cliente rejeitou o orçamento.

                </div>

              )}

              {/* SOLICITAÇÃO CONVERTIDA */}

              {request.status === "CONVERTED" && (

                <div className="admin-success mt-5 flex items-center gap-3 p-4 text-sm">

                  <PackageCheck
                    size={22}
                    className="shrink-0"
                  />

                  <p>
                    Solicitação convertida em pedido com sucesso.
                    O pagamento pode ser acompanhado pelo cliente
                    no histórico de compras.
                  </p>

                </div>

              )}

            </article>

          ))}

        </section>

      )}

      {/* CONTADOR DE RESULTADOS */}

      {!loading && (

        <p className="admin-text mt-6 text-sm">

          Exibindo {filteredRequests.length} de{" "}
          {requests.length} solicitações.

        </p>

      )}

    </main>

  </div>
);
}
