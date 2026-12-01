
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

import "./AdminPage.css";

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
  "admin-input w-full px-4 py-3";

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
            <Store size={30} />
          </div>

          <div>

            <h1 className="admin-title text-2xl font-bold sm:text-3xl">
              Gerenciamento de serviços
            </h1>

            <p className="admin-description mt-2 text-sm">
              Gerencie os serviços disponíveis no catálogo.
            </p>

          </div>

        </div>

        <button
          onClick={openCreateForm}
          disabled={busy || showForm}
          className="admin-button flex items-center gap-2 px-5 py-3 font-semibold"
        >
          <Plus size={20} />
          Novo serviço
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

      {/* INDICADORES */}

      <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">

        <div className="admin-card p-5">

          <p className="admin-metric-label">
            Total de serviços
          </p>

          <p className="admin-metric-value mt-2 text-3xl font-bold">
            {loading ? "—" : totalServices}
          </p>

        </div>

        <div className="admin-card p-5">

          <p className="admin-metric-label">
            Serviços ativos
          </p>

          <p className="admin-metric-value mt-2 text-3xl font-bold">
            {loading ? "—" : activeServices}
          </p>

        </div>

        <div className="admin-card p-5">

          <p className="admin-metric-label">
            Serviços inativos
          </p>

          <p className="admin-metric-danger mt-2 text-3xl font-bold">
            {loading ? "—" : inactiveServices}
          </p>

        </div>

      </section>

      {/* FORMULÁRIO DE CADASTRO E EDIÇÃO */}

      {showForm && (
        <section className="admin-card mb-8 p-6">

          <div className="mb-6 flex items-center justify-between gap-3">

            <h2 className="admin-title text-xl font-bold">
              {editingService
                ? "Editar serviço"
                : "Cadastrar serviço"}
            </h2>

            <button
              onClick={closeForm}
              disabled={saving}
              aria-label="Fechar formulário"
              className="admin-close"
            >
              <X size={22} />
            </button>

          </div>

          <form
            onSubmit={handleSubmit}
            className="space-y-5"
          >

            {/* NOME DO SERVIÇO */}

            <div>

              <label
                htmlFor="service-name"
                className="admin-label"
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

            {/* DESCRIÇÃO */}

            <div>

              <label
                htmlFor="service-description"
                className="admin-label"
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

            {/* PREÇO */}

            <div>

              <label
                htmlFor="service-price"
                className="admin-label"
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

              <p className="admin-text mt-2 text-xs">
                Informe o valor em reais, sem separador de milhar.
              </p>

            </div>

            {/* AÇÕES DO FORMULÁRIO */}

            <div className="admin-divider flex flex-wrap justify-end gap-3 pt-5">

              <button
                type="button"
                onClick={closeForm}
                disabled={saving}
                className="admin-button-secondary px-5 py-3 text-sm font-semibold"
              >
                Cancelar
              </button>

              <button
                type="submit"
                disabled={busy}
                className="admin-button flex items-center gap-2 px-5 py-3 text-sm font-semibold"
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

      {/* PESQUISA E FILTROS */}

      <section className="mb-6 flex flex-wrap items-center gap-3">

        <div className="relative min-w-0 flex-1">

          <Search
            size={18}
            className="admin-icon absolute left-3 top-1/2 -translate-y-1/2"
          />

          <input
            type="search"
            aria-label="Pesquisar serviços"
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            placeholder="Pesquisar serviços..."
            className="admin-input w-full py-3 pl-10 pr-4"
          />

        </div>

        <select
          aria-label="Filtrar serviços"
          value={filter}
          onChange={(event) =>
            setFilter(event.target.value as ServiceFilter)
          }
          className="admin-select px-4 py-3"
        >
          <option value="ALL">Todos</option>
          <option value="ACTIVE">Ativos</option>
          <option value="INACTIVE">Inativos</option>
        </select>

        <button
          onClick={loadServices}
          disabled={busy || showForm}
          className="admin-button-secondary flex items-center gap-2 px-4 py-3 text-sm"
        >

          <RefreshCw
            size={18}
            className={loading ? "animate-spin" : ""}
          />

          Atualizar

        </button>

      </section>

      {/* LISTAGEM DE SERVIÇOS */}

      {loading ? (

        <div className="admin-loading flex items-center justify-center gap-3 py-16">

          <RefreshCw
            size={24}
            className="animate-spin"
          />

          Carregando serviços...

        </div>

      ) : filteredServices.length === 0 ? (

        <div className="admin-empty px-4 py-16 text-center">

          <Store
            size={40}
            className="admin-icon mx-auto mb-4"
          />

          <h3 className="admin-title font-semibold">
            Nenhum serviço encontrado
          </h3>

          <p className="admin-text mt-2 text-sm">
            Verifique os filtros ou cadastre um novo serviço.
          </p>

        </div>

      ) : (

        <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">

          {filteredServices.map((service) => (

            <article
              key={service.id}
              className="admin-card flex min-w-0 flex-col p-5"
            >

              {/* IDENTIFICAÇÃO DO SERVIÇO */}

              <div className="mb-4 flex flex-wrap items-start gap-4">

                <div className="admin-module-icon shrink-0 p-3">
                  <Code2 size={24} />
                </div>

                <div className="min-w-0 flex-1">

                  <h3 className="admin-title wrap-break-word text-lg font-bold">
                    {service.name}
                  </h3>

                  <p
                    title={service.id}
                    className="admin-id mt-1 text-xs"
                  >
                    ID: {service.id.slice(0, 8)}
                  </p>

                </div>

                <span
                  className={`admin-status shrink-0 px-3 py-1 font-semibold ${
                    service.isActive
                      ? "admin-status-active"
                      : "admin-status-inactive"
                  }`}
                >
                  {service.isActive
                    ? "Ativo"
                    : "Inativo"}
                </span>

              </div>

              {/* DESCRIÇÃO */}

              <p className="admin-text mb-5 flex-1 whitespace-pre-wrap wrap-break-word text-sm leading-relaxed">
                {service.description}
              </p>

              {/* PREÇO */}

              <p className="admin-price mb-5 text-2xl font-bold">
                {formatCurrency(service.priceCents)}
              </p>

              {/* AÇÕES ADMINISTRATIVAS */}

              <div className="admin-divider flex flex-wrap justify-end gap-3 pt-4">

                <button
                  onClick={() => openEditForm(service)}
                  disabled={busy || showForm}
                  className="admin-button-secondary flex items-center gap-2 px-4 py-2 text-sm font-medium"
                >

                  <Pencil size={16} />

                  Editar

                </button>

                <button
                  onClick={() =>
                    handleToggleStatus(service)
                  }
                  disabled={busy || showForm}
                  className={`flex items-center gap-2 px-4 py-2 text-sm font-medium ${
                    service.isActive
                      ? "admin-button-danger"
                      : "admin-button-secondary"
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

      {/* CONTADOR DE RESULTADOS */}

      {!loading && (
        <p className="admin-text mt-6 text-sm">
          Exibindo {filteredServices.length} de{" "}
          {totalServices} serviços.
        </p>
      )}

    </main>

  </div>
);
}
