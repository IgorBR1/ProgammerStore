
import { useState, type FormEvent } from "react";
import { ArrowLeft, CheckCircle2, ShoppingBag } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { useCart } from "../../contexts/CartContext";
import { createOrder } from "../../services/orderService";
import "./Checkout.css";


export default function Checkout() {
  const { items, totalCents, clearCart } = useCart();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function formatPrice(priceCents: number) {
    return (priceCents / 100).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  }

  async function handleCheckout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (items.length === 0) {
      setError("Seu carrinho está vazio.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const order = await createOrder(
        items.map((item) => ({
          serviceId: item.id,
          quantity: item.quantity,
        }))
      );

      clearCart();

      navigate("/payment", {
        state: { order },
      });
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        "Não foi possível criar o pedido. Tente novamente."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
  <main className="checkout-page min-h-screen px-4 py-10">

    <div className="mx-auto max-w-3xl">

      <button
        onClick={() => navigate("/cart")}
        className="checkout-link mb-8 flex items-center gap-2 text-sm"
      >
        <ArrowLeft size={18} />
        Voltar ao carrinho
      </button>

      {/* CABEÇALHO */}

      <div className="mb-8">

        <div className="mb-3 flex items-center gap-3">

          <ShoppingBag
            size={28}
            className="checkout-icon"
          />

          <h1 className="text-3xl font-bold">
            Finalizar pedido
          </h1>

        </div>

        <p className="checkout-description">
          Confira os serviços antes de continuar para o pagamento.
        </p>

      </div>

      {/* RESUMO DOS SERVIÇOS */}

      <section className="checkout-card p-6">

        <h2 className="checkout-title mb-5 text-xl font-semibold">
          Resumo dos serviços
        </h2>

        <div className="space-y-4">

          {items.map((item) => (
            <div
              key={item.id}
              className="checkout-item flex flex-wrap justify-between gap-4 pb-4"
            >

              <div className="min-w-0 flex-1">

                <p className="checkout-item-name font-medium">
                  {item.name}
                </p>

                <p className="checkout-quantity mt-1 text-sm">
                  Quantidade: {item.quantity}
                </p>

              </div>

              <p className="checkout-price font-semibold">
                {formatPrice(
                  item.priceCents * item.quantity
                )}
              </p>

            </div>
          ))}

        </div>

        {/* VALOR TOTAL */}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">

          <span className="text-lg font-medium">
            Total
          </span>

          <strong className="checkout-total text-2xl">
            {formatPrice(totalCents)}
          </strong>

        </div>

        {/* MENSAGEM DE ERRO */}

        {error && (
          <div
            role="alert"
            className="checkout-error mt-5 p-3 text-sm"
          >
            {error}
          </div>
        )}

        {/* CONFIRMAÇÃO DO PEDIDO */}

        <form onSubmit={handleCheckout}>

          <button
            type="submit"
            disabled={loading || items.length === 0}
            className="checkout-button mt-8 flex w-full items-center justify-center gap-2 px-4 py-3 font-semibold"
          >

            <CheckCircle2 size={19} />

            {loading
              ? "Criando pedido..."
              : "Confirmar pedido"}

          </button>

        </form>

      </section>

    </div>

  </main>
);
}
