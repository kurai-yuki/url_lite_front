import { Folder, MoreHorizontal, Pencil } from "lucide-react";
import { useNavigate } from "react-router-dom";

import type { Category } from "../../types/category";
import { useMemo } from "react";

interface CategoryCardProps {
  category: Category;
  onEdit: (category: Category) => void;
}

export function CategoryCard({ category, onEdit }: CategoryCardProps) {
  const navigate = useNavigate();
  const linkCountText = useMemo(() => {
    return category.linkCount === 1 ? "link" : "links";
  }, [category]);

  return (
    <article
      className="category-card"
      role="button"
      tabIndex={0}
      onClick={() => navigate(`/categories/${category.id}`)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          navigate(`/categories/${category.id}`);
        }
      }}
    >
      <div className="category-card-top">
        <div className="category-card-icon">
          <Folder size={25} />
        </div>

        <button
          type="button"
          className="category-card-edit"
          title="Editar categoria"
          aria-label={`Editar ${category.name}`}
          onClick={(event) => {
            event.stopPropagation();
            onEdit(category);
          }}
        >
          <Pencil size={16} />
        </button>
      </div>

      <div className="category-card-info">
        <h3 title={category.name}>{category.name}</h3>

        <p>
          {category.linkCount} {linkCountText}
        </p>
      </div>

      <MoreHorizontal
        className="category-card-more"
        size={19}
        aria-hidden="true"
      />
    </article>
  );
}
