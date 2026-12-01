
import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { Copy, RefreshCw, ArrowLeft, CheckCircle2 } from "lucide-react";

import {
  createPayment,
  getPaymentByOrderId,
  syncPaymentStatus,
  type Payment as PaymentType,
} from "../../services/paymentService";

import {
  getOrderById,
  type Order,
} from "../../services/orderService";

export default function Payment() {
  const location = useLocation();
  const navigate = useNavigate();
  const { orderId: routeOrderId } = useParams();

  const stateOrder = location.state?.order as Order | undefined;
  const orderId = routeOrderId || stateOrder?.id;

  const [order, setOrder] = useState<Order | null>(null);
  const [payment, setPayment] = useState<PaymentType | null>(null);

  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [retrying, setRetrying] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function initializePayment() {
      if (!orderId) {
        navigate("/history", { replace: true });
        return;
      }

      try {
        setLoading(true);
        setError("");

        // Recupera o pedido diretamente do backend.
        const orderData = await getOrderById(orderId);

        if (cancelled) return;

        setOrder(orderData);

        // Verifica se o pedido já possui pagamento.
        const existingPayment = await getPaymentByOrderId(orderId);

        if (cancelled) return;

        if (existingPayment) {
          // Reutiliza o pagamento existente.
          setPayment(existingPayment);
        } else {
          // Cria pagamento somente quando ainda não existe.
          const newPayment = await createPayment(orderId);

          if (cancelled) return;

          setPayment(newPayment);
        }
      } catch (err: any) {
        if (cancelled) return;

        setError(
          err.response?.data?.message ||
          "Não foi possível carregar o pedido ou iniciar o pagamento."
        );
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    initializePayment();

    return () => {
      cancelled = true;
    };
  }, [orderId, navigate]);

  async function handleSync() {
    if (!payment) return;

    setSyncing(true);
    setError("");

    try {
      const updatedPayment = await syncPaymentStatus(payment.id);
      setPayment(updatedPayment);

      // Atualiza também o pedido para refletir o status mais recente.
      if (orderId) {
        const updatedOrder = await getOrderById(orderId);
        setOrder(updatedOrder);
      }
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        "Não foi possível atualizar o pagamento."
      );
    } finally {
      setSyncing(false);
    }
  }

  async function handleCopyPix() {
    if (!payment?.pixCode) return;

    try {
      await navigator.clipboard.writeText(payment.pixCode);
    } catch {
      setError("Não foi possível copiar o código PIX.");
    }
  }

  async function handleRetryPayment() {
    if (!orderId) return;

    setRetrying(true);
    setError("");

    try {
      const newPayment = await createPayment(orderId);
      setPayment(newPayment);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        "Não foi possível gerar uma nova tentativa de pagamento."
      );
    } finally {
      setRetrying(false);
    }
  }

  const formatCurrency = (value: number) =>
    (value / 100).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });

  const statusLabels: Record<string, string> = {
    PENDING: "Aguardando pagamento",
    APPROVED: "Pagamento aprovado",
    DECLINED: "Pagamento recusado",
    FAILED: "Falha no pagamento",
    CANCELLED: "Pagamento cancelado",
    EXPIRED: "Pagamento expirado",
  };

  const retryableStatuses = [
    "DECLINED",
    "FAILED",
    "CANCELLED",
    "EXPIRED",
  ];

  const canRetry =
    payment && retryableStatuses.includes(payment.status);

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        Carregando pedido e pagamento...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-10 text-white">
      <div className="mx-auto max-w-xl">

        <button
          onClick={() => navigate("/history")}
          className="mb-8 flex items-center gap-2 text-sm text-slate-400 transition hover:text-emerald-400"
        >
          <ArrowLeft size={18} />
          Voltar ao histórico
        </button>

        <h1 className="mb-2 text-3xl font-bold">
          Pagamento PIX
        </h1>

        <p className="mb-8 text-slate-400">
          Consulte ou continue o pagamento do seu pedido.
        </p>

        {error && (
          <div className="mb-6 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-red-300">
            {error}
          </div>
        )}

        {order && (
          <section className="mb-5 rounded-xl border border-slate-800 bg-slate-900 p-5">
            <p className="mb-1 text-sm text-slate-400">
              Número do pedido
            </p>

            <p className="break-all font-semibold">
              #{order.id}
            </p>

            <div className="mt-4 flex justify-between border-t border-slate-800 pt-4">
              <span className="text-slate-400">Total do pedido</span>

              <strong className="text-xl text-emerald-400">
                {formatCurrency(order.totalCents)}
              </strong>
            </div>
          </section>
        )}



        {payment && (
          <section className="rounded-xl border border-slate-800 bg-slate-900 p-6">
            <p className="mb-1 text-sm text-slate-400">
              Status do pagamento
            </p>

            <p className="mb-6 text-lg font-semibold">
              {statusLabels[payment.status] || payment.status}
            </p>

         
<div className="mb-5 border-b border-slate-800 pb-4">
  <p className="mb-1 text-sm text-slate-400">
    Identificador do pagamento
  </p>

  <p className="break-all text-sm font-semibold">
    {payment.id}
  </p>
</div>

{payment.status === "PENDING" && (
  <>
    {payment.simulated && (
      <div className="mb-5 rounded-lg border border-yellow-500/30 bg-yellow-500/10 p-4 text-sm text-yellow-300">
        Este pagamento foi gerado em ambiente de simulação.
        O código PIX não é válido para pagamento real.
      </div>
    )}

    <div className="mb-5">
      <p className="mb-2 font-semibold">
        {payment.simulated
          ? "Código PIX simulado"
          : "Código PIX"}
      </p>

      

      {payment.pixCode ? (
        <>
          <div className="break-all rounded-lg bg-slate-800 p-4 text-sm text-slate-300">
            {payment.pixCode}
          </div>

          <button
            onClick={handleCopyPix}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 py-3 font-semibold transition hover:bg-emerald-500"
          >
            <Copy size={18} />
            Copiar código PIX
          </button>
        </>
      ) : (
        <p className="text-sm text-yellow-400">
          O gateway ainda não disponibilizou o código PIX.
        </p>
      )}
    </div>

    <button
      onClick={handleSync}
      disabled={syncing}
      className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 py-3 font-semibold transition hover:bg-blue-500 disabled:opacity-50"
    >
      <RefreshCw
        size={18}
        className={syncing ? "animate-spin" : ""}
      />

      {syncing ? "Atualizando..." : "Consultar pagamento"}
    </button>
  </>
)}






            {payment.status === "APPROVED" && (
              <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4 text-center">
                <CheckCircle2
                  size={36}
                  className="mx-auto mb-3 text-emerald-400"
                />

                <p className="font-semibold text-emerald-400">
                  Pagamento confirmado com sucesso!
                </p>
              </div>
            )}

            {canRetry && (
              <div className="mt-5">
                <p className="mb-4 text-sm text-slate-400">
                  Este pagamento não foi concluído. Você pode tentar gerar
                  uma nova tentativa.
                </p>

                <button
                  onClick={handleRetryPayment}
                  disabled={retrying}
                  className="w-full rounded-lg bg-emerald-500 py-3 font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-50"
                >
                  {retrying ? "Gerando pagamento..." : "Tentar novamente"}
                </button>
              </div>
            )}
          </section>
        )}

        {!payment && error && (
          <button
            onClick={() => navigate("/history")}
            className="mt-4 rounded-lg bg-slate-800 px-5 py-3 transition hover:bg-slate-700"
          >
            Voltar ao histórico
          </button>
        )}
      </div>
    </main>
  );
}
