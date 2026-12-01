
import { useEffect, useState } from "react";
import {
  ClipboardList,
  RefreshCw,
  Search,
  DollarSign,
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

const statusLabels: Record<ProjectRequestStatus, string> = {
  SUBMITTED: "Aguardando análise",
  IN_REVIEW: "Em análise",
  QUOTED: "Orçamento enviado",
  ACCEPTED: "Orçamento aceito",
  REJECTED: "Orçamento rejeitado",
  CONVERTED: "Convertido em pedido",
};

const statusColors: Record<ProjectRequestStatus, string> = {
  SUBMITTED: "bg-blue-500/10 text-blue-400",
  IN_REVIEW: "bg-yellow-500/10 text-yellow-400",
  QUOTED: "bg-purple-500/10 text-purple-400",
  ACCEPTED: "bg-emerald-500/10 text-emerald-400",
  REJECTED: "bg-red-500/10 text-red-400",
  CONVERTED: "bg-emerald-500/10 text-emerald-400",
};

function formatCurrency(value: number) {
  return (value / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export default function AdminProjectRequests() {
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
      color: "text-white",
    },
    {
      label: "Aguardando análise",
      value: requests.filter(
        (request) => request.status === "SUBMITTED"
      ).length,
      color: "text-blue-400",
    },
    {
      label: "Em análise",
      value: requests.filter(
        (request) => request.status === "IN_REVIEW"
      ).length,
      color: "text-yellow-400",
    },
    {
      label: "Orçamentos aceitos",
      value: requests.filter(
        (request) => request.status === "ACCEPTED"
      ).length,
      color: "text-emerald-400",
    },
  ];

  const inputClass =
    "rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-emerald-500";

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Header />

      <main className="mx-auto max-w-7xl px-4 py-10">
        {/* CABEÇALHO */}

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="mb-2 text-sm font-semibold text-emerald-400">
              Painel administrativo
            </p>

            <h1 className="flex items-center gap-3 text-3xl font-bold">
              <ClipboardList className="text-emerald-400" />
              Solicitações de projetos
            </h1>

            <p className="mt-2 text-slate-400">
              Analise projetos, envie orçamentos e gerencie
              contratações.
            </p>
          </div>

          <button
            onClick={loadRequests}
            disabled={loading || processingId !== null}
            className="flex items-center gap-2 rounded-lg bg-slate-800 px-4 py-3 hover:bg-slate-700 disabled:opacity-50"
          >
            <RefreshCw
              size={18}
              className={loading ? "animate-spin" : ""}
            />
            Atualizar
          </button>
        </div>

        {/* INDICADORES */}

        <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {metrics.map((metric) => (
            <div
              key={metric.label}
              className="rounded-xl border border-slate-800 bg-slate-900 p-5"
            >
              <p className="text-sm text-slate-400">
                {metric.label}
              </p>

              <p className={`mt-2 text-3xl font-bold ${metric.color}`}>
                {metric.value}
              </p>
            </div>
          ))}
        </section>

        {/* MENSAGENS */}

        {error && (
          <div
            role="alert"
            className="mb-6 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-red-400"
          >
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mb-6 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4 text-emerald-400"
          >
            {success}
          </div>
        )}

        {/* FILTROS */}

        <section className="mb-6 flex flex-col gap-4 rounded-xl border border-slate-800 bg-slate-900 p-4 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-4 top-4 text-slate-500"
            />

            <input
              type="search"
              aria-label="Pesquisar solicitações"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Pesquisar solicitações..."
              className={`${inputClass} w-full pl-11`}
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
            className={inputClass}
          >
            <option value="ALL">Todos os status</option>

            {Object.entries(statusLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </section>

        {/* SOLICITAÇÕES */}

        {loading ? (
          <p className="text-slate-400">
            Carregando solicitações...
          </p>
        ) : filteredRequests.length === 0 ? (
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-10 text-center text-slate-400">
            Nenhuma solicitação encontrada.
          </div>
        ) : (
          <section className="space-y-5">
            {filteredRequests.map((request) => (
              <article
                key={request.id}
                className="rounded-xl border border-slate-800 bg-slate-900 p-6"
              >
                <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h2 className="wrap-break-word text-xl font-bold">
                      {request.title}
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                      Solicitação #{request.id.slice(0, 8)}
                    </p>

                    <p className="mt-1 text-sm text-slate-400">
                      {new Date(request.createdAt).toLocaleString(
                        "pt-BR"
                      )}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-sm font-medium ${statusColors[request.status]}`}
                  >
                    {statusLabels[request.status]}
                  </span>
                </div>

                <div className="mb-5">
                  <p className="text-sm text-slate-400">
                    ID do cliente
                  </p>

                  <p className="break-all text-sm text-slate-300">
                    {request.customerId}
                  </p>
                </div>

                <div className="mb-5">
                  <p className="mb-2 font-semibold">
                    Descrição do projeto
                  </p>

                  <p className="whitespace-pre-wrap wrap-break-word text-slate-300">
                    {request.description}
                  </p>
                </div>

                {request.requirements && (
                  <div className="mb-5 rounded-lg bg-slate-950 p-4">
                    <p className="mb-2 text-sm font-semibold text-slate-400">
                      Requisitos
                    </p>

                    <p className="whitespace-pre-wrap wrap-break-word text-slate-300">
                      {request.requirements}
                    </p>
                  </div>
                )}

                <div className="grid gap-4 border-t border-slate-800 pt-5 sm:grid-cols-2">
                  <div>
                    <p className="text-sm text-slate-400">
                      Orçamento do cliente
                    </p>

                    <p className="mt-1 text-xl font-bold">
                      {request.budgetCents !== null
                        ? formatCurrency(request.budgetCents)
                        : "Não informado"}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-slate-400">
                      Orçamento enviado
                    </p>

                    <p className="mt-1 text-xl font-bold text-emerald-400">
                      {request.quotedPriceCents !== null
                        ? formatCurrency(request.quotedPriceCents)
                        : "Não definido"}
                    </p>
                  </div>
                </div>

                {/* INICIAR ANÁLISE */}

                {request.status === "SUBMITTED" && (
                  <div className="mt-5 border-t border-slate-800 pt-5">
                    <button
                      onClick={() => handleStartReview(request.id)}
                      disabled={processingId !== null}
                      className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 font-semibold hover:bg-blue-700 disabled:opacity-50"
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
                  <div className="mt-5 border-t border-slate-800 pt-5">
                    <label
                      htmlFor={`quote-${request.id}`}
                      className="mb-2 block text-sm text-slate-400"
                    >
                      Definir orçamento em R$
                    </label>

                    <form
                      onSubmit={(event) => {
                        event.preventDefault();
                        handleSendQuote(request.id);
                      }}
                      className="flex flex-wrap gap-3"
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
                        className={inputClass}
                      />

                      <button
                        type="submit"
                        disabled={processingId !== null}
                        className="flex items-center gap-2 rounded-lg bg-purple-600 px-5 py-3 font-semibold hover:bg-purple-700 disabled:opacity-50"
                      >
                        <DollarSign size={18} />

                        {processingId === request.id
                          ? "Enviando..."
                          : "Enviar orçamento"}
                      </button>
                    </form>
                  </div>
                )}

                {/* AGUARDAR CLIENTE */}

                {request.status === "QUOTED" && (
                  <div className="mt-5 rounded-lg bg-purple-500/10 p-4 text-sm text-purple-400">
                    Aguardando resposta do cliente ao orçamento.
                  </div>
                )}

                {/* CONVERTER EM PEDIDO */}

                {request.status === "ACCEPTED" && (
                  <div className="mt-5 border-t border-slate-800 pt-5">
                    <p className="mb-4 text-sm text-emerald-400">
                      O cliente aceitou o orçamento. A solicitação
                      está pronta para ser convertida em pedido.
                    </p>

                    <button
                      onClick={() => handleConvert(request.id)}
                      disabled={processingId !== null}
                      className="flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-3 font-semibold hover:bg-emerald-700 disabled:opacity-50"
                    >
                      <PackageCheck size={18} />

                      {processingId === request.id
                        ? "Convertendo..."
                        : "Converter em pedido"}
                    </button>
                  </div>
                )}

                {request.status === "REJECTED" && (
                  <div className="mt-5 rounded-lg bg-red-500/10 p-4 text-sm text-red-400">
                    O cliente rejeitou o orçamento.
                  </div>
                )}

                {request.status === "CONVERTED" && (
                  <div className="mt-5 rounded-lg bg-emerald-500/10 p-4 text-sm text-emerald-400">
                    Solicitação convertida em pedido com sucesso.
                    O pagamento pode ser acompanhado pelo cliente
                    no histórico de compras.
                  </div>
                )}
              </article>
            ))}
          </section>
        )}
      </main>
    </div>
  );
}
