
import { useEffect, useState } from "react";
import { Code2 } from "lucide-react";

import Header from "../../components/layout/Header";
import { getServices, type Service } from "../../services/serviceService";
import { useCart } from "../../contexts/CartContext";
import "./Catalog.css";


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
    <div className="min-h-screen catalog-page bg-slate-950 text-slate-300">
      <Header />

      <main className="mx-auto max-w-7xl px-4 py-10">
        <section className="mb-10">
          <p className="mb-4 text-xl font-bold catalog-title">
            NOSSOS SERVIÇOS
          </p>

          <h2 className="catalog-subtitle text-3xl font-bold text-slate-100 sm:text-4xl">
            Encontre a solução ideal para seu projeto
          </h2>

          <p className="catalog-title mt-2  ">
            Explore nossos serviços de desenvolvimento e escolha
            aqueles que atendem às necessidades do seu projeto.
          </p>
        </section>

       {!loading && !error && services.length > 0 && (
  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
    {services.map((service, index) => (
      <article
        key={service.id}
        className="catalog-service-card flex flex-col p-6 border rounded-lg shadow-md transition hover:shadow-lg"
      >
        <div className="mb-5 flex items-center justify-between">
          <div className="catalog-icon flex h-12 w-12 items-center justify-center rounded-lg bg-primary text-green-800 transition hover:bg-primary-hover">
            <Code2 size={30} />
          </div>

          <span className="catalog-service-index">
            Serviço  {String(index + 1).padStart(2, "0")}
          </span>
        </div>

        <h3 className="catalog-title text-xl font-semibold">
          {service.name}
        </h3>

        <p className="catalog-description mt-3 flex-1 text-sm leading-6">
          {service.description}
        </p>

        <div className="catalog-service-footer mt-6 pt-5">
          <p className="catalog-label">
            INVESTIMENTO
          </p>

          <p className="catalog-service-price mt-1 text-2xl font-bold">
            {formatPrice(service.priceCents)}
          </p>

          <button
            onClick={() => addItem(service)}
            className="catalog-add-to-cart mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-green-800 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-green-600"
          >
            + Adicionar ao carrinho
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
