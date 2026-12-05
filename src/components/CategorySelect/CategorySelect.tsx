import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Folder, Search, X } from "lucide-react";

import type { Category } from "../../types/category";

import "./CategorySelect.css";

interface CategorySelectProps {
  categories: Category[];
  selectedId: string | undefined;
  onChange: (id: string | undefined) => void;
  loading?: boolean;
}

export function CategorySelect({
  categories,
  selectedId,
  onChange,
  loading = false,
}: CategorySelectProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
        setSearch("");
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const selectedCategory =
    categories.find((category) => category.id === selectedId) ?? null;

  const filteredCategories = categories.filter((category) =>
    category.name.toLowerCase().includes(search.toLowerCase()),
  );

  const selectCategory = (categoryId: string) => {
    onChange(categoryId === selectedId ? undefined : categoryId);
    setOpen(false);
    setSearch("");
  };

  return (
    <div className="category-select" ref={containerRef}>
      <label className="category-select-label">Categoria</label>

      <button
        type="button"
        className={`category-select-trigger ${open ? "is-open" : ""}`}
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
        aria-haspopup="listbox"
        disabled={loading}
      >
        <div className="category-select-value">
          <Folder size={17} />

          <span>
            {loading
              ? "Carregando categorias..."
              : selectedCategory
                ? selectedCategory.name
                : "Selecionar categoria"}
          </span>
        </div>

        <ChevronDown
          size={18}
          className={`category-select-chevron ${open ? "rotated" : ""}`}
        />
      </button>

      {open && (
        <div className="category-select-dropdown">
          <div className="category-select-search">
            <Search size={16} />

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar categoria..."
              autoFocus
            />
          </div>

          <div className="category-select-options" role="listbox">
            {filteredCategories.length === 0 ? (
              <div className="category-select-empty">
                {categories.length === 0
                  ? "Nenhuma categoria cadastrada."
                  : "Nenhuma categoria encontrada."}
              </div>
            ) : (
              filteredCategories.map((category) => {
                const selected = category.id === selectedId;

                return (
                  <button
                    type="button"
                    key={category.id}
                    className={`category-select-option ${
                      selected ? "selected" : ""
                    }`}
                    onClick={() => selectCategory(category.id)}
                    role="option"
                    aria-selected={selected}
                  >
                    <span className="category-option-icon">
                      <Folder size={17} />
                    </span>

                    <span className="category-option-name">
                      {category.name}
                    </span>

                    <span className="category-option-check">
                      {selected && <Check size={16} />}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
