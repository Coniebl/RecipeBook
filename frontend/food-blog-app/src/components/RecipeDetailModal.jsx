import React, { useState } from 'react';
import { BsStopwatchFill, BsPersonFill, BsTagFill } from 'react-icons/bs';
import { FaHeart, FaRegHeart, FaTrash, FaEdit, FaCheck } from 'react-icons/fa';
import { IoClose } from 'react-icons/io5';
import foodiePlaceholder from '../assets/cover.png';

export default function RecipeDetailModal({
  recipe,
  onClose,
  onToggleFavorite,
  onEdit,
  onDelete,
  currentUser,
}) {
  const [checkedIngredients, setCheckedIngredients] = useState({});

  if (!recipe) return null;

  const toggleCheck = (idx) => {
    setCheckedIngredients((prev) => ({
      ...prev,
      [idx]: !prev[idx],
    }));
  };

  const ingredients = Array.isArray(recipe.ingredients)
    ? recipe.ingredients
    : typeof recipe.ingredients === 'string'
    ? recipe.ingredients.split('\n').filter(Boolean)
    : [];

  const isOwner =
    currentUser &&
    (currentUser.email === recipe.user_email ||
      currentUser.id === recipe.user_id ||
      currentUser.username === recipe.user_email);

  // Author display tag
  const authorDisplay = recipe.user_email
    ? recipe.user_email.includes('@')
      ? recipe.user_email.split('@')[0]
      : recipe.user_email
    : 'Foodie Chef';

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content recipe-detail-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <button className="close-btn" onClick={onClose} aria-label="Close modal">
          <IoClose />
        </button>

        <div className="detail-hero">
          <img
            src={recipe.cover_image || foodiePlaceholder}
            alt={recipe.title}
            className="detail-img"
            onError={(e) => {
              e.target.src = foodiePlaceholder;
            }}
          />
          <div className="detail-hero-overlay">
            <span className="badge category-badge">
              <BsTagFill /> {recipe.category || 'General'}
            </span>
            <span className="badge time-badge">
              <BsStopwatchFill /> {recipe.time || '30 mins'}
            </span>
          </div>
        </div>

        <div className="detail-body">
          <div className="detail-header">
            <div>
              <h2 className="detail-title">{recipe.title}</h2>
              <p className="detail-author">
                <BsPersonFill /> Shared by <strong>@{authorDisplay}</strong>
              </p>
            </div>

            <div className="detail-actions">
              <button
                className={`fav-action-btn ${recipe.is_favorite ? 'favorited' : ''}`}
                onClick={() => onToggleFavorite(recipe)}
                title={recipe.is_favorite ? 'Remove from favorites' : 'Add to favorites'}
              >
                {recipe.is_favorite ? <FaHeart color="#e63946" /> : <FaRegHeart />}
                <span>{recipe.is_favorite ? 'Favorited' : 'Favorite'}</span>
              </button>

              <button
                className="edit-action-btn"
                onClick={() => onEdit(recipe)}
                title="Edit this recipe"
              >
                <FaEdit /> <span>Edit</span>
              </button>

              <button
                className="delete-action-btn"
                onClick={() => onDelete(recipe)}
                title="Delete this recipe"
              >
                <FaTrash /> <span>Delete</span>
              </button>
            </div>
          </div>

          <div className="detail-columns">
            <div className="ingredients-section">
              <h3>Ingredients ({ingredients.length})</h3>
              <p className="section-hint">Check off ingredients as you prepare them:</p>
              <ul className="ingredient-list">
                {ingredients.map((ing, idx) => (
                  <li
                    key={idx}
                    className={`ingredient-item ${checkedIngredients[idx] ? 'checked' : ''}`}
                    onClick={() => toggleCheck(idx)}
                  >
                    <span className="checkbox">
                      {checkedIngredients[idx] && <FaCheck size={11} />}
                    </span>
                    <span className="ingredient-text">{ing}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="instructions-section">
              <h3>Cooking Instructions</h3>
              <div className="instructions-content">
                {recipe.instructions.split('\n').map((step, idx) => {
                  const trimmed = step.trim();
                  if (!trimmed) return null;
                  return (
                    <div key={idx} className="instruction-step">
                      <div className="step-number">{idx + 1}</div>
                      <div className="step-text">{trimmed.replace(/^\d+[\.\)]\s*/, '')}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
