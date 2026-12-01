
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
import "./AdminPage.css";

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
      path: "/admin/services",
    },
    {
      label: "Total de pedidos",
      value: totalOrders,
      icon: ShoppingBag,
      path: "/admin/orders",
    },
    {
      label: "Projetos em análise",
      value: pendingProjects,
      icon: FolderCode,
      path: "/admin/projects",
    },
    {
      label: "Pagamentos pendentes",
      value: pendingPayments,
      icon: Clock,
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
  <div className="admin-page min-h-screen">

    <Header />

    <main className="mx-auto max-w-7xl px-4 py-10">

      {/* VOLTAR AO CATÁLOGO */}

      <button
        onClick={() => navigate("/catalog")}
        className="admin-link mb-8 flex items-center gap-2 text-sm"
      >
        <ArrowLeft size={18} />
        Voltar ao catálogo
      </button>

      {/* IDENTIFICAÇÃO DO PAINEL */}

      <div className="mb-10 flex flex-wrap items-center justify-between gap-5">

        <div className="flex items-center gap-4">

          <div className="admin-module-icon shrink-0 p-4">
            <ShieldCheck size={32} />
          </div>

          <div>

            <p className="admin-title mb-1 text-sm font-semibold uppercase tracking-wider">
              Área administrativa
            </p>

            <h1 className="admin-title text-2xl font-bold sm:text-3xl">
              Painel Administrativo
            </h1>

            <p className="admin-description mt-2 text-sm">
              Gerencie os recursos do ProgammerStore.
            </p>

          </div>

        </div>

        <button
          onClick={loadDashboard}
          disabled={loading}
          className="admin-button-secondary flex items-center gap-2 px-4 py-3 text-sm"
        >
          <RefreshCw
            size={18}
            className={loading ? "animate-spin" : ""}
          />

          {loading ? "Atualizando..." : "Atualizar"}
        </button>

      </div>

      {/* BOAS-VINDAS */}

      <section className="admin-welcome mb-10 p-6">

        <div className="flex items-center gap-3">

          <LayoutDashboard
            size={24}
            className="admin-icon shrink-0"
          />

          <h2 className="admin-title text-xl font-semibold">
            Bem-vindo, {user?.name}
          </h2>

        </div>

        <p className="admin-text mt-3 text-sm leading-relaxed">
          Acompanhe os indicadores da plataforma e utilize
          os módulos administrativos para gerenciar serviços,
          projetos, pedidos e pagamentos.
        </p>

      </section>

      {/* ERROS PARCIAIS */}

      {errors.length > 0 && (
        <div
          role="alert"
          className="admin-warning mb-8 flex items-start gap-3 p-4"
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

      {/* VISÃO GERAL */}

      <section
        className="mb-10"
        aria-busy={loading}
      >

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

          <div>

            <h2 className="admin-title text-xl font-bold">
              Visão geral
            </h2>

            <p className="admin-text mt-1 text-sm">
              Indicadores atuais da plataforma.
            </p>

          </div>

          {lastUpdated && !loading && (
            <p className="admin-text text-xs">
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
                className="admin-module-card min-w-0 p-4 text-left sm:p-5"
              >

                <div className="mb-4 flex items-center justify-between gap-2">

                  <div className="admin-module-icon p-3">
                    <Icon size={22} />
                  </div>

                  <ArrowRight
                    size={16}
                    className="admin-icon shrink-0"
                  />

                </div>

                <p className="admin-metric-label">
                  {indicator.label}
                </p>

                <p className="admin-metric-value mt-2 text-3xl font-bold">
                  {loading
                    ? "—"
                    : indicator.value ?? "—"}
                </p>

              </button>
            );
          })}

        </div>

      </section>

      {/* VISÃO FINANCEIRA */}

      <section className="mb-10">

        <h2 className="admin-title mb-2 text-xl font-bold">
          Visão financeira
        </h2>

        <p className="admin-text mb-5 text-sm">
          Valores acumulados dos pagamentos aprovados.
        </p>

        <div className="grid gap-4 md:grid-cols-2">

          {/* PAGAMENTOS REAIS */}

          <article className="admin-card p-6">

            <div className="mb-4 flex items-center gap-3">

              <div className="admin-module-icon p-3">
                <Wallet size={24} />
              </div>

              <p className="admin-metric-label">
                Pagamentos reais aprovados
              </p>

            </div>

            <p className="admin-financial-real wrap-break-word text-2xl font-bold sm:text-3xl">
              {loading || realApprovedAmount === undefined
                ? "—"
                : formatCurrency(realApprovedAmount)}
            </p>

            <p className="admin-text mt-3 text-xs">
              Considera somente pagamentos não simulados.
            </p>

          </article>

          {/* PAGAMENTOS SIMULADOS */}

          <article className="admin-card p-6">

            <div className="mb-4 flex items-center gap-3">

              <div className="rounded-lg border border-violet-500/30 bg-violet-500/10 p-3 text-violet-400">
                <FlaskConical size={24} />
              </div>

              <p className="admin-metric-label">
                Pagamentos simulados aprovados
              </p>

            </div>

            <p className="admin-financial-simulated wrap-break-word text-2xl font-bold sm:text-3xl">
              {loading || simulatedApprovedAmount === undefined
                ? "—"
                : formatCurrency(simulatedApprovedAmount)}
            </p>

            <p className="admin-text mt-3 text-xs">
              Valores fictícios utilizados em testes.
              Não representam faturamento real.
            </p>

          </article>

        </div>

      </section>

      {/* DISTRIBUIÇÃO DOS PEDIDOS */}

      <section className="mb-10">

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

          <div>

            <h2 className="admin-title text-xl font-bold">
              Situação dos pedidos
            </h2>

            <p className="admin-text mt-1 text-sm">
              Distribuição dos pedidos por status.
            </p>

          </div>

          <button
            onClick={() => navigate("/admin/orders")}
            className="admin-button-secondary flex items-center gap-2 px-4 py-2 text-sm"
          >
            Ver pedidos
            <ArrowRight size={16} />
          </button>

        </div>

        <div className="admin-card p-6">

          {loading ? (

            <div className="admin-loading flex items-center justify-center gap-3 py-12">

              <RefreshCw
                size={22}
                className="animate-spin"
              />

              Carregando indicadores...

            </div>

          ) : orders === null ? (

            <p className="admin-text py-10 text-center text-sm">
              Indicadores de pedidos indisponíveis.
            </p>

          ) : orders.length === 0 ? (

            <div className="py-10 text-center">

              <ShoppingBag
                size={36}
                className="admin-icon mx-auto mb-3"
              />

              <p className="admin-text text-sm">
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

                      <span className="text-sm">
                        {item.label}
                      </span>

                    </div>

                    <div className="flex items-center gap-3">

                      <span className="admin-text text-xs">
                        {item.percentage.toFixed(1)}%
                      </span>

                      <span className="admin-metric-value min-w-6 text-right text-sm font-semibold">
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
                    className="admin-progress h-2"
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

              <div className="admin-divider flex items-center justify-between pt-4">

                <span className="admin-text text-sm">
                  Total de pedidos
                </span>

                <span className="admin-metric-value text-xl font-bold">
                  {totalOrders}
                </span>

              </div>

            </div>

          )}

        </div>

      </section>

      {/* MÓDULOS ADMINISTRATIVOS */}

      <section>

        <h2 className="admin-title mb-2 text-xl font-bold">
          Módulos administrativos
        </h2>

        <p className="admin-text mb-6 text-sm">
          Selecione a funcionalidade que deseja gerenciar.
        </p>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

          {modules.map((module) => {
            const Icon = module.icon;

            return (
              <article
                key={module.path}
                className="admin-module-card flex flex-col p-6"
              >

                <div className="mb-5 flex items-start justify-between gap-4">

                  <div className="admin-module-icon p-3">
                    <Icon size={28} />
                  </div>

                  <span className="admin-status admin-status-available px-3 py-1 font-semibold">
                    Disponível
                  </span>

                </div>

                <h3 className="admin-title mb-2 text-lg font-bold">
                  {module.title}
                </h3>

                <p className="admin-text mb-6 flex-1 text-sm leading-relaxed">
                  {module.description}
                </p>

                <button
                  onClick={() => navigate(module.path)}
                  className="admin-button-secondary flex w-full items-center justify-between gap-2 px-4 py-3 text-sm font-semibold"
                >
                  Acessar gerenciamento
                  <ArrowRight size={18} />
                </button>

              </article>
            );
          })}

        </div>

      </section>

      {/* RODAPÉ */}

      <footer className="admin-footer mt-10 pt-6 text-center text-xs">
        ProgammerStore — Painel Administrativo
      </footer>

    </main>

  </div>
);
}
