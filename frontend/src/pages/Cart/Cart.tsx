
import { ArrowLeft, Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { useCart } from "../../contexts/CartContext";
import Header from "../../components/layout/Header";

export default function Cart() {
  const {
    items,
    totalItems,
    totalCents,
    removeItem,
    updateQuantity,
  } = useCart();

  const navigate = useNavigate();

  function formatPrice(priceCents: number) {
    return (priceCents / 100).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">
          <Header />
    <main className="min-h-screen bg-slate-950 px-4 py-10 text-white">
        
      <div className="mx-auto max-w-5xl">
        <button
          onClick={() => navigate("/catalog")}
          className="mb-8 flex items-center gap-2 text-sm text-slate-400 transition hover:text-emerald-400"
        >
          <ArrowLeft size={18} />
          Voltar ao catálogo
        </button>

        <div className="mb-8">
          <div className="mb-3 flex items-center gap-3">
            <ShoppingCart className="text-emerald-400" size={28} />
            <h1 className="text-3xl font-bold">Meu carrinho</h1>
          </div>

          <p className="text-slate-400">
            {totalItems} {totalItems === 1 ? "item selecionado" : "itens selecionados"}
          </p>
        </div>

        {items.length === 0 ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-10 text-center">
            <ShoppingCart className="mx-auto mb-4 text-slate-600" size={48} />

            <h2 className="text-xl font-semibold">
              Seu carrinho está vazio
            </h2>

            <p className="mt-2 text-slate-400">
              Explore nosso catálogo e adicione serviços.
            </p>

            <button
              onClick={() => navigate("/catalog")}
              className="mt-6 rounded-lg bg-emerald-500 px-6 py-3 font-semibold text-slate-950 hover:bg-emerald-400"
            >
              Explorar serviços
            </button>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
            <section className="space-y-4">
              {items.map((item) => (
                <article
                  key={item.id}
                  className="rounded-xl border border-slate-800 bg-slate-900 p-5"
                >
                  <div className="flex flex-col justify-between gap-5 sm:flex-row">
                    <div className="flex-1">
                      <h2 className="text-lg font-semibold">
                        {item.name}
                      </h2>

                      <p className="mt-2 text-sm text-slate-400">
                        {item.description}
                      </p>

                      <p className="mt-3 font-semibold text-emerald-400">
                        {formatPrice(item.priceCents)}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-5 sm:flex-col sm:items-end">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() =>
                            updateQuantity(item.id, item.quantity - 1)
                          }
                          disabled={item.quantity <= 1}
                          className="rounded-lg border border-slate-700 p-2 hover:bg-slate-800 disabled:opacity-30"
                        >
                          <Minus size={16} />
                        </button>

                        <span className="min-w-6 text-center font-semibold">
                          {item.quantity}
                        </span>

                        <button
                          onClick={() =>
                            updateQuantity(item.id, item.quantity + 1)
                          }
                          className="rounded-lg border border-slate-700 p-2 hover:bg-slate-800"
                        >
                          <Plus size={16} />
                        </button>
                      </div>

                      <button
                        onClick={() => removeItem(item.id)}
                        className="flex items-center gap-2 text-sm text-red-400 hover:text-red-300"
                      >
                        <Trash2 size={16} />
                        Remover
                      </button>
                    </div>
                  </div>

                  <div className="mt-5 border-t border-slate-800 pt-4 text-right">
                    <span className="text-sm text-slate-400">
                      Subtotal:{" "}
                    </span>

                    <strong className="text-white">
                      {formatPrice(item.priceCents * item.quantity)}
                    </strong>
                  </div>
                </article>
              ))}
            </section>

            <aside className="h-fit rounded-xl border border-slate-800 bg-slate-900 p-6">
              <h2 className="text-xl font-semibold">
                Resumo do pedido
              </h2>

              <div className="mt-5 flex justify-between text-sm text-slate-400">
                <span>Quantidade de itens</span>
                <span>{totalItems}</span>
              </div>

              <div className="my-5 border-t border-slate-800" />

              <div className="flex justify-between gap-3">
                <span className="font-medium">Total</span>

                <strong className="text-xl text-emerald-400">
                  {formatPrice(totalCents)}
                </strong>
              </div>

              <button
                onClick={() => navigate("/checkout")}
                className="mt-6 w-full rounded-lg bg-emerald-500 py-3 font-semibold text-slate-950 transition hover:bg-emerald-400"
              >
                Continuar para checkout
              </button>
            </aside>
          </div>
        )}
      </div>
    </main>
      </div>
  );
}
