import React, { useState } from 'react';
import { authService } from '../supabaseClient';
import {
  FaUser,
  FaLock,
  FaSignInAlt,
  FaUserPlus,
  FaEnvelope,
  FaIdCard,
  FaAt,
} from 'react-icons/fa';

export default function InputForm({ setIsOpen, initialMode = 'login', promptMessage = '' }) {
  const [isSignUp, setIsSignUp] = useState(initialMode === 'signup');

  // Sign Up fields
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Login field (supports either username or email)
  const [loginIdentifier, setLoginIdentifier] = useState('');

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleOnSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      if (isSignUp) {
        if (!firstName.trim() || !lastName.trim() || !username.trim() || !email.trim() || !password) {
          throw new Error('Please fill out all required fields.');
        }

        const newUser = await authService.signUp({
          firstName,
          lastName,
          username,
          email,
          password,
        });

        setSuccess(`Welcome, @${newUser.username}! Your account has been created.`);
        setTimeout(() => {
          if (setIsOpen) setIsOpen();
        }, 700);
      } else {
        if (!loginIdentifier.trim() || !password) {
          throw new Error('Please enter your username/email and password.');
        }

        const user = await authService.login(loginIdentifier, password);
        setSuccess(`Welcome back, @${user.username}!`);
        setTimeout(() => {
          if (setIsOpen) setIsOpen();
        }, 600);
      }
    } catch (err) {
      setError(err.message || 'Authentication error.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-card">
      {promptMessage && (
        <div className="auth-prompt-notice">
          <span>{promptMessage}</span>
        </div>
      )}

      <div className="auth-header">
        <div className="auth-tabs">
          <button
            type="button"
            className={`auth-tab ${!isSignUp ? 'active' : ''}`}
            onClick={() => {
              setIsSignUp(false);
              setError('');
              setSuccess('');
            }}
          >
            <FaSignInAlt /> Login
          </button>
          <button
            type="button"
            className={`auth-tab ${isSignUp ? 'active' : ''}`}
            onClick={() => {
              setIsSignUp(true);
              setError('');
              setSuccess('');
            }}
          >
            <FaUserPlus /> Sign Up
          </button>
        </div>
      </div>

      <form className="auth-form" onSubmit={handleOnSubmit}>
        {isSignUp ? (
          <>
            {/* First Name & Last Name */}
            <div className="form-row-compact">
              <div className="form-group">
                <label>
                  <FaUser /> First Name
                </label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Conie"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>
                  <FaIdCard /> Last Name
                </label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Santos"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Username */}
            <div className="form-group">
              <label>
                <FaAt /> Username <small>(display name)</small>
              </label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. coniechef"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                minLength={3}
              />
            </div>

            {/* Email Address */}
            <div className="form-group">
              <label>
                <FaEnvelope /> Email Address
              </label>
              <input
                type="email"
                className="form-input"
                placeholder="conie@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            {/* Password */}
            <div className="form-group">
              <label>
                <FaLock /> Password <small>(min. 6 characters)</small>
              </label>
              <input
                type="password"
                className="form-input"
                placeholder="Create password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
              />
            </div>
          </>
        ) : (
          <>
            {/* Login Identifier: Username or Email */}
            <div className="form-group">
              <label>
                <FaUser /> Username or Email Address
              </label>
              <input
                type="text"
                className="form-input"
                placeholder="Enter your username or email"
                value={loginIdentifier}
                onChange={(e) => setLoginIdentifier(e.target.value)}
                required
              />
            </div>

            {/* Password */}
            <div className="form-group">
              <label>
                <FaLock /> Password
              </label>
              <input
                type="password"
                className="form-input"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </>
        )}

        {error && <div className="auth-error-msg">{error}</div>}
        {success && <div className="auth-success-msg">{success}</div>}

        <button type="submit" className="auth-submit-btn" disabled={loading}>
          {loading ? 'Processing...' : isSignUp ? 'Create Account' : 'Sign In'}
        </button>

        <p className="auth-switch-text">
          {isSignUp ? (
            <span>
              Already have an account?{' '}
              <button
                type="button"
                className="link-switch"
                onClick={() => {
                  setIsSignUp(false);
                  setError('');
                }}
              >
                Sign In
              </button>
            </span>
          ) : (
            <span>
              Don't have an account yet?{' '}
              <button
                type="button"
                className="link-switch"
                onClick={() => {
                  setIsSignUp(true);
                  setError('');
                }}
              >
                Sign Up first
              </button>
            </span>
          )}
        </p>
      </form>
    </div>
  );
}
