import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { recipeService, processImageFile, authService } from '../supabaseClient';
import {
  FaArrowLeft,
  FaUpload,
  FaPlus,
  FaTrash,
  FaImage,
  FaClock,
  FaListUl,
  FaCheck,
  FaUtensils,
  FaRegLightbulb,
} from 'react-icons/fa';
import foodiePlaceholder from '../assets/cover.png';
import CustomDropdown from '../components/CustomDropdown';

const CATEGORY_OPTIONS = [
  { value: 'Breakfast', label: 'Breakfast' },
  { value: 'Lunch', label: 'Lunch' },
  { value: 'Dinner', label: 'Dinner' },
  { value: 'Dessert', label: 'Dessert' },
  { value: 'Snacks', label: 'Snacks' },
  { value: 'Drinks', label: 'Drinks' },
  { value: 'Vegetarian', label: 'Vegetarian' },
  { value: 'General', label: 'General' },
];

const QUICK_TIMES = ['15 mins', '25 mins', '35 mins', '45 mins', '1 hour', '1 hr 30 mins'];

const SAMPLE_IMAGES = [
  { label: 'Pasta', url: 'https://images.unsplash.com/photo-1621996346565-e3d5d628178e?w=800&auto=format&fit=crop&q=80' },
  { label: 'Pizza', url: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&auto=format&fit=crop&q=80' },
  { label: 'Salad', url: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=800&auto=format&fit=crop&q=80' },
  { label: 'Dessert', url: 'https://images.unsplash.com/photo-1587314168485-3236d6710814?w=800&auto=format&fit=crop&q=80' },
];

export const AddFoodRecipe = () => {
  const { id } = useParams(); // If editing
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [time, setTime] = useState('30 mins');
  const [category, setCategory] = useState('Dinner');
  const [instructions, setInstructions] = useState('');
  const [ingredients, setIngredients] = useState(['']);
  const [coverImage, setCoverImage] = useState('');
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [imageTab, setImageTab] = useState('file'); // 'file' | 'url' | 'samples'

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (!authService.isAuthenticated()) {
      alert('Please sign in to share or edit recipes.');
      navigate('/');
      return;
    }
  }, [navigate]);

  // If in edit mode, fetch recipe details
  useEffect(() => {
    if (id) {
      setFetching(true);
      recipeService
        .getById(id)
        .then((recipe) => {
          if (recipe) {
            setTitle(recipe.title || '');
            setTime(recipe.time || '30 mins');
            setCategory(recipe.category || 'Dinner');
            setInstructions(recipe.instructions || '');
            setCoverImage(recipe.cover_image || '');
            if (Array.isArray(recipe.ingredients) && recipe.ingredients.length > 0) {
              setIngredients(recipe.ingredients);
            } else if (typeof recipe.ingredients === 'string') {
              setIngredients(recipe.ingredients.split('\n').filter(Boolean));
            }
          }
        })
        .catch((err) => {
          setError('Failed to load recipe: ' + err.message);
        })
        .finally(() => setFetching(false));
    }
  }, [id]);

  // Handle single ingredient change
  const handleIngredientChange = (index, value) => {
    const updated = [...ingredients];
    updated[index] = value;
    setIngredients(updated);
  };

  // Add new empty ingredient field
  const addIngredientField = () => {
    setIngredients([...ingredients, '']);
  };

  // Remove ingredient field
  const removeIngredientField = (index) => {
    if (ingredients.length === 1) {
      setIngredients(['']);
      return;
    }
    const updated = ingredients.filter((_, idx) => idx !== index);
    setIngredients(updated);
  };

  // Handle image file selection
  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (PNG, JPG, WebP, etc.).');
      return;
    }

    try {
      const base64Data = await processImageFile(file);
      setCoverImage(base64Data);
      setError('');
    } catch (err) {
      setError('Error reading image file: ' + err.message);
    }
  };

  // Handle apply image URL
  const handleApplyImageUrl = () => {
    if (imageUrlInput.trim()) {
      setCoverImage(imageUrlInput.trim());
      setImageUrlInput('');
    }
  };

  // Submit Handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!title.trim()) {
      setError('Recipe title is required.');
      return;
    }

    if (!instructions.trim()) {
      setError('Cooking instructions are required.');
      return;
    }

    const filteredIngredients = ingredients.filter((i) => i.trim() !== '');
    if (filteredIngredients.length === 0) {
      setError('Please add at least one ingredient.');
      return;
    }

    setLoading(true);

    try {
      const currentUser = authService.getCurrentUser();
      const userEmail = currentUser?.username || currentUser?.email || 'foodie_chef';
      const userId = currentUser?.id || null;

      const payload = {
        title: title.trim(),
        time: time.trim() || '30 mins',
        category: category || 'General',
        ingredients: filteredIngredients,
        instructions: instructions.trim(),
        cover_image: coverImage || null,
        user_email: userEmail,
        user_id: userId,
      };

      if (id) {
        // Edit mode
        await recipeService.update(id, payload);
        setSuccess('Recipe updated successfully!');
      } else {
        // Create mode
        await recipeService.create(payload);
        setSuccess('Recipe published successfully!');
      }

      setTimeout(() => {
        navigate('/');
      }, 1000);
    } catch (err) {
      setError(err.message || 'Failed to save recipe. Please check your Supabase connection.');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="form-page-container">
        <div className="loading-card">
          <FaUtensils className="spinning-icon" />
          <p>Loading recipe...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="form-page-container">
      <div className="form-card-wrapper">
        <div className="form-header-bar">
          <Link to="/" className="back-link">
            <FaArrowLeft /> Back to Recipes
          </Link>
          <h2>{id ? 'Edit Recipe' : 'Share a New Recipe'}</h2>
          <p className="subtitle">
            {id
              ? 'Update the delicious details of your culinary creation.'
              : 'Add your favorite dishes, secret ingredients, and cooking steps to FoodieLog.'}
          </p>
        </div>

        {error && <div className="alert-banner error">{error}</div>}
        {success && <div className="alert-banner success">{success}</div>}

        <form onSubmit={handleSubmit} className="recipe-editor-form">
          {/* Title */}
          <div className="form-section">
            <label className="section-label">
              Recipe Title <span className="req">*</span>
            </label>
            <input
              type="text"
              className="text-input title-input"
              placeholder="e.g., Mom's Creamy Tuscan Garlic Chicken"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          {/* Time & Category */}
          <div className="form-row-2">
            <div className="form-section">
              <label className="section-label">
                <FaClock /> Cooking Time
              </label>
              <input
                type="text"
                className="text-input"
                placeholder="e.g., 30 mins"
                value={time}
                onChange={(e) => setTime(e.target.value)}
              />
              <div className="quick-tags">
                {QUICK_TIMES.map((qt) => (
                  <button
                    type="button"
                    key={qt}
                    className={`tag-btn ${time === qt ? 'active' : ''}`}
                    onClick={() => setTime(qt)}
                  >
                    {qt}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-section">
              <label className="section-label">Category</label>
              <CustomDropdown
                options={CATEGORY_OPTIONS}
                value={category}
                onChange={setCategory}
                className="form-dropdown-full"
              />
            </div>
          </div>

          {/* Recipe Cover Image */}
          <div className="form-section image-upload-section">
            <label className="section-label">
              <FaImage /> Recipe Cover Image
            </label>

            <div className="image-tabs">
              <button
                type="button"
                className={`tab-btn ${imageTab === 'file' ? 'active' : ''}`}
                onClick={() => setImageTab('file')}
              >
                Upload File
              </button>
              <button
                type="button"
                className={`tab-btn ${imageTab === 'url' ? 'active' : ''}`}
                onClick={() => setImageTab('url')}
              >
                Image URL
              </button>
              <button
                type="button"
                className={`tab-btn ${imageTab === 'samples' ? 'active' : ''}`}
                onClick={() => setImageTab('samples')}
              >
                Sample Photos
              </button>
            </div>

            {imageTab === 'file' && (
              <div className="file-dropzone">
                <input
                  type="file"
                  id="recipe-image-file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="file-input-hidden"
                />
                <label htmlFor="recipe-image-file" className="dropzone-label">
                  <FaUpload className="upload-icon" />
                  <span>Click to choose an image from your device</span>
                  <small>PNG, JPG, WebP supported</small>
                </label>
              </div>
            )}

            {imageTab === 'url' && (
              <div className="url-input-group">
                <input
                  type="url"
                  className="text-input"
                  placeholder="Paste direct image URL (e.g. https://...)"
                  value={imageUrlInput}
                  onChange={(e) => setImageUrlInput(e.target.value)}
                />
                <button
                  type="button"
                  className="btn-apply-url"
                  onClick={handleApplyImageUrl}
                >
                  Apply
                </button>
              </div>
            )}

            {imageTab === 'samples' && (
              <div className="samples-grid">
                {SAMPLE_IMAGES.map((sample) => (
                  <div
                    key={sample.label}
                    className={`sample-pill ${coverImage === sample.url ? 'active' : ''}`}
                    onClick={() => setCoverImage(sample.url)}
                  >
                    <img src={sample.url} alt={sample.label} />
                    <span>{sample.label}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Live image preview */}
            {coverImage && (
              <div className="image-preview-container">
                <img
                  src={coverImage}
                  alt="Recipe Preview"
                  className="image-preview"
                  onError={(e) => {
                    e.target.src = foodiePlaceholder;
                  }}
                />
                <button
                  type="button"
                  className="remove-img-btn"
                  onClick={() => setCoverImage('')}
                  title="Remove image"
                >
                  <FaTrash /> Remove Photo
                </button>
              </div>
            )}
          </div>

          {/* Ingredients */}
          <div className="form-section">
            <div className="section-header-flex">
              <label className="section-label">
                <FaListUl /> Ingredients <span className="req">*</span>
              </label>
              <button
                type="button"
                className="btn-add-ingredient"
                onClick={addIngredientField}
              >
                <FaPlus size={11} /> Add Item
              </button>
            </div>

            <div className="ingredients-inputs-list">
              {ingredients.map((ing, idx) => (
                <div key={idx} className="ingredient-input-row">
                  <span className="ing-number">{idx + 1}.</span>
                  <input
                    type="text"
                    className="text-input ing-input"
                    placeholder={`e.g., ${
                      idx === 0
                        ? '2 cups All-purpose flour'
                        : idx === 1
                        ? '1 tsp Salt'
                        : '3 tbsp Olive oil'
                    }`}
                    value={ing}
                    onChange={(e) => handleIngredientChange(idx, e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addIngredientField();
                      }
                    }}
                  />
                  <button
                    type="button"
                    className="btn-del-ingredient"
                    onClick={() => removeIngredientField(idx)}
                    title="Remove item"
                  >
                    <FaTrash />
                  </button>
                </div>
              ))}
            </div>
            <p className="field-hint">Tip: Press Enter to quickly add the next ingredient.</p>
          </div>

          {/* Instructions */}
          <div className="form-section">
            <label className="section-label">
              <FaRegLightbulb /> Cooking Instructions <span className="req">*</span>
            </label>
            <textarea
              className="text-input instructions-textarea"
              rows="6"
              placeholder="Step 1: Prep your ingredients and preheat the oven to 375°F.&#10;Step 2: Heat olive oil in a skillet and cook the aromatics...&#10;Step 3: Combine everything and simmer for 20 minutes."
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              required
            ></textarea>
          </div>

          {/* Submit and Cancel Buttons */}
          <div className="form-submit-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => navigate('/')}
              disabled={loading}
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? (
                <span>Publishing to Supabase...</span>
              ) : id ? (
                <>
                  <FaCheck /> Update Recipe
                </>
              ) : (
                <>
                  <FaPlus /> Publish Recipe
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
export default AddFoodRecipe;
