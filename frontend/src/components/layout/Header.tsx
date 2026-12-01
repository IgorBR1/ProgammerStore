
import {
  ShoppingCart,
  LogOut,
  Code2,
  History,
  Store,
  FolderCode,
  ShieldCheck,
} from "lucide-react";

import { NavLink, useNavigate } from "react-router-dom";

import { useAuth } from "../../contexts/AuthContext";
import { useCart } from "../../contexts/CartContext";

export default function Header() {
  const { user, logout } = useAuth();
  const { totalItems } = useCart();
  const navigate = useNavigate();

  const isAdmin = user?.role === "ADMIN";

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition ${
      isActive
        ? "bg-slate-800 text-emerald-400"
        : "text-slate-300 hover:bg-slate-800 hover:text-emerald-400"
    }`;

  return (
    <header className="border-b border-slate-800 bg-slate-900">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4">

        {/* Logo */}
        <button
          onClick={() => navigate("/catalog")}
          className="flex items-center gap-3"
        >
          <div className="rounded-lg bg-emerald-500 p-2 text-slate-950">
            <Code2 size={24} />
          </div>

          <span className="text-xl font-bold text-white">
            ProgammerStore
          </span>
        </button>

        {/* Navegação */}
        <nav className="flex flex-wrap items-center gap-2">

          <NavLink
            to="/catalog"
            className={linkClass}
            title="Catálogo"
            aria-label="Catálogo"
          >
            <Store size={18} />
            <span className="hidden sm:inline">
              Catálogo
            </span>
          </NavLink>

          <NavLink
            to="/projects"
            className={linkClass}
            title="Projetos personalizados"
            aria-label="Projetos personalizados"
          >
            <FolderCode size={18} />
            <span className="hidden sm:inline">
              Projetos
            </span>
          </NavLink>

          <NavLink
            to="/history"
            className={linkClass}
            title="Histórico"
            aria-label="Histórico"
          >
            <History size={18} />
            <span className="hidden sm:inline">
              Histórico
            </span>
          </NavLink>

          <NavLink
            to="/cart"
            className={({ isActive }) =>
              `${linkClass({ isActive })} relative`
            }
            title="Carrinho"
            aria-label="Carrinho"
          >
            <ShoppingCart size={20} />

            <span className="hidden sm:inline">
              Carrinho
            </span>

            {totalItems > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-emerald-500 px-1 text-xs font-bold text-slate-950">
                {totalItems}
              </span>
            )}
          </NavLink>

          {/* Acesso exclusivo do administrador */}
          {isAdmin && (
            <NavLink
              to="/admin"
              className={linkClass}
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

        {/* Usuário e logout */}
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
