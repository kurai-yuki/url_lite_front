import { ArrowLeft, Folder, Pencil } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { Sidebar } from "../../components/Sidebar/Sidebar";
import { LinkCard } from "../../components/LinkCard/LinkCard";
import { CategoryModal } from "../../components/CategoryModal/CategoryModal";

import { useAuth } from "../../hooks/useAuth";
import {
  deleteUserLink,
  getLinksByFilter,
  getUserLinksByUserId,
} from "../../services/link-service";
import {
  getCategoryById,
  updateCategory,
} from "../../services/category-service";

import type { Category } from "../../types/category";

import "./CategoryDetails.css";
import type { Link } from "../../types/link";

export function CategoryDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [category, setCategory] = useState<Category | null>(null);
  const [links, setLinks] = useState<Link[]>([]);
  const [sidebarLinks, setSidebarLinks] = useState<Link[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);

  const loadCategory = useCallback(async () => {
    if (!id || !user) return;

    setLoading(true);
    setError("");

    try {
      const result = await getCategoryById(Number(id));
      const categoryLinks = await getLinksByFilter({ categoryId: Number(id) });

      setCategory(result);
      setLinks(categoryLinks);
    } catch {
      setError("Não foi possível carregar esta categoria.");
    } finally {
      setLoading(false);
    }
  }, [id, user]);

  const loadSidebarLinks = useCallback(async () => {
    if (!user) return;

    try {
      const result = await getUserLinksByUserId(user.id);
      setSidebarLinks(result);
    } catch {
      // Keep the category page usable if the sidebar request fails.
    }
  }, [user]);

  useEffect(() => {
    void loadCategory();
    void loadSidebarLinks();
  }, [loadCategory, loadSidebarLinks]);

  const handleDelete = async (linkId: string) => {
    const confirmed = window.confirm(
      "Tem certeza que deseja excluir este link?",
    );

    if (!confirmed) return;

    try {
      await deleteUserLink(linkId);
      await Promise.all([loadCategory(), loadSidebarLinks()]);
    } catch {
      setError("Não foi possível excluir o link.");
    }
  };

  const handleRename = async (name: string) => {
    if (!category) return;

    const updated = await updateCategory(category.id, name, user.id);

    setCategory((current) =>
      current ? { ...current, ...updated, name } : current,
    );
  };

  if (!user) return null;

  return (
    <div className="home-layout">
      <Sidebar
        username={user.username}
        links={sidebarLinks}
        onDelete={handleDelete}
        onLogout={logout}
      />

      <main className="home-main">
        <div className="home-content category-details-content">
          <button
            type="button"
            className="category-back-button"
            onClick={() => navigate("/")}
          >
            <ArrowLeft size={17} />
            Voltar para categorias
          </button>

          {loading ? (
            <div className="category-details-message">
              Carregando categoria...
            </div>
          ) : error ? (
            <div className="home-error">{error}</div>
          ) : category ? (
            <>
              <header className="category-details-header">
                <div className="category-details-heading">
                  <div className="category-details-icon">
                    <Folder size={25} />
                  </div>

                  <div>
                    <span className="home-eyebrow">Minha categoria</span>
                    <h1>{category.name}</h1>

                    <p>
                      {links.length}{" "}
                      {links.length === 1 ? "link salvo" : "links salvos"}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  className="category-edit-button"
                  onClick={() => setModalOpen(true)}
                >
                  <Pencil size={16} />
                  Editar categoria
                </button>
              </header>

              <section className="category-details-links">
                <div className="category-details-links-header">
                  <h2>Links da categoria</h2>
                  <span className="link-count">{links.length}</span>
                </div>

                {links.length === 0 ? (
                  <div className="category-details-empty">
                    <Folder size={28} />

                    <h3>Nenhum link nesta categoria</h3>

                    <p>Os links associados a esta categoria aparecerão aqui.</p>
                  </div>
                ) : (
                  <div className="home-links-list">
                    {links.map((link) => (
                      <LinkCard
                        key={link.id}
                        link={link}
                        onDelete={handleDelete}
                      />
                    ))}
                  </div>
                )}
              </section>
            </>
          ) : null}
        </div>
      </main>

      {modalOpen && category && (
        <CategoryModal
          initialName={category.name}
          onClose={() => setModalOpen(false)}
          onSave={handleRename}
        />
      )}
    </div>
  );
}
