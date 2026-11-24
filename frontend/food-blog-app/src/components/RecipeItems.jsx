import React from 'react';
import { BsStopwatchFill } from 'react-icons/bs';
import { FaHeart, FaRegHeart, FaTrash, FaEdit, FaUtensils, FaLock } from 'react-icons/fa';
import foodiePlaceholder from '../assets/cover.png';

export default function RecipeItems({
  recipes = [],
  isAuthenticated = false,
  onSelectRecipe,
  onToggleFavorite,
  onEditRecipe,
  onDeleteRecipe,
  loading = false,
  onResetFilters,
}) {
  if (loading) {
    return (
      <div className="card-container">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="card card-skeleton">
            <div className="skeleton-img"></div>
            <div className="skeleton-body">
              <div className="skeleton-line title"></div>
              <div className="skeleton-line sub"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (recipes.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon">
          <FaUtensils />
        </div>
        <h3>No Recipes Found</h3>
        <p>No dishes match your current filter or search criteria.</p>
        {onResetFilters && (
          <button className="reset-btn" onClick={onResetFilters}>
            Show All Recipes
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="card-container">
      {recipes.map((recipe) => {
        const coverSrc = recipe.cover_image || foodiePlaceholder;
        return (
          <div
            key={recipe.id}
            className={`card ${!isAuthenticated ? 'locked-card' : ''}`}
            onClick={() => onSelectRecipe && onSelectRecipe(recipe)}
          >
            <div className="card-image-wrapper">
              <img
                src={coverSrc}
                alt={recipe.title}
                className="card-image"
                loading="lazy"
                onError={(e) => {
                  e.target.src = foodiePlaceholder;
                }}
              />
              <span className="card-category-badge">
                {recipe.category || 'Food'}
              </span>

              {!isAuthenticated && (
                <div className="card-lock-badge">
                  <FaLock size={10} /> Locked
                </div>
              )}

              <button
                className={`card-heart-btn ${recipe.is_favorite ? 'favorited' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleFavorite && onToggleFavorite(recipe);
                }}
                title={
                  !isAuthenticated
                    ? 'Sign in to add to favorites'
                    : recipe.is_favorite
                    ? 'Remove favorite'
                    : 'Add to favorites'
                }
                aria-label="Toggle favorite"
              >
                {recipe.is_favorite ? (
                  <FaHeart color="#e63946" />
                ) : (
                  <FaRegHeart color="#555" />
                )}
              </button>
            </div>

            <div className="card-body">
              <h3 className="card-title" title={recipe.title}>
                {recipe.title}
              </h3>

              <div className="card-meta">
                <span className="card-timer">
                  <BsStopwatchFill /> {recipe.time || '30 mins'}
                </span>
                {Array.isArray(recipe.ingredients) && (
                  <span className="card-ing-count">
                    {recipe.ingredients.length} ingredients
                  </span>
                )}
              </div>

              <div className="card-footer">
                <button
                  className="card-view-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectRecipe && onSelectRecipe(recipe);
                  }}
                >
                  {!isAuthenticated ? (
                    <>
                      <FaLock size={11} /> View Recipe
                    </>
                  ) : (
                    'View Recipe'
                  )}
                </button>

                {isAuthenticated && (
                  <div className="card-action-icons">
                    <button
                      className="icon-action-btn edit"
                      onClick={(e) => {
                        e.stopPropagation();
                        onEditRecipe && onEditRecipe(recipe);
                      }}
                      title="Edit Recipe"
                    >
                      <FaEdit />
                    </button>
                    <button
                      className="icon-action-btn delete"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteRecipe && onDeleteRecipe(recipe);
                      }}
                      title="Delete Recipe"
                    >
                      <FaTrash />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
