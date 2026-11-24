import React, { useState, useEffect } from 'react';
import Modal from './Modal';
import InputForm from './inputForm.jsx';
import { NavLink, useNavigate } from 'react-router-dom';
import { FaUserCircle, FaBars, FaTimes, FaPlus, FaUtensils } from 'react-icons/fa';
import { authService } from '../supabaseClient';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [authPrompt, setAuthPrompt] = useState('');
  const [currentUser, setCurrentUser] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const syncUser = () => {
    const user = authService.getCurrentUser();
    setCurrentUser(user);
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

  const handleAuthAction = () => {
    if (currentUser) {
      authService.logout();
      syncUser();
      window.dispatchEvent(new Event('authChange'));
      navigate('/');
    } else {
      setAuthPrompt('');
      setIsOpen(true);
    }
    setMobileMenuOpen(false);
  };

  const handleProtectedNav = (path, e) => {
    if (!currentUser && (path === '/myRecipe' || path === '/favRecipe' || path === '/addRecipe')) {
      e.preventDefault();
      setAuthPrompt('Please sign in to access this page.');
      setIsOpen(true);
    }
    setMobileMenuOpen(false);
  };

  return (
    <>
      <header className="navbar-header">
        <div className="navbar-container">
          <NavLink to="/" className="navbar-brand" onClick={() => setMobileMenuOpen(false)}>
            {/* Circular Logo */}
            <div className="brand-logo-circular">
              <span className="logo-inner-icon">
                <FaUtensils />
              </span>
            </div>
            {/* Cursive Brand Title */}
            <h2 className="brand-title-cursive">FoodieLog</h2>
          </NavLink>

          <button
            className="mobile-toggle-btn"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle Navigation"
          >
            {mobileMenuOpen ? <FaTimes /> : <FaBars />}
          </button>

          <nav className={`nav-links ${mobileMenuOpen ? 'mobile-open' : ''}`}>
            <ul>
              <li>
                <NavLink
                  to="/"
                  className={({ isActive }) => (isActive ? 'active-link' : '')}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Home
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/myRecipe"
                  className={({ isActive }) => (isActive ? 'active-link' : '')}
                  onClick={(e) => handleProtectedNav('/myRecipe', e)}
                >
                  My Recipes
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/favRecipe"
                  className={({ isActive }) => (isActive ? 'active-link' : '')}
                  onClick={(e) => handleProtectedNav('/favRecipe', e)}
                >
                  Favorites
                </NavLink>
              </li>
            </ul>

            <div className="nav-actions">
              <NavLink
                to="/addRecipe"
                className="btn-add-nav"
                onClick={(e) => handleProtectedNav('/addRecipe', e)}
              >
                <FaPlus size={12} /> Share Recipe
              </NavLink>

              {currentUser ? (
                <div className="user-profile-badge">
                  <FaUserCircle className="user-icon" />
                  <span className="user-name-tag" title={currentUser.email}>
                    @{currentUser.username || currentUser.displayName || currentUser.email.split('@')[0]}
                  </span>
                  <button className="auth-btn logout" onClick={handleAuthAction}>
                    Logout
                  </button>
                </div>
              ) : (
                <button className="auth-btn login" onClick={handleAuthAction}>
                  Login / Sign Up
                </button>
              )}
            </div>
          </nav>
        </div>
      </header>

      {isOpen && (
        <Modal onClose={() => setIsOpen(false)}>
          <InputForm
            promptMessage={authPrompt}
            setIsOpen={() => {
              setIsOpen(false);
              setAuthPrompt('');
              syncUser();
              window.dispatchEvent(new Event('authChange'));
            }}
          />
        </Modal>
      )}
    </>
  );
}
