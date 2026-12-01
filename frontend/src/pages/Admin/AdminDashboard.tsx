
import {
  ShieldCheck,
  Store,
  FolderCode,
  ShoppingBag,
  CreditCard,
  ArrowRight,
  ArrowLeft,
  LayoutDashboard,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import Header from "../../components/layout/Header";
import { useAuth } from "../../contexts/AuthContext";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const modules = [
    {
      title: "Projetos personalizados",
      description:
        "Analise solicitações, envie orçamentos e converta projetos em pedidos.",
      icon: FolderCode,
      path: "/admin/projects",
      color: "text-violet-400 bg-violet-500/10",
      available: true,
    },
    {
      title: "Gerenciamento de serviços",
      description:
        "Cadastre, edite, ative e desative serviços do catálogo.",
      icon: Store,
      path: "/admin/services",
      color: "text-emerald-400 bg-emerald-500/10",
      available: true,
    },
    {
      title: "Gerenciamento de pedidos",
      description:
        "Consulte os pedidos dos clientes e acompanhe suas etapas.",
      icon: ShoppingBag,
      path: "/admin/orders",
      color: "text-blue-400 bg-blue-500/10",
      available: true,
      
    },
    {
      title: "Gerenciamento de pagamentos",
      description:
        "Consulte, sincronize e simule pagamentos PIX.",
      icon: CreditCard,
      path: "/admin/payments",
      color: "text-yellow-400 bg-yellow-500/10",
      available: true,
    },
  ];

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
        <div className="mb-10 flex items-center gap-4">
          <div className="rounded-xl bg-emerald-500/10 p-4 text-emerald-400">
            <ShieldCheck size={32} />
          </div>

          <div>
            <p className="mb-1 text-sm font-semibold uppercase tracking-wider text-emerald-400">
              Área administrativa
            </p>

            <h1 className="text-3xl font-bold">
              Painel Administrativo
            </h1>

            <p className="mt-2 text-slate-400">
              Gerencie os recursos do ProgammerStore.
            </p>
          </div>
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
            Utilize os módulos administrativos para gerenciar
            serviços, solicitações de projetos, pedidos e
            pagamentos da plataforma.
          </p>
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

                    {module.available ? (
                      <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-400">
                        Disponível
                      </span>
                    ) : (
                      <span className="rounded-full bg-slate-800 px-3 py-1 text-xs font-semibold text-slate-400">
                        Em desenvolvimento
                      </span>
                    )}
                  </div>

                  <h3 className="mb-2 text-lg font-bold">
                    {module.title}
                  </h3>

                  <p className="mb-6 flex-1 text-sm leading-relaxed text-slate-400">
                    {module.description}
                  </p>

                  <button
                    disabled={!module.available}
                    onClick={() => navigate(module.path)}
                    className="flex w-full items-center justify-between rounded-lg bg-slate-800 px-4 py-3 text-sm font-semibold transition hover:bg-emerald-500 hover:text-slate-950 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-slate-800 disabled:hover:text-white"
                  >
                    {module.available
                      ? "Acessar gerenciamento"
                      : "Indisponível no momento"}

                    <ArrowRight size={18} />
                  </button>
                </article>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
