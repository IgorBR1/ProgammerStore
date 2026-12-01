
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Code2, Lock, Mail, MessageCircleCode } from "lucide-react";
import "./Login.css";
import { useAuth } from "../../contexts/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      await login({ email, password });
      navigate("/catalog", { replace: true });
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        "Não foi possível realizar o login."
      );
    } finally {
      setLoading(false);
    }
  }
return (
  <main className="login-page flex min-h-screen items-center justify-center px-4 py-10">

    <div className="login-card w-full max-w-2xl p-6 sm:p-12 rounded-lg shadow-md">
  
        <div className="mb-8 text-center">

         <div className="login-logo mx-auto mb-4 flex h-14 w-14 items-center justify-center">
          <MessageCircleCode size={30} />
        </div>

        <h1 className="login-title text-5xl font-bold">
          ProgammerStore
        </h1>

        <p className="login-description mt-2 text-sm">
          Entre na sua conta para continuar
        </p>

      </div>

      <form onSubmit={handleSubmit} className="space-y-5">

        <div>
          <label htmlFor="email" className="login-label">
            E-mail
          </label>

          <div className="login-input flex items-center px-3">
            <Mail size={18} />

            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="seu@email.com"
            />
          </div>
        </div>

        <div>
          <label htmlFor="password" className="login-label">
            Senha
          </label>

          <div className="login-input flex items-center px-3">
            <Lock size={18} />

            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Digite sua senha"
            />
          </div>
        </div>

        {error && (
          <div className="login-error">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="login-button w-full py-3"
        >
          {loading ? "Entrando..." : "Entrar"}
        </button>

      </form>

      <p className="login-description mt-6 text-center text-sm">
        Ainda não possui conta?{" "}

        <Link to="/register" className="login-link">
          Cadastre-se
        </Link>
      </p>

    </div>
  </main>
);
}
