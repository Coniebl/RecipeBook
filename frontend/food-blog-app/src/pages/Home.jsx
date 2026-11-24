import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import cover from '../assets/cover.png';
import RecipeItems from '../components/RecipeItems';
import RecipeDetailModal from '../components/RecipeDetailModal';
import Modal from '../components/Modal';
import InputForm from '../components/inputForm';
import CustomDropdown from '../components/CustomDropdown';
import { recipeService, authService } from '../supabaseClient';
import {
  FaSearch,
  FaHeart,
  FaBookOpen,
  FaUtensils,
  FaPlus,
  FaTimes,
  FaLock,
  FaSignInAlt,
} from 'react-icons/fa';

const CATEGORIES = [
  'All',
  'Breakfast',
  'Lunch',
  'Dinner',
  'Dessert',
  'Snacks',
  'Drinks',
  'Vegetarian',
];

const CATEGORY_OPTIONS = [
  { value: 'All', label: 'All Categories' },
  { value: 'Breakfast', label: 'Breakfast' },
  { value: 'Lunch', label: 'Lunch' },
  { value: 'Dinner', label: 'Dinner' },
  { value: 'Dessert', label: 'Dessert' },
  { value: 'Snacks', label: 'Snacks' },
  { value: 'Drinks', label: 'Drinks' },
  { value: 'Vegetarian', label: 'Vegetarian' },
];

const TIME_OPTIONS = [
  { value: 'all', label: 'Any Time' },
  { value: 'under20', label: 'Under 20 mins' },
  { value: '20to40', label: '20 - 40 mins' },
  { value: 'over40', label: '40+ mins' },
];

function parseMinutes(timeStr) {
  if (!timeStr) return 999;
  const lower = String(timeStr).toLowerCase();
  const hrMatch = lower.match(/(\d+(?:\.\d+)?)\s*(?:hr|hour)/);
  const minMatch = lower.match(/(\d+)\s*min/);
  let total = 0;
  if (hrMatch) total += parseFloat(hrMatch[1]) * 60;
  if (minMatch) total += parseInt(minMatch[1], 10);
  if (total === 0) {
    const num = parseInt(lower, 10);
    if (!isNaN(num)) total = num;
    else total = 999;
  }
  return total;
}

