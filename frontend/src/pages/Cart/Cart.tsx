
import { ArrowLeft, Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { useCart } from "../../contexts/CartContext";
import Header from "../../components/layout/Header";
import "./Cart.css";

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
  <div className="cart-page min-h-screen">
    <Header />

    <main className="px-4 py-10">
      <div className="mx-auto max-w-5xl">

        <button
          onClick={() => navigate("/catalog")}
          className="cart-link mb-8 flex items-center gap-2 text-sm"
        >
          <ArrowLeft size={18} />
          Voltar ao catálogo
        </button>

        <div className="mb-8">
          <div className="mb-3 flex items-center gap-3">
            <ShoppingCart
              className="cart-empty-icon"
              size={28}
            />

            <h1 className="text-3xl font-bold">
              Meu carrinho
            </h1>
          </div>

          <p className="cart-description">
            {totalItems}{" "}
            {totalItems === 1
              ? "item selecionado"
              : "itens selecionados"}
          </p>
        </div>

        {items.length === 0 ? (
          <div className="cart-card p-10 text-center">

            <ShoppingCart
              className="cart-empty-icon mx-auto mb-4"
              size={48}
            />

            <h2 className="cart-title text-xl font-semibold">
              Seu carrinho está vazio
            </h2>

            <p className="cart-text mt-2">
              Explore nosso catálogo e adicione serviços.
            </p>

            <button
              onClick={() => navigate("/catalog")}
              className="cart-button mt-6 px-6 py-3 font-semibold"
            >
              Explorar serviços
            </button>

          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[1fr_320px]">

            {/* SERVIÇOS SELECIONADOS */}

            <section className="space-y-4">
              {items.map((item) => (
                <article
                  key={item.id}
                  className="cart-card p-5"
                >
                  <div className="flex flex-col justify-between gap-5 sm:flex-row">

                    <div className="min-w-0 flex-1">

                      <h2 className="cart-item-title text-lg font-semibold">
                        {item.name}
                      </h2>

                      <p className="cart-text mt-2 text-sm">
                        {item.description}
                      </p>

                      <p className="cart-price mt-3 font-semibold">
                        {formatPrice(item.priceCents)}
                      </p>

                    </div>

                    <div className="flex items-center justify-between gap-5 sm:flex-col sm:items-end">

                      {/* QUANTIDADE */}

                      <div className="flex items-center gap-3">

                        <button
                          onClick={() =>
                            updateQuantity(
                              item.id,
                              item.quantity - 1
                            )
                          }
                          disabled={item.quantity <= 1}
                          aria-label="Diminuir quantidade"
                          className="cart-quantity-button p-2"
                        >
                          <Minus size={16} />
                        </button>

                        <span className="cart-quantity min-w-6 text-center font-semibold">
                          {item.quantity}
                        </span>

                        <button
                          onClick={() =>
                            updateQuantity(
                              item.id,
                              item.quantity + 1
                            )
                          }
                          aria-label="Aumentar quantidade"
                          className="cart-quantity-button p-2"
                        >
                          <Plus size={16} />
                        </button>

                      </div>

                      {/* REMOVER ITEM */}

                      <button
                        onClick={() => removeItem(item.id)}
                        className="cart-remove-button flex items-center gap-2 text-sm"
                      >
                        <Trash2 size={16} />
                        Remover
                      </button>

                    </div>
                  </div>

                  {/* SUBTOTAL */}

                  <div className="cart-divider mt-5 pt-4 text-right">

                    <span className="cart-text text-sm">
                      Subtotal:{" "}
                    </span>

                    <strong className="cart-quantity">
                      {formatPrice(
                        item.priceCents * item.quantity
                      )}
                    </strong>

                  </div>
                </article>
              ))}
            </section>

            {/* RESUMO FINANCEIRO */}

            <aside className="cart-summary h-fit p-6">

              <h2 className="cart-title text-xl font-semibold">
                Resumo do pedido
              </h2>

              <div className="cart-text mt-5 flex justify-between text-sm">
                <span>Quantidade de itens</span>
                <span>{totalItems}</span>
              </div>

              <div className="cart-divider my-5" />

              <div className="flex flex-wrap items-center justify-between gap-3">

                <span className="font-medium">
                  Total
                </span>

                <strong className="cart-total text-xl">
                  {formatPrice(totalCents)}
                </strong>

              </div>

              <button
                onClick={() => navigate("/checkout")}
                className="cart-button mt-6 w-full px-3 py-3 font-semibold"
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