
import { useEffect, useState } from "react";

import {
  ShieldCheck,
  Store,
  FolderCode,
  ShoppingBag,
  CreditCard,
  ArrowRight,
  ArrowLeft,
  LayoutDashboard,
  RefreshCw,
  Clock,
  AlertCircle,
  Wallet,
  FlaskConical,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import Header from "../../components/layout/Header";
import { useAuth } from "../../contexts/AuthContext";

import { getAdminServices } from "../../services/serviceService";
import { getProjectRequests } from "../../services/ProjectRequestService";
import { getOrders } from "../../services/orderService";
import { getAdminPayments } from "../../services/paymentService";

import type { Service } from "../../services/serviceService";
import type { Order } from "../../services/orderService";
import type { Payment } from "../../services/paymentService";

type ProjectRequests = Awaited<
  ReturnType<typeof getProjectRequests>
>;

const modules = [
  {
    title: "Projetos personalizados",
    description:
      "Analise solicitações, envie orçamentos e converta projetos em pedidos.",
    icon: FolderCode,
    path: "/admin/projects",
    color: "text-violet-400 bg-violet-500/10",
  },
  {
    title: "Gerenciamento de serviços",
    description:
      "Cadastre, edite, ative e desative serviços do catálogo.",
    icon: Store,
    path: "/admin/services",
    color: "text-emerald-400 bg-emerald-500/10",
  },
  {
    title: "Gerenciamento de pedidos",
    description:
      "Consulte os pedidos dos clientes e acompanhe suas etapas.",
    icon: ShoppingBag,
    path: "/admin/orders",
    color: "text-blue-400 bg-blue-500/10",
  },
  {
    title: "Gerenciamento de pagamentos",
    description:
      "Consulte, sincronize e simule pagamentos PIX.",
    icon: CreditCard,
    path: "/admin/payments",
    color: "text-yellow-400 bg-yellow-500/10",
  },
];

const orderStatuses = [
  {
    status: "PENDING",
    label: "Pendentes",
    color: "bg-slate-500",
  },
  {
    status: "AWAITING_PAYMENT",
    label: "Aguardando pagamento",
    color: "bg-yellow-500",
  },
  {
    status: "PAID",
    label: "Pagos",
    color: "bg-emerald-500",
  },
  {
    status: "IN_PROGRESS",
    label: "Em execução",
    color: "bg-blue-500",
  },
  {
    status: "COMPLETED",
    label: "Concluídos",
    color: "bg-teal-400",
  },
  {
    status: "CANCELLED",
    label: "Cancelados",
    color: "bg-red-500",
  },
] as const;

function formatCurrency(cents: number) {
  return (cents / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [services, setServices] =
    useState<Service[] | null>(null);

  const [projects, setProjects] =
    useState<ProjectRequests | null>(null);

  const [orders, setOrders] =
    useState<Order[] | null>(null);

  const [payments, setPayments] =
    useState<Payment[] | null>(null);

  const [loading, setLoading] = useState(true);

  const [errors, setErrors] =
    useState<string[]>([]);

  const [lastUpdated, setLastUpdated] =
    useState<Date | null>(null);

  // Carregar os indicadores em paralelo.
  async function loadDashboard() {
    setLoading(true);
    setErrors([]);

    try {
      const [
        servicesResult,
        projectsResult,
        ordersResult,
        paymentsResult,
      ] = await Promise.allSettled([
        getAdminServices(),
        getProjectRequests(),
        getOrders(),
        getAdminPayments(),
      ]);

      const failedModules: string[] = [];

      if (servicesResult.status === "fulfilled") {
        setServices(servicesResult.value);
      } else {
        setServices(null);
        failedModules.push("Serviços");
      }

      if (projectsResult.status === "fulfilled") {
        setProjects(projectsResult.value);
      } else {
        setProjects(null);
        failedModules.push("Projetos");
      }

      if (ordersResult.status === "fulfilled") {
        setOrders(ordersResult.value);
      } else {
        setOrders(null);
        failedModules.push("Pedidos");
      }

      if (paymentsResult.status === "fulfilled") {
        setPayments(paymentsResult.value.payments);
      } else {
        setPayments(null);
        failedModules.push("Pagamentos");
      }

      setErrors(failedModules);

      if (failedModules.length === 0) {
        setLastUpdated(new Date());
      } else {
        setLastUpdated(null);
      }

    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadDashboard();
  }, []);

  // Indicadores de serviços.
  const activeServices =
    services?.filter((service) => service.isActive).length;

  // Projetos que precisam de análise administrativa.
  const pendingProjects = projects?.filter(
    (project) =>
      project.status === "SUBMITTED" ||
      project.status === "IN_REVIEW"
  ).length;

  // Indicadores de pedidos.
  const totalOrders = orders?.length;

  // Indicadores de pagamentos.
  const pendingPayments = payments?.filter(
    (payment) => payment.status === "PENDING"
  ).length;

  const realApprovedAmount = payments
    ?.filter(
      (payment) =>
        payment.status === "APPROVED" &&
        payment.simulated === false
    )
    .reduce(
      (total, payment) => total + payment.amountCents,
      0
    );

  const simulatedApprovedAmount = payments
    ?.filter(
      (payment) =>
        payment.status === "APPROVED" &&
        payment.simulated === true
    )
    .reduce(
      (total, payment) => total + payment.amountCents,
      0
    );

  const indicators = [
    {
      label: "Serviços ativos",
      value: activeServices,
      icon: Store,
      color: "text-emerald-400 bg-emerald-500/10",
      path: "/admin/services",
    },
    {
      label: "Total de pedidos",
      value: totalOrders,
      icon: ShoppingBag,
      color: "text-blue-400 bg-blue-500/10",
      path: "/admin/orders",
    },
    {
      label: "Projetos em análise",
      value: pendingProjects,
      icon: FolderCode,
      color: "text-violet-400 bg-violet-500/10",
      path: "/admin/projects",
    },
    {
      label: "Pagamentos pendentes",
      value: pendingPayments,
      icon: Clock,
      color: "text-yellow-400 bg-yellow-500/10",
      path: "/admin/payments",
    },
  ];

  const orderDistribution = orderStatuses.map((item) => {
    const count =
      orders?.filter(
        (order) => order.status === item.status
      ).length ?? 0;

    const percentage =
      totalOrders && totalOrders > 0
        ? (count / totalOrders) * 100
        : 0;

    return {
      ...item,
      count,
      percentage,
    };
  });

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Header />

      <main className="mx-auto max-w-7xl px-4 py-10">

        {/* Voltar ao catálogo */}
        <button
          onClick={() => navigate("/catalog")}
          className="mb-8 flex items-center gap-2 text-sm text-slate-400 transition hover:text-emerald-400"
        >
          <ArrowLeft size={18} />
          Voltar ao catálogo
        </button>

        {/* Identificação do painel */}
        <div className="mb-10 flex flex-wrap items-center justify-between gap-5">

          <div className="flex items-center gap-4">
            <div className="shrink-0 rounded-xl bg-emerald-500/10 p-4 text-emerald-400">
              <ShieldCheck size={32} />
            </div>

            <div>
              <p className="mb-1 text-sm font-semibold uppercase tracking-wider text-emerald-400">
                Área administrativa
              </p>

              <h1 className="text-2xl font-bold sm:text-3xl">
                Painel Administrativo
              </h1>

              <p className="mt-2 text-sm text-slate-400">
                Gerencie os recursos do ProgammerStore.
              </p>
            </div>
          </div>

          <button
            onClick={loadDashboard}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-sm transition hover:bg-slate-800 disabled:opacity-50"
          >
            <RefreshCw
              size={18}
              className={loading ? "animate-spin" : ""}
            />

            {loading ? "Atualizando..." : "Atualizar"}
          </button>
        </div>

        {/* Boas-vindas */}
        <section className="mb-10 rounded-xl border border-emerald-500/20 bg-linear-to-r from-emerald-500/10 to-slate-900 p-6">

          <div className="flex items-center gap-3">
            <LayoutDashboard
              size={24}
              className="shrink-0 text-emerald-400"
            />

            <h2 className="text-xl font-semibold">
              Bem-vindo, {user?.name}
            </h2>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-slate-400">
            Acompanhe os indicadores da plataforma e utilize
            os módulos administrativos para gerenciar serviços,
            projetos, pedidos e pagamentos.
          </p>
        </section>

        {/* Erros parciais */}
        {errors.length > 0 && (
          <div
            role="alert"
            className="mb-8 flex items-start gap-3 rounded-xl border border-yellow-500/30 bg-yellow-500/10 p-4 text-yellow-400"
          >
            <AlertCircle
              size={22}
              className="mt-1 shrink-0"
            />

            <div>
              <p className="font-semibold">
                Alguns indicadores estão indisponíveis.
              </p>

              <p className="mt-1 text-sm">
                Não foi possível consultar:{" "}
                {errors.join(", ")}.
              </p>

              <p className="mt-1 text-sm">
                Utilize o botão Atualizar para tentar novamente.
              </p>
            </div>
          </div>
        )}

        {/* Visão geral */}
        <section
          className="mb-10"
          aria-busy={loading}
        >
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

            <div>
              <h2 className="text-xl font-bold">
                Visão geral
              </h2>

              <p className="mt-1 text-sm text-slate-400">
                Indicadores atuais da plataforma.
              </p>
            </div>

            {lastUpdated && !loading && (
              <p className="text-xs text-slate-500">
                Atualizado às{" "}
                {lastUpdated.toLocaleTimeString("pt-BR")}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">

            {indicators.map((indicator) => {
              const Icon = indicator.icon;

              return (
                <button
                  key={indicator.label}
                  onClick={() => navigate(indicator.path)}
                  className="min-w-0 rounded-xl border border-slate-800 bg-slate-900 p-4 text-left transition hover:border-slate-600 sm:p-5"
                >
                  <div className="mb-4 flex items-center justify-between gap-2">

                    <div
                      className={`rounded-lg p-3 ${indicator.color}`}
                    >
                      <Icon size={22} />
                    </div>

                    <ArrowRight
                      size={16}
                      className="shrink-0 text-slate-500"
                    />
                  </div>

                  <p className="text-xs text-slate-400 sm:text-sm">
                    {indicator.label}
                  </p>

                  <p className="mt-2 text-3xl font-bold">
                    {loading
                      ? "—"
                      : indicator.value ?? "—"}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Indicadores financeiros */}
        <section className="mb-10">

          <h2 className="mb-2 text-xl font-bold">
            Visão financeira
          </h2>

          <p className="mb-5 text-sm text-slate-400">
            Valores acumulados dos pagamentos aprovados.
          </p>

          <div className="grid gap-4 md:grid-cols-2">

            {/* Pagamentos reais */}
            <article className="rounded-xl border border-emerald-500/20 bg-slate-900 p-6">

              <div className="mb-4 flex items-center gap-3">

                <div className="rounded-lg bg-emerald-500/10 p-3 text-emerald-400">
                  <Wallet size={24} />
                </div>

                <p className="text-sm text-slate-400">
                  Pagamentos reais aprovados
                </p>
              </div>

              <p className="break-words text-2xl font-bold text-emerald-400 sm:text-3xl">
                {loading || realApprovedAmount === undefined
                  ? "—"
                  : formatCurrency(realApprovedAmount)}
              </p>

              <p className="mt-3 text-xs text-slate-500">
                Considera somente pagamentos não simulados.
              </p>
            </article>

            {/* Pagamentos simulados */}
            <article className="rounded-xl border border-violet-500/20 bg-slate-900 p-6">

              <div className="mb-4 flex items-center gap-3">

                <div className="rounded-lg bg-violet-500/10 p-3 text-violet-400">
                  <FlaskConical size={24} />
                </div>

                <p className="text-sm text-slate-400">
                  Pagamentos simulados aprovados
                </p>
              </div>

              <p className="break-words text-2xl font-bold text-violet-400 sm:text-3xl">
                {loading || simulatedApprovedAmount === undefined
                  ? "—"
                  : formatCurrency(simulatedApprovedAmount)}
              </p>

              <p className="mt-3 text-xs text-slate-500">
                Valores fictícios utilizados em testes.
                Não representam faturamento real.
              </p>
            </article>
          </div>
        </section>

        {/* Distribuição dos pedidos */}
        <section className="mb-10">

          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

            <div>
              <h2 className="text-xl font-bold">
                Situação dos pedidos
              </h2>

              <p className="mt-1 text-sm text-slate-400">
                Distribuição dos pedidos por status.
              </p>
            </div>

            <button
              onClick={() => navigate("/admin/orders")}
              className="flex items-center gap-2 text-sm text-emerald-400 transition hover:text-emerald-300"
            >
              Ver pedidos
              <ArrowRight size={16} />
            </button>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">

            {loading ? (
              <div className="flex items-center justify-center gap-3 py-12 text-slate-400">
                <RefreshCw
                  size={22}
                  className="animate-spin"
                />
                Carregando indicadores...
              </div>
            ) : orders === null ? (
              <p className="py-10 text-center text-sm text-slate-400">
                Indicadores de pedidos indisponíveis.
              </p>
            ) : orders.length === 0 ? (
              <div className="py-10 text-center">
                <ShoppingBag
                  size={36}
                  className="mx-auto mb-3 text-slate-600"
                />

                <p className="text-sm text-slate-400">
                  Nenhum pedido registrado.
                </p>
              </div>
            ) : (
              <div className="space-y-5">

                {orderDistribution.map((item) => (
                  <div key={item.status}>

                    <div className="mb-2 flex items-center justify-between gap-3">

                      <div className="flex items-center gap-2">
                        <span
                          className={`h-2.5 w-2.5 shrink-0 rounded-full ${item.color}`}
                        />

                        <span className="text-sm text-slate-300">
                          {item.label}
                        </span>
                      </div>

                      <div className="flex items-center gap-3">

                        <span className="text-xs text-slate-500">
                          {item.percentage.toFixed(1)}%
                        </span>

                        <span className="min-w-6 text-right text-sm font-semibold">
                          {item.count}
                        </span>
                      </div>
                    </div>

                    <div
                      role="progressbar"
                      aria-label={item.label}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={Number(
                        item.percentage.toFixed(1)
                      )}
                      className="h-2 overflow-hidden rounded-full bg-slate-800"
                    >
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${item.color}`}
                        style={{
                          width: `${item.percentage}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}

                <div className="flex items-center justify-between border-t border-slate-800 pt-4">

                  <span className="text-sm text-slate-400">
                    Total de pedidos
                  </span>

                  <span className="text-xl font-bold">
                    {totalOrders}
                  </span>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Módulos administrativos */}
        <section>

          <h2 className="mb-2 text-xl font-bold">
            Módulos administrativos
          </h2>

          <p className="mb-6 text-sm text-slate-400">
            Selecione a funcionalidade que deseja gerenciar.
          </p>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

            {modules.map((module) => {
              const Icon = module.icon;

              return (
                <article
                  key={module.path}
                  className="flex flex-col rounded-xl border border-slate-800 bg-slate-900 p-6 transition hover:border-slate-700"
                >

                  <div className="mb-5 flex items-start justify-between gap-4">

                    <div
                      className={`rounded-xl p-3 ${module.color}`}
                    >
                      <Icon size={28} />
                    </div>

                    <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-400">
                      Disponível
                    </span>
                  </div>

                  <h3 className="mb-2 text-lg font-bold">
                    {module.title}
                  </h3>

                  <p className="mb-6 flex-1 text-sm leading-relaxed text-slate-400">
                    {module.description}
                  </p>

                  <button
                    onClick={() => navigate(module.path)}
                    className="flex w-full items-center justify-between rounded-lg bg-slate-800 px-4 py-3 text-sm font-semibold transition hover:bg-emerald-500 hover:text-slate-950"
                  >
                    Acessar gerenciamento
                    <ArrowRight size={18} />
                  </button>
                </article>
              );
            })}
          </div>
        </section>

        {/* Rodapé */}
        <footer className="mt-10 border-t border-slate-800 pt-6 text-center text-xs text-slate-500">
          ProgammerStore — Painel Administrativo
        </footer>

      </main>
    </div>
  );
}