export default function Home() {
  const location = useLocation();
  const navigate = useNavigate();

  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [timeFilter, setTimeFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [notification, setNotification] = useState('');

  // Authentication state & modals
  const [currentUser, setCurrentUser] = useState(authService.getCurrentUser());
  const [showSignInPrompt, setShowSignInPrompt] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);

  const syncUser = () => {
    setCurrentUser(authService.getCurrentUser());
  };

  useEffect(() => {
    syncUser();
    window.addEventListener('storage', syncUser);
    window.addEventListener('authChange', syncUser);
    return () => {
      window.removeEventListener('storage', syncUser);
      window.removeEventListener('authChange', syncUser);
    };
  }, []);

  // Determine current page mode based on URL
  const mode = useMemo(() => {
    if (location.pathname === '/myRecipe') return 'my';
    if (location.pathname === '/favRecipe') return 'fav';
    return 'all';
  }, [location.pathname]);

  // Scroll to top when switching between Home, My Recipes, and Favorites
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [mode]);

  const showNotification = (msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(''), 3500);
  };

  // Fetch recipes from Supabase
  const loadRecipes = useCallback(async () => {
    setLoading(true);
    try {
      const user = authService.getCurrentUser();
      const filters = {};

      if (mode === 'fav') {
        filters.onlyFavorites = true;
      } else if (mode === 'my') {
        if (!user) {
          setRecipes([]);
          setLoading(false);
          return;
        }
        filters.username = user.username || user.displayName;
        filters.email = user.email;
        filters.userEmail = user.username || user.email;
      }

      const data = await recipeService.getAll(filters);
      setRecipes(data);
    } catch (err) {
      console.error('Failed to load recipes:', err);
      showNotification('Failed to load recipes: ' + err.message);
    } finally {
      setLoading(false);
    }
  }, [mode, currentUser?.username, currentUser?.email]);

  useEffect(() => {
    loadRecipes();
  }, [loadRecipes]);

  // Handle Recipe Card Click (Protected by Auth)
  const handleRecipeClick = (recipe) => {
    if (!currentUser) {
      setShowSignInPrompt(true);
      return;
    }
    setSelectedRecipe(recipe);
  };

  // Handle Toggle Favorite (Protected by Auth)
  const handleToggleFavorite = async (recipe) => {
    if (!currentUser) {
      setShowSignInPrompt(true);
      return;
    }

    try {
      const nextFav = !recipe.is_favorite;

      // Optimistic update
      setRecipes((prev) =>
        prev.map((r) => (r.id === recipe.id ? { ...r, is_favorite: nextFav } : r))
      );
      if (selectedRecipe && selectedRecipe.id === recipe.id) {
        setSelectedRecipe((prev) => ({ ...prev, is_favorite: nextFav }));
      }

      await recipeService.toggleFavorite(recipe.id, recipe.is_favorite);

      showNotification(
        nextFav ? `Added "${recipe.title}" to favorites!` : `Removed from favorites.`
      );

      // If in favorites mode and unfavorited, re-filter
      if (mode === 'fav' && !nextFav) {
        setRecipes((prev) => prev.filter((r) => r.id !== recipe.id));
      }
    } catch (err) {
      console.error('Error toggling favorite:', err);
      showNotification('Could not update favorite: ' + err.message);
      loadRecipes();
    }
  };

  // Handle Delete Recipe (Protected by Auth)
  const handleDeleteRecipe = async (recipe) => {
    if (!currentUser) {
      setShowSignInPrompt(true);
      return;
    }

    const confirmDelete = window.confirm(
      `Are you sure you want to delete "${recipe.title}"? This action cannot be undone.`
    );
    if (!confirmDelete) return;

    try {
      await recipeService.delete(recipe.id);
      setRecipes((prev) => prev.filter((r) => r.id !== recipe.id));
      if (selectedRecipe?.id === recipe.id) {
        setSelectedRecipe(null);
      }
      showNotification(`Recipe "${recipe.title}" deleted.`);
    } catch (err) {
      showNotification('Failed to delete recipe: ' + err.message);
    }
  };

  // Handle Edit Recipe (Protected by Auth)
  const handleEditRecipe = (recipe) => {
    if (!currentUser) {
      setShowSignInPrompt(true);
      return;
    }
    navigate(`/editRecipe/${recipe.id}`);
  };

  // Handle Share Recipe CTA Click (Protected by Auth)
  const handleShareClick = () => {
    if (!currentUser) {
      setShowSignInPrompt(true);
      return;
    }
    navigate('/addRecipe');
  };

  const resetAllFilters = () => {
    setSelectedCategory('All');
    setTimeFilter('all');
    setSearchQuery('');
  };

  const hasActiveFilters =
    selectedCategory !== 'All' || timeFilter !== 'all' || searchQuery.trim() !== '';

  // Filter Recipes
  const filteredRecipes = useMemo(() => {
    let result = [...recipes];

    // Category filter
    if (selectedCategory !== 'All') {
      result = result.filter(
        (r) => r.category?.toLowerCase() === selectedCategory.toLowerCase()
      );
    }

    // Time filter
    if (timeFilter !== 'all') {
      result = result.filter((r) => {
        const mins = parseMinutes(r.time);
        if (timeFilter === 'under20') return mins <= 20;
        if (timeFilter === '20to40') return mins > 20 && mins <= 40;
        if (timeFilter === 'over40') return mins > 40 && mins < 999;
        return true;
      });
    }

    // Search query
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      result = result.filter((r) => {
        const titleMatch = r.title?.toLowerCase().includes(q);
        const instructionsMatch = r.instructions?.toLowerCase().includes(q);
        const ingredientsMatch = Array.isArray(r.ingredients)
          ? r.ingredients.some((i) => i.toLowerCase().includes(q))
          : false;
        return titleMatch || instructionsMatch || ingredientsMatch;
      });
    }

    // Default newest first
    result.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    return result;
  }, [recipes, selectedCategory, timeFilter, searchQuery]);

  // Page title and subtitle based on mode
  const pageHeader = useMemo(() => {
    if (mode === 'my') {
      return {
        badge: 'My Kitchen',
        title: 'My Uploaded Recipes',
        subtitle: currentUser
          ? `Dishes shared by @${currentUser.username || currentUser.displayName || currentUser.email}`
          : 'Please sign in to manage your submitted recipes.',
      };
    }
    if (mode === 'fav') {
      return {
        badge: 'Saved Favorites',
        title: 'Favorite Recipes',
        subtitle: 'All the mouthwatering dishes you have bookmarked with love.',
      };
    }
    return null;
  }, [mode, currentUser]);

  return (
    <div className="home-page">
      {/* Toast Notification */}
      {notification && (
        <div className="toast-notification animate-slide-in">
          <span>{notification}</span>
          <button onClick={() => setNotification('')}>
            <FaTimes size={12} />
          </button>
        </div>
      )}

      {/* Hero Section (only on Main Home page) */}
      {mode === 'all' && (
        <section className="home-hero">
          <div className="hero-content">
            <div className="hero-left">
              <span className="hero-badge">Welcome to FoodieLog</span>
              <h1 className="hero-main-title">
                Where Great Recipes <span className="cursive-accent">Find Their Home</span>
              </h1>
              <p className="hero-description">
                From secret family classics to late-night culinary experiments—worry no more!
                Search fast, sort easy, and keep the dishes you love just a click away.
              </p>
              <div className="hero-cta-group">
                <button className="btn-hero-primary" onClick={handleShareClick}>
                  <FaPlus size={14} /> Share Your Recipe
                </button>
                <a href="#recipes-explore" className="btn-hero-secondary">
                  <FaBookOpen size={14} /> Explore Menu
                </a>
              </div>
            </div>

            <div className="hero-right">
              <div className="hero-img-card">
                <img src={cover} alt="Foodie Table Banner" className="hero-illustration" />
                <div className="floating-stat-card">
                  <span className="stat-number">{recipes.length}+</span>
                  <span className="stat-label">Recipes Saved</span>
                </div>
              </div>
            </div>
          </div>

          <div className="hero-wave">
            <svg viewBox="0 0 1440 200" preserveAspectRatio="none">
              <path
                fill="#fff5f5"
                fillOpacity="1"
                d="M0,64L48,80C96,96,192,128,288,128C384,128,480,96,576,90.7C672,85,768,107,864,122.7C960,139,1056,149,1152,138.7C1248,128,1344,96,1392,80L1440,64L1440,200L1392,200C1344,200,1248,200,1152,200C1056,200,960,200,864,200C768,200,672,200,576,200C480,200,384,200,288,200C192,200,96,200,48,200L0,200Z"
              ></path>
            </svg>
          </div>
        </section>
      )}

      {/* Filter / Explore Section */}
      <section id="recipes-explore" className="recipes-section">
        {pageHeader && (
          <div className="page-mode-banner">
            <span className="mode-badge">
              {mode === 'my' ? <FaUtensils size={12} /> : <FaHeart size={12} />} {pageHeader.badge}
            </span>
            <h2>{pageHeader.title}</h2>
            <p>{pageHeader.subtitle}</p>
          </div>
        )}

        <div className="controls-bar">
          {/* Search Box */}
          <div className="search-box">
            <FaSearch className="search-icon" />
            <input
              type="text"
              placeholder="Search dishes, ingredients, keywords..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                className="clear-search-btn"
                onClick={() => setSearchQuery('')}
                title="Clear search"
              >
                <FaTimes />
              </button>
            )}
          </div>

          {/* Stylish Filter Dropdowns */}
          <div className="filter-dropdowns-group">
            <CustomDropdown
              label="Category"
              options={CATEGORY_OPTIONS}
              value={selectedCategory}
              onChange={setSelectedCategory}
            />

            <CustomDropdown
              label="Time"
              options={TIME_OPTIONS}
              value={timeFilter}
              onChange={setTimeFilter}
            />
          </div>
        </div>

        {/* Category Pills */}
        <div className="category-chips-wrapper">
          <div className="category-chips">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                className={`category-pill ${selectedCategory === cat ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Results Counter */}
        <div className="results-counter">
          <span>
            Showing <strong>{filteredRecipes.length}</strong>{' '}
            {filteredRecipes.length === 1 ? 'recipe' : 'recipes'}
            {selectedCategory !== 'All' && ` in "${selectedCategory}"`}
            {timeFilter !== 'all' && ` (${TIME_OPTIONS.find((t) => t.value === timeFilter)?.label})`}
            {searchQuery && ` matching "${searchQuery}"`}
          </span>
          {hasActiveFilters && (
            <button className="btn-clear-filters" onClick={resetAllFilters}>
              Reset Filters
            </button>
          )}
        </div>

        {/* Recipe Cards Grid (Clicks protected by Auth) */}
        <RecipeItems
          recipes={filteredRecipes}
          loading={loading}
          isAuthenticated={!!currentUser}
          onSelectRecipe={handleRecipeClick}
          onToggleFavorite={handleToggleFavorite}
          onEditRecipe={handleEditRecipe}
          onDeleteRecipe={handleDeleteRecipe}
          onResetFilters={hasActiveFilters ? resetAllFilters : null}
        />
      </section>

      {/* Pop up that says "Sign in to view recipe" */}
      {showSignInPrompt && (
        <div className="modal-overlay" onClick={() => setShowSignInPrompt(false)}>
          <div
            className="sign-in-prompt-card animate-scale-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="prompt-icon-bubble">
              <FaLock />
            </div>
            <h3 className="prompt-title">Sign in to view recipe</h3>
            <p className="prompt-desc">
              Please sign in or create an account to view secret ingredients, full cooking steps,
              and manage your favorite dishes.
            </p>
            <div className="prompt-actions">
              <button
                className="btn-primary"
                onClick={() => {
                  setShowSignInPrompt(false);
                  setShowAuthModal(true);
                }}
              >
                <FaSignInAlt /> Sign In / Sign Up
              </button>
              <button
                className="btn-secondary"
                onClick={() => setShowSignInPrompt(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Auth Modal (Login / Sign Up) */}
      {showAuthModal && (
        <Modal onClose={() => setShowAuthModal(false)}>
          <InputForm
            promptMessage="Sign in to view recipe details and full instructions"
            setIsOpen={() => {
              setShowAuthModal(false);
              syncUser();
              window.dispatchEvent(new Event('authChange'));
            }}
          />
        </Modal>
      )}

      {/* Recipe Detail Modal (Only available when logged in) */}
      {selectedRecipe && currentUser && (
        <RecipeDetailModal
          recipe={selectedRecipe}
          currentUser={currentUser}
          onClose={() => setSelectedRecipe(null)}
          onToggleFavorite={handleToggleFavorite}
          onEdit={handleEditRecipe}
          onDelete={handleDeleteRecipe}
        />
      )}
    </div>
  );
}
