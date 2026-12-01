
import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { Copy, RefreshCw, ArrowLeft, CheckCircle2,Clock, TriangleAlert } from "lucide-react";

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
import "./Payment.css";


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
    <main className="payment-page flex min-h-screen items-center justify-center px-4">

      <div className="payment-loading flex items-center gap-3">
        <RefreshCw
          size={22}
          className="animate-spin"
        />

        Carregando pedido e pagamento...
      </div>

    </main>
  );
}

  return (
  <main className="payment-page min-h-screen px-4 py-10">

    <div className="mx-auto max-w-xl">

      {/* NAVEGAÇÃO */}

      <button
        onClick={() => navigate("/history")}
        className="payment-link mb-8 flex items-center gap-2 text-sm"
      >
        <ArrowLeft size={18} />
        Voltar ao histórico
      </button>

      {/* CABEÇALHO */}

      <p className="payment-title mb-2 text-sm font-semibold uppercase tracking-wider">
        Finalização da compra
      </p>

      <h1 className="mb-2 text-3xl font-bold">
        Pagamento PIX
      </h1>

      <p className="payment-description mb-8">
        Consulte ou continue o pagamento do seu pedido.
      </p>

      {/* MENSAGEM DE ERRO */}

      {error && (
        <div
          role="alert"
          className="payment-error mb-6 p-4"
        >
          {error}
        </div>
      )}

      {/* INFORMAÇÕES DO PEDIDO */}

      {order && (
        <section className="payment-card mb-5 p-5">

          <p className="payment-label">
            Número do pedido
          </p>

          <p className="payment-id text-sm font-semibold">
            #{order.id}
          </p>

          <div className="payment-divider mt-4 flex flex-wrap items-center justify-between gap-3 pt-4">

            <span className="payment-text">
              Total do pedido
            </span>

            <strong className="payment-price text-2xl">
              {formatCurrency(order.totalCents)}
            </strong>

          </div>

        </section>
      )}

      {/* INFORMAÇÕES DO PAGAMENTO */}

      {payment && (
        <section className="payment-card p-6">

          <p className="payment-label">
            Status do pagamento
          </p>

          <div
            className={`payment-status payment-status-${payment.status.toLowerCase()} mb-6 flex items-center gap-2 text-lg font-semibold`}
          >

            {payment.status === "PENDING" && (
              <Clock size={20} />
            )}

            {payment.status === "APPROVED" && (
              <CheckCircle2 size={20} />
            )}

            {statusLabels[payment.status] || payment.status}

          </div>

          {/* IDENTIFICADOR */}

          <div className="payment-divider-bottom mb-5 pb-4">

            <p className="payment-label">
              Identificador do pagamento
            </p>

            <p className="payment-id text-sm">
              {payment.id}
            </p>

          </div>

          {/* PAGAMENTO PENDENTE */}

          {payment.status === "PENDING" && (
            <>

              {/* AVISO DE SIMULAÇÃO */}

              {payment.simulated && (
                <div className="payment-warning mb-5 flex items-start gap-3 p-4">

                  <TriangleAlert
                    size={22}
                    className="shrink-0"
                  />

                  <div>

                    <p className="mb-1 font-semibold">
                      Ambiente de simulação
                    </p>

                    <p className="text-sm leading-relaxed">
                      Este pagamento foi gerado em ambiente
                      de simulação. O código PIX não é válido
                      para pagamento real.
                    </p>

                  </div>

                </div>
              )}

              {/* CÓDIGO PIX */}

              <div className="mb-5">

                <p className="payment-title mb-3 font-semibold">
                  {payment.simulated
                    ? "Código PIX simulado"
                    : "Código PIX"}
                </p>

                {payment.pixCode ? (
                  <>

                    <div className="payment-code p-4 text-sm">
                      {payment.pixCode}
                    </div>

                    <button
                      onClick={handleCopyPix}
                      className="payment-button mt-4 flex w-full items-center justify-center gap-2 px-4 py-3 font-semibold"
                    >
                      <Copy size={18} />

                      Copiar código PIX
                    </button>

                  </>
                ) : (
                  <div className="payment-warning p-3 text-sm">
                    O gateway ainda não disponibilizou
                    o código PIX.
                  </div>
                )}

              </div>

              {/* CONSULTAR PAGAMENTO */}

              <button
                onClick={handleSync}
                disabled={syncing}
                className="payment-button-secondary flex w-full items-center justify-center gap-2 px-4 py-3 font-semibold"
              >

                <RefreshCw
                  size={18}
                  className={syncing ? "animate-spin" : ""}
                />

                {syncing
                  ? "Atualizando..."
                  : "Consultar pagamento"}

              </button>

            </>
          )}

          {/* PAGAMENTO APROVADO */}

          {payment.status === "APPROVED" && (
            <div className="payment-success p-6 text-center">

              <CheckCircle2
                size={48}
                className="mx-auto mb-4"
              />

              <p className="text-lg font-semibold">
                Pagamento confirmado com sucesso!
              </p>

              <p className="payment-text mt-2 text-sm">
                {payment.simulated
                  ? "O pagamento foi aprovado em ambiente de simulação."
                  : "O pagamento do seu pedido foi aprovado."}
              </p>

            </div>
          )}

          {/* NOVA TENTATIVA */}

          {canRetry && (
            <div className="mt-5">

              <p className="payment-text mb-4 text-sm">
                Este pagamento não foi concluído.
                Você pode tentar gerar uma nova tentativa.
              </p>

              <button
                onClick={handleRetryPayment}
                disabled={retrying}
                className="payment-button flex w-full items-center justify-center gap-2 px-4 py-3 font-semibold"
              >

                <RefreshCw
                  size={18}
                  className={retrying ? "animate-spin" : ""}
                />

                {retrying
                  ? "Gerando pagamento..."
                  : "Tentar novamente"}

              </button>

            </div>
          )}

        </section>
      )}

      {/* RETORNO EM CASO DE ERRO */}

      {!payment && error && (
        <button
          onClick={() => navigate("/history")}
          className="payment-button-secondary mt-4 px-5 py-3"
        >
          Voltar ao histórico
        </button>
      )}

    </div>

  </main>
);
}
