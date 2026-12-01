
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Code2, Lock, Mail, User } from "lucide-react";

import {
  registerCustomer,
} from "../../services/customerService";

import "./Register.css";

export default function Register() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");

    if (password.length < 8) {
      setError("A senha deve ter pelo menos 8 caracteres.");
      return;
    }

    if (password !== confirmPassword) {
      setError("As senhas não coincidem.");
      return;
    }

    setLoading(true);

    try {
      await registerCustomer({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
      });

      navigate("/login", {
        replace: true,
        state: {
          message: "Cadastro realizado com sucesso! Faça login para continuar.",
        },
      });
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Não foi possível realizar o cadastro."
      );
    } finally {
      setLoading(false);
    }
  }

 return (
  <main className="register-page flex min-h-screen items-center justify-center px-4 py-10">

    <div className="register-card w-full max-w-lg p-8">

      {/* CABEÇALHO */}

      <div className="mb-8 text-center">

        <div className="register-icon mx-auto mb-4 flex h-14 w-14 items-center justify-center">
          <Code2 size={30} />
        </div>

        <h1 className="register-title text-3xl font-bold">
          ProgammerStore
        </h1>

        <p className="register-description mt-2 text-sm">
          Crie sua conta para começar
        </p>

      </div>

      {/* FORMULÁRIO */}

      <form onSubmit={handleSubmit} className="space-y-5">

        {/* NOME */}

        <div>
          <label
            htmlFor="register-name"
            className="register-label"
          >
            Nome completo
          </label>

          <div className="register-input-container px-3">

            <User
              size={18}
              className="register-input-icon"
            />

            <input
              id="register-name"
              type="text"
              autoComplete="name"
              required
              minLength={2}
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Seu nome"
              className="register-input px-3 py-3"
            />

          </div>
        </div>

        {/* E-MAIL */}

        <div>
          <label
            htmlFor="register-email"
            className="register-label"
          >
            E-mail
          </label>

          <div className="register-input-container px-3">

            <Mail
              size={18}
              className="register-input-icon"
            />

            <input
              id="register-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="seu@email.com"
              className="register-input px-3 py-3"
            />

          </div>
        </div>

        {/* SENHA */}

        <div>
          <label
            htmlFor="register-password"
            className="register-label"
          >
            Senha
          </label>

          <div className="register-input-container px-3">

            <Lock
              size={18}
              className="register-input-icon"
            />

            <input
              id="register-password"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Mínimo de 8 caracteres"
              className="register-input px-3 py-3"
            />

          </div>
        </div>

        {/* CONFIRMAÇÃO DE SENHA */}

        <div>
          <label
            htmlFor="register-confirm-password"
            className="register-label"
          >
            Confirmar senha
          </label>

          <div className="register-input-container px-3">

            <Lock
              size={18}
              className="register-input-icon"
            />

            <input
              id="register-confirm-password"
              type="password"
              autoComplete="new-password"
              required
              value={confirmPassword}
              onChange={(event) =>
                setConfirmPassword(event.target.value)
              }
              placeholder="Digite a senha novamente"
              className="register-input px-3 py-3"
            />

          </div>
        </div>

        {/* MENSAGEM DE ERRO */}

        {error && (
          <div
            role="alert"
            className="register-error p-3 text-sm"
          >
            {error}
          </div>
        )}

        {/* BOTÃO DE CADASTRO */}

        <button
          type="submit"
          disabled={loading}
          className="register-button w-full py-3 font-semibold"
        >
          {loading ? "Cadastrando..." : "Criar conta"}
        </button>

      </form>

      {/* REDIRECIONAMENTO PARA LOGIN */}

      <p className="register-text mt-6 text-center text-sm">

        Já possui uma conta?{" "}

        <Link
          to="/login"
          className="register-link font-medium"
        >
          Entrar
        </Link>

      </p>

    </div>

  </main>
);
}
