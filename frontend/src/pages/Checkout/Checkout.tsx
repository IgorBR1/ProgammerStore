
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
    <main className="min-h-screen bg-slate-950 px-4 py-10 text-white">
      <div className="mx-auto max-w-3xl">
        <button
          onClick={() => navigate("/cart")}
          className="mb-8 flex items-center gap-2 text-sm text-slate-400 hover:text-emerald-400"
        >
          <ArrowLeft size={18} />
          Voltar ao carrinho
        </button>

        <div className="mb-8">
          <div className="mb-3 flex items-center gap-3">
            <ShoppingBag size={28} className="text-emerald-400" />
            <h1 className="text-3xl font-bold">Finalizar pedido</h1>
          </div>

          <p className="text-slate-400">
            Confira os serviços antes de continuar para o pagamento.
          </p>
        </div>

        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="mb-5 text-xl font-semibold">
            Resumo dos serviços
          </h2>

          <div className="space-y-4">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex justify-between gap-4 border-b border-slate-800 pb-4"
              >
                <div>
                  <p className="font-medium">{item.name}</p>
                  <p className="text-sm text-slate-400">
                    Quantidade: {item.quantity}
                  </p>
                </div>

                <p className="font-semibold text-emerald-400">
                  {formatPrice(item.priceCents * item.quantity)}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-6 flex justify-between text-lg">
            <span>Total</span>
            <strong className="text-emerald-400">
              {formatPrice(totalCents)}
            </strong>
          </div>

          {error && (
            <div className="mt-5 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
              {error}
            </div>
          )}

          <form onSubmit={handleCheckout}>
            <button
              type="submit"
              disabled={loading || items.length === 0}
              className="mt-8 flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-500 py-3 font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <CheckCircle2 size={19} />
              {loading ? "Criando pedido..." : "Confirmar pedido"}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
