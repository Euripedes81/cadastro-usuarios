
import { useState, type ChangeEvent, type SubmitEvent } from "react";

import type { User, UpdateUserRequest } from "../types/user.types";

interface UserFormProps {
  user: User;
  onCancel: () => void;
  onSubmit: (user: UpdateUserRequest) => Promise<void>;
}

type UserFormErrors = {
  nome?: string;
  email?: string;
  perfil?: string;
};

export function UserForm({ user, onCancel, onSubmit }: UserFormProps) {
  const [nome, setNome] = useState(user.nome);
  const [email, setEmail] = useState(user.email);
  const [senha, setSenha] = useState("");
  const [inativo, setInativo] = useState(user.inativo);
  const [perfilId, setPerfilId] = useState(user.perfil.id);

  const [errors, setErrors] = useState<UserFormErrors>({});
  const [saving, setSaving] = useState(false);

  function validate(): boolean {
    const newErrors: UserFormErrors = {};

    if (!nome.trim()) {
      newErrors.nome = "O nome é obrigatório.";
    }

    if (!email.trim()) {
      newErrors.email = "O e-mail é obrigatório.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = "Informe um e-mail válido.";
    }

    if (!perfilId) {
      newErrors.perfil = "Selecione um perfil.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!validate()) {
      return;
    }

    const payload: UpdateUserRequest = {
      nome: nome.trim(),
      email: email.trim(),
      perfil: {
        id: perfilId,
      },
      inativo,
    };

    if (senha.trim()) {
      payload.senha = senha;
    }

    setSaving(true);

    try {
      await onSubmit(payload);
    } catch {
      // O erro já é tratado pela página.
      // Mantemos o formulário aberto para permitir nova tentativa.
    } finally {
      setSaving(false);
    }
  }

  function handleNomeChange(event: ChangeEvent<HTMLInputElement>) {
    const value = event.target.value;

    setNome(value);

    if (errors.nome) {
      setErrors((prev) => ({
        ...prev,
        nome: undefined,
      }));
    }
  }

  function handleEmailChange(event: ChangeEvent<HTMLInputElement>) {
    const value = event.target.value;

    setEmail(value);

    if (errors.email) {
      setErrors((prev) => ({
        ...prev,
        email: undefined,
      }));
    }
  }

  function handleSenhaChange(event: ChangeEvent<HTMLInputElement>) {
    setSenha(event.target.value);
  }

  function handlePerfilChange(event: ChangeEvent<HTMLSelectElement>) {
    const value = Number(event.target.value);

    setPerfilId(value);

    if (errors.perfil) {
      setErrors((prev) => ({
        ...prev,
        perfil: undefined,
      }));
    }
  }

  function handleStatusChange(event: ChangeEvent<HTMLInputElement>) {
    setInativo(!event.target.checked);
  }

  return (
    <form className="user-form" onSubmit={handleSubmit} noValidate>
      <div className="user-form-fields">

        <div className="form-field">
          <label htmlFor="nome">
            Nome
          </label>

          <input
            id="nome"
            name="nome"
            type="text"
            value={nome}
            onChange={handleNomeChange}
            placeholder="Digite o nome"
            autoComplete="name"
            aria-invalid={Boolean(errors.nome)}
            aria-describedby={errors.nome ? "nome-error" : undefined}
            disabled={saving}
          />

          {errors.nome && (
            <span
              id="nome-error"
              className="form-error"
              role="alert"
            >
              {errors.nome}
            </span>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="email">
            E-mail
          </label>

          <input
            id="email"
            name="email"
            type="email"
            value={email}
            onChange={handleEmailChange}
            placeholder="Digite o e-mail"
            autoComplete="email"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "email-error" : undefined}
            disabled={saving}
          />

          {errors.email && (
            <span
              id="email-error"
              className="form-error"
              role="alert"
            >
              {errors.email}
            </span>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="senha">
            Nova senha
          </label>

          <input
            id="senha"
            name="senha"
            type="password"
            value={senha}
            onChange={handleSenhaChange}
            placeholder="Deixe em branco para não alterar"
            autoComplete="new-password"
            disabled={saving}
          />

          <span className="form-hint">
            Preencha somente se desejar alterar a senha.
          </span>
        </div>

        <div className="form-field">
          <label htmlFor="perfil">
            Perfil
          </label>

          <select
            id="perfil"
            name="perfil"
            value={perfilId}
            onChange={handlePerfilChange}
            aria-invalid={Boolean(errors.perfil)}
            aria-describedby={errors.perfil ? "perfil-error" : undefined}
            disabled={saving}
          >
            <option value={1}>Administrador</option>
            <option value={2}>Usuário</option>
          </select>

          {errors.perfil && (
            <span
              id="perfil-error"
              className="form-error"
              role="alert"
            >
              {errors.perfil}
            </span>
          )}
        </div>

        <div className="form-field-status">
          <label className="status-toggle" htmlFor="status">
            <input
              id="status"
              name="status"
              type="checkbox"
              checked={!inativo}
              onChange={handleStatusChange}
              disabled={saving}
            />

            <span className="status-toggle-track" aria-hidden="true" />

            <span className="status-toggle-label">
              Conta ativa
            </span>
          </label>
        </div>

      </div>

      <div className="user-form-actions">

        <button
          type="button"
          className="button-secondary"
          onClick={onCancel}
          disabled={saving}
        >
          Cancelar
        </button>

        <button
          type="submit"
          className="button-primary"
          disabled={saving}
        >
          {saving ? "Salvando..." : "Salvar alterações"}
        </button>

      </div>
    </form>
  );
}
