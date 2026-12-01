
import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Code2,
  Send,
  RefreshCw,
  CheckCircle,
  XCircle,
  FileCode,
} from "lucide-react";

import Header from "../../components/layout/Header";

import {
  createProjectRequest,
  getProjectRequests,
  respondToProjectRequest,
  type ProjectRequest,
  type ProjectRequestStatus,
} from "../../services/ProjectRequestService";

const statusLabels: Record<ProjectRequestStatus, string> = {
  SUBMITTED: "Solicitação enviada",
  IN_REVIEW: "Em análise",
  QUOTED: "Orçamento disponível",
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

export default function ProjectRequests() {
  const navigate = useNavigate();

  const [requests, setRequests] = useState<ProjectRequest[]>([]);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [requirements, setRequirements] = useState("");
  const [budget, setBudget] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [respondingId, setRespondingId] = useState<string | null>(null);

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

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!title.trim() || !description.trim()) {
      setError("Título e descrição são obrigatórios.");
      return;
    }

    const budgetCents = budget.trim()
      ? Math.round(Number(budget) * 100)
      : undefined;

    if (
      budgetCents !== undefined &&
      (!Number.isSafeInteger(budgetCents) ||
        budgetCents <= 0 ||
        budgetCents > 2147483647)
    ) {
      setError("Informe um orçamento válido.");
      return;
    }

    setSubmitting(true);

    try {
      const request = await createProjectRequest({
        title: title.trim(),
        description: description.trim(),
        requirements: requirements.trim() || undefined,
        budgetCents,
      });

      setRequests((current) => [request, ...current]);

      setTitle("");
      setDescription("");
      setRequirements("");
      setBudget("");

      setSuccess("Solicitação enviada com sucesso!");
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Não foi possível enviar a solicitação."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResponse(
    id: string,
    status: "ACCEPTED" | "REJECTED"
  ) {
    const confirmed = window.confirm(
      status === "ACCEPTED"
        ? "Deseja aceitar este orçamento?"
        : "Deseja rejeitar este orçamento?"
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");
    setRespondingId(id);

    try {
      const updatedRequest = await respondToProjectRequest(
        id,
        status
      );

      setRequests((current) =>
        current.map((request) =>
          request.id === id ? updatedRequest : request
        )
      );

      setSuccess(
        status === "ACCEPTED"
          ? "Orçamento aceito com sucesso!"
          : "Orçamento rejeitado com sucesso!"
      );
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Não foi possível responder ao orçamento."
      );
    } finally {
      setRespondingId(null);
    }
  }

  const inputClass =
    "w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-emerald-500 placeholder:text-slate-600";

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Header />

      <main className="mx-auto max-w-6xl px-4 py-10">
        <button
          onClick={() => navigate("/catalog")}
          className="mb-8 flex items-center gap-2 text-slate-400 hover:text-white"
        >
          <ArrowLeft size={18} />
          Voltar ao catálogo
        </button>

        <div className="mb-8">
          <div className="mb-3 flex items-center gap-3">
            <Code2 size={30} className="text-emerald-400" />

            <h1 className="text-3xl font-bold">
              Projetos personalizados
            </h1>
          </div>

          <p className="text-slate-400">
            Solicite uma solução desenvolvida especialmente
            para suas necessidades.
          </p>
        </div>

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

        {/* FORMULÁRIO DE SOLICITAÇÃO */}

        <section className="mb-10 rounded-xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="mb-2 text-xl font-bold">
            Nova solicitação
          </h2>

          <p className="mb-6 text-sm text-slate-400">
            Descreva seu projeto para receber um orçamento.
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="project-title"
                className="mb-2 block text-sm text-slate-300"
              >
                Título do projeto
              </label>

              <input
                id="project-title"
                type="text"
                required
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Ex: Sistema de gerenciamento de estoque"
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="project-description"
                className="mb-2 block text-sm text-slate-300"
              >
                Descrição
              </label>

              <textarea
                id="project-description"
                required
                rows={5}
                value={description}
                onChange={(event) =>
                  setDescription(event.target.value)
                }
                placeholder="Descreva o projeto que deseja desenvolver..."
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="project-requirements"
                className="mb-2 block text-sm text-slate-300"
              >
                Requisitos (opcional)
              </label>

              <textarea
                id="project-requirements"
                rows={4}
                value={requirements}
                onChange={(event) =>
                  setRequirements(event.target.value)
                }
                placeholder="Tecnologias, funcionalidades e requisitos específicos..."
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="project-budget"
                className="mb-2 block text-sm text-slate-300"
              >
                Orçamento estimado em R$ (opcional)
              </label>

              <input
                id="project-budget"
                type="number"
                min="0.01"
                max="21474836.47"
                step="0.01"
                value={budget}
                onChange={(event) =>
                  setBudget(event.target.value)
                }
                placeholder="Ex: 1500.00"
                className={inputClass}
              />
            </div>

            <button
              type="submit"
              disabled={submitting || loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-500 px-6 py-3 font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-50 sm:w-auto"
            >
              <Send size={18} />

              {submitting
                ? "Enviando..."
                : "Enviar solicitação"}
            </button>
          </form>
        </section>

        {/* LISTAGEM DE SOLICITAÇÕES */}

        <section>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold">
                Minhas solicitações
              </h2>

              <p className="mt-1 text-sm text-slate-400">
                Acompanhe seus projetos e orçamentos.
              </p>
            </div>

            <button
              onClick={loadRequests}
              disabled={loading || submitting || respondingId !== null}
              className="flex items-center gap-2 rounded-lg bg-slate-800 px-4 py-2 hover:bg-slate-700 disabled:opacity-50"
            >
              <RefreshCw
                size={17}
                className={loading ? "animate-spin" : ""}
              />
              Atualizar
            </button>
          </div>

          {loading ? (
            <p className="text-slate-400">
              Carregando solicitações...
            </p>
          ) : requests.length === 0 ? (
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-10 text-center">
              <FileCode
                size={42}
                className="mx-auto mb-4 text-slate-500"
              />

              <h3 className="mb-2 text-lg font-semibold">
                Nenhuma solicitação encontrada
              </h3>

              <p className="text-slate-400">
                Seus projetos personalizados aparecerão aqui.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {requests.map((request) => (
                <article
                  key={request.id}
                  className="rounded-xl border border-slate-800 bg-slate-900 p-6"
                >
                  <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="wrap-break-word text-xl font-bold">
                        {request.title}
                      </h3>

                      <p className="mt-1 text-sm text-slate-500">
                        {new Date(
                          request.createdAt
                        ).toLocaleString("pt-BR")}
                      </p>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-sm font-medium ${statusColors[request.status]}`}
                    >
                      {statusLabels[request.status]}
                    </span>
                  </div>

                  <p className="mb-5 whitespace-pre-wrap wrap-break-word text-slate-300">
                    {request.description}
                  </p>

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
                        Orçamento estimado
                      </p>

                      <p className="mt-1 font-semibold">
                        {request.budgetCents !== null
                          ? formatCurrency(request.budgetCents)
                          : "Não informado"}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm text-slate-400">
                        Orçamento recebido
                      </p>

                      <p className="mt-1 text-xl font-bold text-emerald-400">
                        {request.quotedPriceCents !== null
                          ? formatCurrency(
                              request.quotedPriceCents
                            )
                          : "Aguardando orçamento"}
                      </p>
                    </div>
                  </div>

                  {/* RESPONDER AO ORÇAMENTO */}

                  {request.status === "QUOTED" && (
                    <div className="mt-5 flex flex-wrap gap-3 border-t border-slate-800 pt-5">
                      <button
                        onClick={() =>
                          handleResponse(request.id, "ACCEPTED")
                        }
                        disabled={respondingId !== null}
                        className="flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-3 font-semibold hover:bg-emerald-700 disabled:opacity-50"
                      >
                        <CheckCircle size={18} />
                        Aceitar orçamento
                      </button>

                      <button
                        onClick={() =>
                          handleResponse(request.id, "REJECTED")
                        }
                        disabled={respondingId !== null}
                        className="flex items-center gap-2 rounded-lg border border-red-500/40 bg-red-500/10 px-5 py-3 font-semibold text-red-400 hover:bg-red-500/20 disabled:opacity-50"
                      >
                        <XCircle size={18} />
                        Rejeitar orçamento
                      </button>
                    </div>
                  )}

                  {request.status === "ACCEPTED" && (
                    <div className="mt-5 rounded-lg bg-emerald-500/10 p-4 text-sm text-emerald-400">
                      Orçamento aceito. Aguarde a conversão da
                      solicitação em pedido pelo administrador.
                    </div>
                  )}

                  {request.status === "CONVERTED" && (
                    <div className="mt-5 border-t border-slate-800 pt-5">
                      <button
                        onClick={() => navigate("/history")}
                        className="rounded-lg bg-emerald-600 px-5 py-3 font-semibold hover:bg-emerald-700"
                      >
                        Acessar histórico de pedidos
                      </button>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
