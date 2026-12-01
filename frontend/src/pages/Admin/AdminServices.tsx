
import { useEffect, useState } from "react";
import type { FormEvent } from "react";

import {
  ArrowLeft,
  Store,
  Plus,
  Search,
  Pencil,
  Power,
  RefreshCw,
  X,
  Save,
  Code2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import { isAxiosError } from "axios";

import Header from "../../components/layout/Header";

import {
  getAdminServices,
  createService,
  updateService,
  deactivateService,
  reactivateService,
} from "../../services/serviceService";

import type { Service } from "../../services/serviceService";

type ServiceFilter = "ALL" | "ACTIVE" | "INACTIVE";

const initialForm = {
  name: "",
  description: "",
  price: "",
};

const inputClass =
  "w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-emerald-500";

function formatCurrency(cents: number) {
  return (cents / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function getErrorMessage(error: unknown, fallback: string) {
  if (isAxiosError(error)) {
    return error.response?.data?.message || fallback;
  }

  return fallback;
}

export default function AdminServices() {
  const navigate = useNavigate();

  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [processingId, setProcessingId] =
    useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [filter, setFilter] =
    useState<ServiceFilter>("ALL");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);

  const [editingService, setEditingService] =
    useState<Service | null>(null);

  const [form, setForm] = useState(initialForm);

  const busy =
    loading || saving || processingId !== null;

  // Carregar serviços.
  async function loadServices() {
    setLoading(true);
    setError("");

    try {
      const result = await getAdminServices();

      setServices(result);
    } catch (error) {
      setError(
        getErrorMessage(
          error,
          "Não foi possível carregar os serviços."
        )
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadServices();
  }, []);

  // Indicadores.
  const totalServices = services.length;

  const activeServices = services.filter(
    (service) => service.isActive
  ).length;

  const inactiveServices =
    totalServices - activeServices;

  // Pesquisa e filtros.
  const filteredServices = services.filter((service) => {
    const searchTerm = search.trim().toLowerCase();

    const matchesSearch =
      service.name.toLowerCase().includes(searchTerm) ||
      service.description.toLowerCase().includes(searchTerm);

    const matchesFilter =
      filter === "ALL" ||
      (filter === "ACTIVE" && service.isActive) ||
      (filter === "INACTIVE" && !service.isActive);

    return matchesSearch && matchesFilter;
  });

  // Abrir formulário de cadastro.
  function openCreateForm() {
    setEditingService(null);
    setForm(initialForm);
    setError("");
    setSuccess("");
    setShowForm(true);
  }

  // Abrir formulário de edição.
  function openEditForm(service: Service) {
    setEditingService(service);

    setForm({
      name: service.name,
      description: service.description,
      price: (service.priceCents / 100).toFixed(2),
    });

    setError("");
    setSuccess("");
    setShowForm(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  // Fechar formulário.
  function closeForm() {
    setShowForm(false);
    setEditingService(null);
    setForm(initialForm);
  }

  // Cadastrar ou editar serviço.
  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    if (busy) return;

    setError("");
    setSuccess("");

    const name = form.name.trim();
    const description = form.description.trim();

    const normalizedPrice = form.price
      .trim()
      .replace(",", ".");

    const priceCents = Math.round(
      Number(normalizedPrice) * 100
    );

    if (!name || !description) {
      setError("Preencha o nome e a descrição.");
      return;
    }

    if (
      !/^\d+(\.\d{1,2})?$/.test(normalizedPrice) ||
      !Number.isSafeInteger(priceCents) ||
      priceCents <= 0 ||
      priceCents > 2147483647
    ) {
      setError("Informe um preço válido.");
      return;
    }

    setSaving(true);

    try {
      const data = {
        name,
        description,
        priceCents,
      };

      if (editingService) {
        const updated = await updateService(
          editingService.id,
          data
        );

        setServices((previous) =>
          previous.map((service) =>
            service.id === updated.id
              ? updated
              : service
          )
        );

        setSuccess("Serviço atualizado com sucesso!");
      } else {
        const created = await createService(data);

        setServices((previous) => [
          created,
          ...previous,
        ]);

        setFilter("ALL");
        setSearch("");

        setSuccess("Serviço cadastrado com sucesso!");
      }

      closeForm();
    } catch (error) {
      setError(
        getErrorMessage(
          error,
          "Não foi possível salvar o serviço."
        )
      );
    } finally {
      setSaving(false);
    }
  }

  // Ativar ou desativar serviço.
  async function handleToggleStatus(service: Service) {
    if (busy) return;

    const action = service.isActive
      ? "desativar"
      : "reativar";

    const confirmed = window.confirm(
      `Deseja ${action} o serviço "${service.name}"?`
    );

    if (!confirmed) return;

    setProcessingId(service.id);
    setError("");
    setSuccess("");

    try {
      if (service.isActive) {
        await deactivateService(service.id);

        setServices((previous) =>
          previous.map((current) =>
            current.id === service.id
              ? { ...current, isActive: false }
              : current
          )
        );

        setSuccess("Serviço desativado com sucesso!");
      } else {
        const updated = await reactivateService(
          service.id
        );

        setServices((previous) =>
          previous.map((current) =>
            current.id === updated.id
              ? updated
              : current
          )
        );

        setSuccess("Serviço reativado com sucesso!");
      }
    } catch (error) {
      setError(
        getErrorMessage(
          error,
          "Não foi possível alterar o status do serviço."
        )
      );
    } finally {
      setProcessingId(null);
    }
  }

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
            <div className="rounded-xl bg-emerald-500/10 p-4 text-emerald-400">
              <Store size={30} />
            </div>

            <div>
              <h1 className="text-3xl font-bold">
                Gerenciamento de serviços
              </h1>

              <p className="mt-2 text-sm text-slate-400">
                Gerencie os serviços disponíveis no catálogo.
              </p>
            </div>
          </div>

          <button
            onClick={openCreateForm}
            disabled={busy || showForm}
            className="flex items-center gap-2 rounded-lg bg-emerald-500 px-5 py-3 font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-50"
          >
            <Plus size={20} />
            Novo serviço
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

        {/* Indicadores */}
        <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">

          <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
            <p className="text-sm text-slate-400">
              Total de serviços
            </p>

            <p className="mt-2 text-3xl font-bold">
              {loading ? "—" : totalServices}
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
            <p className="text-sm text-slate-400">
              Serviços ativos
            </p>

            <p className="mt-2 text-3xl font-bold text-emerald-400">
              {loading ? "—" : activeServices}
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
            <p className="text-sm text-slate-400">
              Serviços inativos
            </p>

            <p className="mt-2 text-3xl font-bold text-red-400">
              {loading ? "—" : inactiveServices}
            </p>
          </div>
        </section>

        {/* Formulário */}
        {showForm && (
          <section className="mb-8 rounded-xl border border-slate-700 bg-slate-900 p-6">

            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold">
                {editingService
                  ? "Editar serviço"
                  : "Cadastrar serviço"}
              </h2>

              <button
                onClick={closeForm}
                disabled={saving}
                aria-label="Fechar formulário"
                className="text-slate-400 hover:text-white disabled:opacity-50"
              >
                <X size={22} />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="space-y-5"
            >
              <div>
                <label
                  htmlFor="service-name"
                  className="mb-2 block text-sm font-medium"
                >
                  Nome do serviço
                </label>

                <input
                  id="service-name"
                  type="text"
                  required
                  disabled={saving}
                  value={form.name}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      name: event.target.value,
                    })
                  }
                  placeholder="Ex.: Desenvolvimento de Landing Page"
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="service-description"
                  className="mb-2 block text-sm font-medium"
                >
                  Descrição
                </label>

                <textarea
                  id="service-description"
                  required
                  disabled={saving}
                  rows={4}
                  value={form.description}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      description: event.target.value,
                    })
                  }
                  placeholder="Descreva o serviço oferecido."
                  className={`${inputClass} resize-y`}
                />
              </div>

              <div>
                <label
                  htmlFor="service-price"
                  className="mb-2 block text-sm font-medium"
                >
                  Preço (R$)
                </label>

                <input
                  id="service-price"
                  type="text"
                  inputMode="decimal"
                  required
                  disabled={saving}
                  value={form.price}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      price: event.target.value,
                    })
                  }
                  placeholder="1500,00"
                  className={inputClass}
                />

                <p className="mt-2 text-xs text-slate-500">
                  Informe o valor em reais, sem separador de milhar.
                </p>
              </div>

              <div className="flex flex-wrap justify-end gap-3">

                <button
                  type="button"
                  onClick={closeForm}
                  disabled={saving}
                  className="rounded-lg bg-slate-800 px-5 py-3 text-sm font-semibold transition hover:bg-slate-700 disabled:opacity-50"
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  disabled={busy}
                  className="flex items-center gap-2 rounded-lg bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-50"
                >
                  <Save size={18} />

                  {saving
                    ? "Salvando..."
                    : "Salvar serviço"}
                </button>
              </div>
            </form>
          </section>
        )}

        {/* Pesquisa e filtros */}
        <section className="mb-6 flex flex-wrap items-center gap-3">

          <div className="relative min-w-0 flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
            />

            <input
              type="search"
              aria-label="Pesquisar serviços"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Pesquisar serviços..."
              className="w-full rounded-lg border border-slate-700 bg-slate-900 py-3 pl-10 pr-4 outline-none focus:border-emerald-500"
            />
          </div>

          <select
            aria-label="Filtrar serviços"
            value={filter}
            onChange={(event) =>
              setFilter(event.target.value as ServiceFilter)
            }
            className="rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 outline-none focus:border-emerald-500"
          >
            <option value="ALL">Todos</option>
            <option value="ACTIVE">Ativos</option>
            <option value="INACTIVE">Inativos</option>
          </select>

          <button
            onClick={loadServices}
            disabled={busy || showForm}
            className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-sm transition hover:bg-slate-800 disabled:opacity-50"
          >
            <RefreshCw
              size={18}
              className={loading ? "animate-spin" : ""}
            />

            Atualizar
          </button>
        </section>

        {/* Listagem */}
        {loading ? (
          <div className="flex items-center justify-center gap-3 py-16 text-slate-400">
            <RefreshCw
              size={24}
              className="animate-spin"
            />
            Carregando serviços...
          </div>
        ) : filteredServices.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-700 py-16 text-center">

            <Store
              size={40}
              className="mx-auto mb-4 text-slate-600"
            />

            <h3 className="font-semibold">
              Nenhum serviço encontrado
            </h3>

            <p className="mt-2 text-sm text-slate-400">
              Verifique os filtros ou cadastre um novo serviço.
            </p>
          </div>
        ) : (
          <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">

            {filteredServices.map((service) => (
              <article
                key={service.id}
                className="flex flex-col rounded-xl border border-slate-800 bg-slate-900 p-5"
              >
                <div className="mb-4 flex items-start gap-4">

                  <div className="rounded-lg bg-slate-800 p-3 text-emerald-400">
                    <Code2 size={24} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="wrap-break-word text-lg font-bold">
                      {service.name}
                    </h3>

                    <p
                      title={service.id}
                      className="mt-1 text-xs text-slate-500"
                    >
                      ID: {service.id.slice(0, 8)}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      service.isActive
                        ? "bg-emerald-500/10 text-emerald-400"
                        : "bg-red-500/10 text-red-400"
                    }`}
                  >
                    {service.isActive
                      ? "Ativo"
                      : "Inativo"}
                  </span>
                </div>

                <p className="mb-5 flex-1 whitespace-pre-wrap wrap-break-word text-sm leading-relaxed text-slate-400">
                  {service.description}
                </p>

                <p className="mb-5 text-2xl font-bold text-emerald-400">
                  {formatCurrency(service.priceCents)}
                </p>

                <div className="flex flex-wrap justify-end gap-3 border-t border-slate-800 pt-4">

                  <button
                    onClick={() => openEditForm(service)}
                    disabled={busy || showForm}
                    className="flex items-center gap-2 rounded-lg bg-slate-800 px-4 py-2 text-sm font-medium transition hover:bg-slate-700 disabled:opacity-50"
                  >
                    <Pencil size={16} />
                    Editar
                  </button>

                  <button
                    onClick={() =>
                      handleToggleStatus(service)
                    }
                    disabled={busy || showForm}
                    className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition disabled:opacity-50 ${
                      service.isActive
                        ? "bg-red-500/10 text-red-400 hover:bg-red-500/20"
                        : "bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20"
                    }`}
                  >
                    <Power size={16} />

                    {processingId === service.id
                      ? "Processando..."
                      : service.isActive
                        ? "Desativar"
                        : "Reativar"}
                  </button>
                </div>
              </article>
            ))}
          </section>
        )}

        {!loading && (
          <p className="mt-6 text-sm text-slate-500">
            Exibindo {filteredServices.length} de{" "}
            {totalServices} serviços.
          </p>
        )}
      </main>
    </div>
  );
}
