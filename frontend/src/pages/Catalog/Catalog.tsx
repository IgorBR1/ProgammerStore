
import { useEffect, useState } from "react";
import { Code2, RefreshCw } from "lucide-react";

import Header from "../../components/layout/Header";
import { getServices, type Service } from "../../services/serviceService";
import { useCart } from "../../contexts/CartContext";

export default function Catalog() {
  const { addItem } = useCart();

  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadServices() {
    try {
      setLoading(true);
      setError("");

      const data = await getServices();
      setServices(data);
    } catch {
      setError("Não foi possível carregar os serviços. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadServices();
  }, []);

  function formatPrice(priceCents: number) {
    return (priceCents / 100).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Header />

      <main className="mx-auto max-w-7xl px-4 py-10">
        <section className="mb-10">
          <p className="mb-2 font-medium text-emerald-400">
            NOSSOS SERVIÇOS
          </p>

          <h2 className="text-3xl font-bold sm:text-4xl">
            Encontre a solução ideal para seu projeto
          </h2>

          <p className="mt-3 max-w-2xl text-slate-400">
            Explore nossos serviços de desenvolvimento e escolha
            aqueles que atendem às necessidades do seu projeto.
          </p>
        </section>

        {loading && (
          <div className="py-20 text-center text-slate-400">
            Carregando serviços...
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-5 text-center">
            <p className="mb-4 text-red-400">{error}</p>

            <button
              onClick={loadServices}
              className="inline-flex items-center gap-2 rounded-lg bg-red-500/20 px-4 py-2 text-sm text-red-300 hover:bg-red-500/30"
            >
              <RefreshCw size={16} />
              Tentar novamente
            </button>
          </div>
        )}

        {!loading && !error && services.length === 0 && (
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-10 text-center">
            <Code2 size={40} className="mx-auto mb-4 text-slate-600" />

            <h3 className="text-xl font-semibold">
              Nenhum serviço disponível
            </h3>

            <p className="mt-2 text-slate-400">
              Volte mais tarde para conferir nossas opções.
            </p>
          </div>
        )}

        {!loading && !error && services.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <article
                key={service.id}
                className="flex flex-col rounded-2xl border border-slate-800 bg-slate-900 p-6 transition hover:-translate-y-1 hover:border-emerald-500/50"
              >
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
                  <Code2 size={25} />
                </div>

                <h3 className="text-xl font-semibold">
                  {service.name}
                </h3>

                <p className="mt-3 flex-1 text-sm leading-6 text-slate-400">
                  {service.description}
                </p>

                <div className="mt-6 border-t border-slate-800 pt-5">
                  <p className="text-sm text-slate-500">
                    Investimento
                  </p>

                  <p className="mt-1 text-2xl font-bold text-emerald-400">
                    {formatPrice(service.priceCents)}
                  </p>

                  <button
                    onClick={() => addItem(service)}
                    className="mt-5 w-full rounded-lg bg-emerald-500 py-3 font-semibold text-slate-950 transition hover:bg-emerald-400"
                  >
                    Adicionar ao carrinho
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
