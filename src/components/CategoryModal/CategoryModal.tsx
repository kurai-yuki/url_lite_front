import { useEffect, useState } from "react";
import { Folder, X } from "lucide-react";
import { isAxiosError } from "axios";
import "./CategoryModal.css";

interface CategoryModalProps {
  initialName?: string;
  onClose: () => void;
  onSave: (name: string) => Promise<void>;
}

export function CategoryModal({
  initialName = "",
  onClose,
  onSave,
}: CategoryModalProps) {
  const [name, setName] = useState(initialName);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setName(initialName);
  }, [initialName]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedName = name.trim();

    if (!trimmedName) {
      setError("Informe um nome para a categoria.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      await onSave(trimmedName);
      onClose();
    } catch (error: unknown) {
      if (isAxiosError(error)) {
        setError(error.response?.data.message);
        return;
      }

      setError("Não foi possível salvar a categoria.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="category-modal-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) {
          onClose();
        }
      }}
    >
      <section
        className="category-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="category-modal-title"
      >
        <header className="category-modal-header">
          <div className="category-modal-icon">
            <Folder size={21} />
          </div>

          <button
            type="button"
            className="category-modal-close"
            onClick={onClose}
            disabled={saving}
            aria-label="Fechar"
          >
            <X size={19} />
          </button>
        </header>

        <h2 id="category-modal-title">
          {initialName ? "Editar categoria" : "Nova categoria"}
        </h2>

        <p className="category-modal-description">
          {initialName
            ? "Altere o nome da sua categoria."
            : "Organize seus links criando uma nova categoria."}
        </p>

        <form onSubmit={handleSubmit}>
          <label htmlFor="category-name">Nome da categoria</label>

          <input
            id="category-name"
            autoFocus
            maxLength={60}
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Ex.: Mangás, Estudos, Trabalho..."
            disabled={saving}
          />

          {error && <p className="category-modal-error">{error}</p>}

          <footer className="category-modal-actions">
            <button
              type="button"
              className="category-button category-button-secondary"
              onClick={onClose}
              disabled={saving}
            >
              Cancelar
            </button>

            <button
              type="submit"
              className="category-button category-button-primary"
              disabled={saving}
            >
              {saving ? "Salvando..." : "Salvar"}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}
