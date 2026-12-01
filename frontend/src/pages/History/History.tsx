
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  RefreshCw,
  ShoppingBag,
  CreditCard,
  Clock,
  FolderCode,
  Code2,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import {
  getOrderHistory,
  getPaymentHistory,
  type HistoryOrder,
  type HistoryPayment,
} from "../../services/historyService";

import Header from "../../components/layout/Header";
import "./History.css";

export default function History() {
  const navigate = useNavigate();

  const [orders, setOrders] = useState<HistoryOrder[]>([]);
  const [payments, setPayments] = useState<HistoryPayment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadHistory() {
    setLoading(true);
    setError("");

    try {
      const [ordersData, paymentsData] = await Promise.all([
        getOrderHistory(),
        getPaymentHistory(),
      ]);

      setOrders(ordersData);
      setPayments(paymentsData);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Não foi possível carregar seu histórico."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadHistory();
  }, []);

  function formatCurrency(value: number) {
    return (value / 100).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  }

  function formatDate(value: string) {
    return new Date(value).toLocaleString("pt-BR");
  }

  const orderStatusLabels: Record<string, string> = {
    PENDING: "Pendente",
    AWAITING_PAYMENT: "Aguardando pagamento",
    PAID: "Pago",
    IN_PROGRESS: "Em andamento",
    COMPLETED: "Concluído",
    CANCELLED: "Cancelado",
  };

  const paymentStatusLabels: Record<string, string> = {
    PENDING: "Aguardando pagamento",
    APPROVED: "Aprovado",
    DECLINED: "Recusado",
    FAILED: "Falhou",
    CANCELLED: "Cancelado",
    EXPIRED: "Expirado",
  };

  const statusColors: Record<string, string> = {
    PENDING: "bg-yellow-500/10 text-yellow-400",
    AWAITING_PAYMENT: "bg-yellow-500/10 text-yellow-400",
    PAID: "bg-emerald-500/10 text-emerald-400",
    APPROVED: "bg-emerald-500/10 text-emerald-400",
    IN_PROGRESS: "bg-blue-500/10 text-blue-400",
    COMPLETED: "bg-emerald-500/10 text-emerald-400",
    CANCELLED: "bg-red-500/10 text-red-400",
    DECLINED: "bg-red-500/10 text-red-400",
    FAILED: "bg-red-500/10 text-red-400",
    EXPIRED: "bg-orange-500/10 text-orange-400",
  };

  function renderStatus(
    status: string,
    labels: Record<string, string>
  ) {
    return (
      <span
        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
          statusColors[status] ||
          "bg-slate-800 text-slate-400"
        }`}
      >
        {labels[status] || status}
      </span>
    );
  }

  // Seleciona a tentativa de pagamento mais recente.
  const latestPaymentByOrder = payments.reduce<
    Record<string, HistoryPayment>
  >((result, payment) => {
    const currentPayment = result[payment.orderId];

    if (
      !currentPayment ||
      new Date(payment.createdAt).getTime() >
        new Date(currentPayment.createdAt).getTime()
    ) {
      result[payment.orderId] = payment;
    }

    return result;
  }, {});

  const openOrders = orders.filter(
    (order) =>
      order.status === "PENDING" ||
      order.status === "AWAITING_PAYMENT"
  );

  const completedOrders = orders.filter(
    (order) =>
      order.status !== "PENDING" &&
      order.status !== "AWAITING_PAYMENT"
  );

  function renderOrder(order: HistoryOrder, isOpen: boolean) {
    const payment = latestPaymentByOrder[order.id];

    const isCustomProject = order.type === "CUSTOM_PROJECT";

    const items = order.items || [];

    return (
      <article
        key={order.id}
        className="history-order-card overflow-hidden"
      >
        {/* IDENTIFICAÇÃO DO PEDIDO */}
        <div className="history-order-header flex flex-wrap items-start justify-between gap-4 p-6">
          <div className="flex min-w-0 items-start gap-4">
            <div
              className={`shrink-0 rounded-xl p-3 ${
                isCustomProject
                  ? "bg-violet-500/10 text-violet-400"
                  : "bg-emerald-500/10 text-emerald-400"
              }`}
            >
              {isCustomProject ? (
                <FolderCode size={24} />
              ) : (
                <ShoppingBag size={24} />
              )}
            </div>

            <div className="min-w-0">
              <p
                className={`mb-1 text-xs font-semibold uppercase tracking-wider ${
                  isCustomProject
                    ? "text-violet-400"
                    : "text-emerald-400"
                }`}
              >
                {isCustomProject
                  ? "Projeto personalizado"
                  : "Serviços do catálogo"}
              </p>

              <h3 className="history-title text-lg font-semibold tracking-wider">
                {isCustomProject
                  ? order.projectRequest?.title ||
                    "Projeto personalizado"
                  : items.length === 1
                    ? items[0].serviceName
                    : items.length > 1
                      ? `Pedido com ${items.length} serviços`
                      : "Pedido de serviços"}
              </h3>

              <p
                title={order.id}
                className="history-title text-lg font-semibold tracking-wider"
              >
                Pedido #{order.id.slice(0, 8)}
              </p>
            </div>
          </div>

          <div>
            {renderStatus(order.status, orderStatusLabels)}
          </div>
        </div>

        {/* CONTEÚDO DO PEDIDO */}
        <div className="p-6">
          <p className="history-subtitle mb-5 text-3x2   tracking-wider">
            Realizado em {formatDate(order.createdAt)}
          </p>

          {/* PROJETO PERSONALIZADO */}
          {isCustomProject && (
            <div className="mb-6 rounded-lg border border-violet-500/20 bg-violet-500/5 p-4">
              <p className="mb-2 history-label text-sm font-semibold text-violet-400">
                Descrição do projeto
              </p>

              <p className="whitespace-pre-wrap wrap-break-word text-sm leading-relaxed text-red-400">
                {order.projectRequest?.description ||
                  "Descrição não disponível."}
              </p>
            </div>
          )}

          {/* SERVIÇOS DO CATÁLOGO */}
          {!isCustomProject && (
            <div className="mb-6">
              <h4 className="history-label mb-2   font-semibold text-slate-400">
                Serviços contratados
              </h4>

              {items.length === 0 ? (
                <p className="text-sm text-slate-500">
                  Nenhum serviço disponível para exibição.
                </p>
              ) : (
                <div className="divide-y divide-slate-800 rounded-lg border border-slate-800 bg-slate-950/50">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-wrap items-center justify-between gap-4 p-4"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="shrink-0 rounded-lg bg-emerald-500/10 p-2 text-emerald-400">
                          <Code2 size={20} />
                        </div>

                        <div className="min-w-0">
                          <p className="wrap-break-word font-medium">
                            {item.serviceName}
                          </p>

                          <p className="mt-1 text-sm text-slate-400">
                            {item.quantity}x{" "}
                            {formatCurrency(item.unitPriceCents)}
                          </p>
                        </div>
                      </div>

                      <p className="history-price text-slate-200">
                        {formatCurrency(
                          item.quantity * item.unitPriceCents
                        )}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* RESUMO FINANCEIRO */}
          <div className="grid grid-cols-1 gap-5 border-t border-slate-800 pt-5 sm:grid-cols-2">
            <div>
              <p className="mb-1 text-sm text-slate-400">
                {isCustomProject
                  ? "Orçamento contratado"
                  : "Total do pedido"}
              </p>

              <p className="text-2xl font-bold history-price">
                {formatCurrency(order.totalCents)}
              </p>
            </div>

            <div>
              <p className="mb-2 text-sm text-slate-400">
                Status do pagamento
              </p>

              {payment ? (
                renderStatus(
                  payment.status,
                  paymentStatusLabels
                )
              ) : (
                <span className="inline-flex rounded-full bg-slate-800 px-3 py-1 text-xs font-semibold text-slate-400">
                  Não registrado
                </span>
              )}
            </div>
          </div>

          {/* CONTINUAR PAGAMENTO */}
          {isOpen && (
            <div className="mt-5 border-t border-slate-800 pt-5">
              <button
                onClick={() =>
                  navigate(`/payment/${order.id}`)
                }
                className="history-button flex w-full items-center justify-center gap-2 px-5 py-3 font-semibold sm:w-auto"
              >
                <CreditCard size={18} />
                Continuar pagamento
              </button>
            </div>
          )}
        </div>
      </article>
    );
  }

  return (
    <div className="history-page min-h-screen">
      <Header />

      <main className="px-4 py-10">
        <div className="mx-auto max-w-5xl">
          <button
            onClick={() => navigate("/catalog")}
            className="history-link mb-8 flex items-center gap-2 text-sm"
          >
            <ArrowLeft size={18} />
            Voltar ao catálogo
          </button>

          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="history-title text-3xl   tracking-wider">
                Minha conta
              </p>

              <h1 className="history-subtitle text-3xl   tracking-wider">
                Histórico de compras
              </h1>

              <p className="history-description text-3xl   tracking-wider">
                Acompanhe seus serviços, projetos e pagamentos.
              </p>
            </div>

            <button
              onClick={loadHistory}
              disabled={loading}
              className="history-button-secondary flex items-center gap-2 px-4 py-2"
            >
              <RefreshCw
                size={17}
                className={loading ? "animate-spin" : ""}
              />

              Atualizar
            </button>
          </div>

          {error && (
            <div className="history-error mb-6 p-4">
              {error}
            </div>
          )}

          {loading ? (
            <div className="flex items-center justify-center gap-3 py-16 text-slate-400">
              <RefreshCw
                size={22}
                className="animate-spin"
              />
              Carregando histórico...
            </div>
          ) : error && orders.length === 0 ? (
            <p className="mb-6 history-title text-sm">
              Utilize o botão Atualizar para tentar novamente.
            </p>
          ) : orders.length === 0 ? (
            <div className="mb-6 history-title text-sm flex flex-col items-center justify-center gap-6 py-16 text-slate-400">
              <ShoppingBag
                size={42}
                className="mb-6 history-title text-sm"
              />

              <h2 className="mb-6 history-title text-sm">
                Nenhuma compra encontrada
              </h2>

              <p className="mb-6 history-title text-sm ">
                Quando você realizar um pedido, ele aparecerá aqui.
              </p>

              <button
                onClick={() => navigate("/catalog")}
                className="rounded-lg bg-emerald-500 px-5 py-3 font-semibold text-slate-950 transition hover:bg-emerald-400"
              >
                Explorar catálogo
              </button>
            </div>
          ) : (
            <div className="space-y-10">

              {/* PEDIDOS EM ABERTO */}
              <section>
                <div className="mb-5 flex items-center gap-3">
                  <Clock
                    className="shrink-0 text-yellow-400"
                    size={35}
                  />

                  <div>
                    <h2 className="history-title text-xl font-bold">
                      Pedidos em aberto ({openOrders.length})
                    </h2>

                    <p className="history-subtitle text-sm">
                      Pedidos que ainda podem continuar para pagamento.
                    </p>
                  </div>
                </div>

                {openOrders.length === 0 ? (
                  <div className="history-empty rounded-xl border border-slate-800 bg-slate-900 p-6 text-slate-400">
                    Você não possui pedidos em aberto.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {openOrders.map((order) =>
                      renderOrder(order, true)
                    )}
                  </div>
                )}
              </section>

              {/* HISTÓRICO DE PEDIDOS */}
              <section>
                <div className="mb-5 flex items-center gap-3">
                  <ShoppingBag
                    className="shrink-0 history-icon"
                    size={35}
                  />

                  <div>
                    <h2 className="history-title text-xl font-bold">
                      Histórico de pedidos ({completedOrders.length})
                    </h2>

                    <p className="history-subtitle text-sm">
                      Consulte seus pedidos anteriores.
                    </p>
                  </div>
                </div>

                {completedOrders.length === 0 ? (
                  <div className="history-empty rounded-xl border ">
                    Nenhum pedido anterior encontrado.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {completedOrders.map((order) =>
                      renderOrder(order, false)
                    )}
                  </div>
                )}
              </section>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
