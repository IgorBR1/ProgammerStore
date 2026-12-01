
import {
  ShoppingCart,
  LogOut,
  History,
  Store,
  FolderCode,
  ShieldCheck,
  MessageCircleCode,
} from "lucide-react";

import { NavLink, useNavigate } from "react-router-dom";

import { useAuth } from "../../contexts/AuthContext";
import { useCart } from "../../contexts/CartContext";
import "./Header.css";


export default function Header() {
  const { user, logout } = useAuth();
  const { totalItems } = useCart();
  const navigate = useNavigate();

  const isAdmin = user?.role === "ADMIN";

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }


  return (
    <header className="header">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-1  py-6">

        <button
          onClick={() => navigate("/catalog")}
          className="flex items-center gap-3"
        >
          <div className="rounded-lg --primary flex h-10 w-10 items-center justify-center  text-emerald-400 transition hover:bg-primary-hover">
            <MessageCircleCode size={24} />
          </div>

          <span className="text-xl font-bold --primary transition hover:text-emerald-400">
            ProgammerStore
          </span>
        </button>

        <nav className="flex flex-wrap items-center gap-2">

          <NavLink
            to="/catalog"
            title="Catálogo"
            aria-label="Catálogo"
            className="link flex items-center gap-2 rounded-lg px-3 py-2 text-sm"

          >
            <Store size={18} />
            <span className="hidden sm:inline">
              Catálogo
            </span>
          </NavLink>

          <NavLink
            to="/projects"
            title="Projetos personalizados"
            className="link flex items-center gap-2 rounded-lg px-3 py-2 text-sm"

            aria-label="Projetos personalizados"
          >
            <FolderCode size={18} />
            <span className="hidden sm:inline">
              Projetos
            </span>
          </NavLink>

          <NavLink
            to="/history"
            title="Histórico"
            className="link flex items-center gap-2 rounded-lg px-3 py-2 text-sm"

            aria-label="Histórico"
          >
            <History size={18} />
            <span className="hidden sm:inline">
              Histórico
            </span>
          </NavLink>

          <NavLink
            to="/cart"
       className="link flex items-center gap-2 rounded-lg px-3 py-2 text-sm"

            title="Carrinho"
            aria-label="Carrinho"
          >
            <ShoppingCart size={20} />

            <span className="hidden sm:inline">
              Carrinho
            </span>

            {totalItems > 0 && (
              <span className="cart-badge ml-1 rounded-full bg-green-500 px-2 py-0.5 text-xs font-bold text-white">
                {totalItems}
              </span>
            )}
          </NavLink>

          {isAdmin && (
            <NavLink
              to="/admin"
              className="link flex items-center gap-2 rounded-lg px-3 py-2 text-sm"

              title="Painel administrativo"
              aria-label="Painel administrativo"
            >
              <ShieldCheck size={18} />

              <span className="hidden sm:inline">
                Administração
              </span>
            </NavLink>
          )}
        </nav>

        <div className="flex items-center gap-3">

          <div className="hidden text-right md:block">
            <p className="text-sm text-slate-400">
              Olá, {user?.name}
            </p>

            {isAdmin && (
              <p className="text-xs font-medium text-emerald-400">
                Administrador
              </p>
            )}
          </div>

          <button
            onClick={handleLogout}
            title="Sair"
            aria-label="Sair"
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-300 transition hover:bg-slate-800 hover:text-red-400"
          >
            <LogOut size={18} />
            <span className="hidden sm:inline">
              Sair
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
