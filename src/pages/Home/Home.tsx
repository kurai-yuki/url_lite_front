import { Check, Copy, FolderPlus, Link2, Search } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Sidebar } from "../../components/Sidebar/Sidebar";
import { UrlInput } from "../../components/UrlInput/UrlInput";
import { CategoryModal } from "../../components/CategoryModal/CategoryModal";
import { CategoryCard } from "../../components/CategoryCard/CategoryCard";
import { useAuth } from "../../hooks/useAuth";
import {
  createShortLink,
  deleteUserLink,
  getLinksByFilter,
} from "../../services/link-service";
import {
  createCategory,
  getUserCategories,
  updateCategory,
} from "../../services/category-service";
import type { Category } from "../../types/category";
import "./Home.css";
import "../../components/CategoryCard/CategoryCard.css";
import type { Link } from "../../types/link";
import { CategorySelect } from "../../components/CategorySelect/CategorySelect";

export function Home() {
  const { user, logout } = useAuth();

  const [links, setLinks] = useState<Link[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  const [loadingLinks, setLoadingLinks] = useState(true);
  const [loadingCategories, setLoadingCategories] = useState(true);

  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [createdUrl, setCreatedUrl] = useState("");
  const [copied, setCopied] = useState(false);

  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState<
    string | undefined
  >(undefined);

  const loadLinks = useCallback(async () => {
    if (!user) return;

    setLoadingLinks(true);

    try {
      const result = await getLinksByFilter({ createdBy: user.id });
      setLinks(result);
    } catch {
      setError("Não foi possível carregar seus links.");
    } finally {
      setLoadingLinks(false);
    }
  }, [user]);

  const loadCategories = useCallback(async () => {
    if (!user) return;

    setLoadingCategories(true);

    try {
      const result = await getUserCategories(user.id);
      setCategories(result);
    } catch {
      setError("Não foi possível carregar as categorias.");
    } finally {
      setLoadingCategories(false);
    }
  }, [user]);

  useEffect(() => {
    void loadLinks();
    void loadCategories();
  }, [loadLinks, loadCategories]);

  const handleCreateLink = async (originalUrl: string) => {
    if (!user) return;

    setError("");
    setCreatedUrl("");
    setCopied(false);
    setCreating(true);

    try {
      const response = await createShortLink({
        longLink: originalUrl,
        username: user.username,
        linkCategoryId: selectedCategoryId,
      });

      setCreatedUrl(response.shortLink);
      setLinks((current) => [response, ...current]);
    } catch {
      setError("Não foi possível criar o link.");
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (linkId: string) => {
    if (!user) return;

    const confirmed = window.confirm(
      "Tem certeza que deseja excluir este link?",
    );

    if (!confirmed) return;

    try {
      await deleteUserLink(linkId);

      const updatedLinks = await getLinksByFilter({ createdBy: user.id });
      setLinks(updatedLinks);

      await loadCategories();
      setCreatedUrl("");
    } catch {
      setError("Não foi possível excluir o link.");
    }
  };

  const handleCopy = async () => {
    if (!createdUrl) return;

    try {
      await navigator.clipboard.writeText(createdUrl);
      setCopied(true);

      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setError("Não foi possível copiar o link.");
    }
  };

  const handleSaveCategory = async (name: string) => {
    if (!user) return;

    if (editingCategory) {
      const updated = await updateCategory(editingCategory.id, name, user.id);

      setCategories((current) =>
        current.map((category) =>
          category.id === editingCategory.id
            ? { ...category, ...updated, name }
            : category,
        ),
      );
    } else {
      const created = await createCategory({
        name,
        userId: user.id,
      });

      setCategories((current) => [created, ...current]);
    }

    setEditingCategory(null);
  };

  const openCreateModal = () => {
    setEditingCategory(null);
    setModalOpen(true);
  };

  const openEditModal = (category: Category) => {
    setEditingCategory(category);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingCategory(null);
  };

  const filteredCategories = categories.filter((category) =>
    category.name.toLowerCase().includes(search.trim().toLowerCase()),
  );

  if (!user) return null;

  return (
    <div className="home-layout">
      <Sidebar
        username={user.username}
        links={links}
        onDelete={handleDelete}
        onLogout={logout}
      />

      <main className="home-main">
        <div className="home-content">
          <header className="home-header">
            <div>
              <span className="home-eyebrow">Encurtador de URLs</span>

              <h1>Olá, {user.username}!</h1>

              <p>
                Transforme links longos em URLs simples e fáceis de
                compartilhar.
              </p>
            </div>
          </header>

          <section className="create-section" id="create-link">
            <div className="section-icon">
              <Link2 size={22} />
            </div>

            <div className="create-section-heading">
              <h2>Encurtar um novo link</h2>
              <p>Cole sua URL abaixo para gerar um link curto.</p>
            </div>

            <UrlInput onSubmit={handleCreateLink} loading={creating} />

            <CategorySelect
              categories={categories}
              selectedId={selectedCategoryId}
              onChange={setSelectedCategoryId}
              loading={loadingCategories}
            />

            {error && <div className="home-error">{error}</div>}

            {createdUrl && (
              <div className="created-link">
                <div className="created-link-info">
                  <span>Seu link está pronto</span>

                  <a href={createdUrl} target="_blank" rel="noreferrer">
                    {createdUrl}
                  </a>
                </div>

                <button type="button" onClick={handleCopy}>
                  {copied ? (
                    <>
                      <Check size={17} />
                      Copiado
                    </>
                  ) : (
                    <>
                      <Copy size={17} />
                      Copiar
                    </>
                  )}
                </button>
              </div>
            )}
          </section>

          <section className="categories-section">
            <div className="categories-header">
              <div>
                <h2>Minhas categorias</h2>
                <p>Organize seus links em pastas.</p>
              </div>

              <button
                type="button"
                className="new-category-button"
                onClick={openCreateModal}
              >
                <FolderPlus size={17} />
                <span>Nova categoria</span>
              </button>
            </div>

            <div className="category-search">
              <Search size={18} />

              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Buscar categoria..."
                aria-label="Buscar categoria"
              />
            </div>

            {loadingCategories ? (
              <div className="categories-message">Carregando categorias...</div>
            ) : filteredCategories.length === 0 ? (
              <div className="categories-empty">
                <div className="categories-empty-icon">
                  <Link2 size={24} />
                </div>

                <h3>
                  {search
                    ? "Nenhuma categoria encontrada"
                    : "Suas pastas começam aqui"}
                </h3>

                <p>
                  {search
                    ? "Tente pesquisar usando outro nome."
                    : "Crie uma categoria para organizar seus links."}
                </p>

                {!search && (
                  <button
                    type="button"
                    className="new-category-button"
                    onClick={openCreateModal}
                  >
                    <FolderPlus size={17} />
                    Nova categoria
                  </button>
                )}
              </div>
            ) : (
              <div className="categories-grid">
                {filteredCategories.map((category) => (
                  <CategoryCard
                    key={category.id}
                    category={category}
                    onEdit={openEditModal}
                  />
                ))}
              </div>
            )}

            {!loadingCategories && categories.length > 0 && (
              <p className="categories-summary">
                {filteredCategories.length} de {categories.length}{" "}
                {categories.length === 1 ? "categoria" : "categorias"}
              </p>
            )}
          </section>
        </div>
      </main>

      {modalOpen && (
        <CategoryModal
          initialName={editingCategory?.name ?? ""}
          onClose={closeModal}
          onSave={handleSaveCategory}
        />
      )}
    </div>
  );
}
