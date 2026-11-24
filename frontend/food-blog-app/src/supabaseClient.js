import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://bthkmdjkvgzeycsmpjby.supabase.co';
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_NeVAFxYYMkaZ2r2rsrv24w_a4X1UQDH';

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// UUID validation and generation helpers
export function isValidUUID(str) {
  if (!str || typeof str !== 'string') return false;
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(str);
}

export function generateUUID() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

// Storage or Base64 helper for recipe images with smart compression
export const processImageFile = (file) => {
  return new Promise((resolve, reject) => {
    if (!file) {
      resolve(null);
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        // Resize large photos to optimal web dimensions (max 1200x900)
        const maxWidth = 1200;
        const maxHeight = 900;
        let width = img.width;
        let height = img.height;

        if (width > maxWidth || height > maxHeight) {
          if (width / height > maxWidth / maxHeight) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          } else {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => resolve(e.target.result);
      img.src = e.target.result;
    };
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(file);
  });
};

// Recipe API service functions
export const recipeService = {
  // Fetch all recipes with optional filters
  async getAll({ category, search, onlyFavorites, userEmail, username, email } = {}) {
    let query = supabase
      .from('recipes')
      .select('*')
      .order('created_at', { ascending: false });

    if (category && category !== 'All') {
      query = query.ilike('category', category);
    }

    if (onlyFavorites) {
      query = query.eq('is_favorite', true);
    }

    // Match recipes for user by username, email, or userEmail identifier
    const targetUsername = username || (userEmail && !userEmail.includes('@') ? userEmail : null);
    const targetEmail = email || (userEmail && userEmail.includes('@') ? userEmail : null);

    if (targetUsername || targetEmail || userEmail) {
      const conditions = [];
      if (targetUsername) {
        conditions.push(`user_email.ilike.${targetUsername}`);
        conditions.push(`user_email.ilike.@${targetUsername}`);
      }
      if (targetEmail) {
        conditions.push(`user_email.ilike.${targetEmail}`);
      }
      if (userEmail && !conditions.some((c) => c.includes(userEmail))) {
        conditions.push(`user_email.ilike.${userEmail}`);
      }
      if (conditions.length > 0) {
        query = query.or(conditions.join(','));
      }
    }

    const { data, error } = await query;
    if (error) {
      console.error('Error fetching recipes:', error);
      throw error;
    }

    let list = data || [];

    // Client-side text search if provided
    if (search && search.trim() !== '') {
      const s = search.toLowerCase();
      list = list.filter((r) => {
        const titleMatch = r.title?.toLowerCase().includes(s);
        const instructionsMatch = r.instructions?.toLowerCase().includes(s);
        const ingredientsMatch = Array.isArray(r.ingredients)
          ? r.ingredients.some((ing) => ing.toLowerCase().includes(s))
          : false;
        return titleMatch || instructionsMatch || ingredientsMatch;
      });
    }

    return list;
  },

  // Get recipe by ID
  async getById(id) {
    const { data, error } = await supabase
      .from('recipes')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      console.error(`Error fetching recipe ${id}:`, error);
      throw error;
    }
    return data;
  },

  // Create new recipe - Safe with PostgreSQL UUID and foreign key constraints
  async create({ title, ingredients, instructions, time, category, cover_image, user_email, user_id }) {
    if (!title || !instructions) {
      throw new Error('Title and instructions are required.');
    }

    let ingList = [];
    if (Array.isArray(ingredients)) {
      ingList = ingredients.filter((i) => i && i.trim() !== '');
    } else if (typeof ingredients === 'string') {
      ingList = ingredients
        .split('\n')
        .flatMap((line) => line.split(','))
        .map((i) => i.trim())
        .filter(Boolean);
    }

    // Ensure user_id is either a valid UUID or null so PostgreSQL never throws syntax or FK errors
    const sanitizedUserId = isValidUUID(user_id) ? user_id : null;

    const payload = {
      title: title.trim(),
      instructions: instructions.trim(),
      ingredients: ingList,
      time: time?.trim() || '30 mins',
      category: category?.trim() || 'General',
      cover_image: cover_image || null,
      user_email: user_email ? user_email.trim() : null,
      user_id: sanitizedUserId,
      is_favorite: false,
    };

    let { data, error } = await supabase
      .from('recipes')
      .insert([payload])
      .select();

    // If Supabase returned a foreign key error or type error for user_id, retry cleanly with user_id: null
    if (error && (error.code === '23503' || error.code === '22P02' || error.message?.includes('uuid'))) {
      console.warn('Retrying recipe insert with user_id: null to satisfy database constraint...');
      payload.user_id = null;
      const retryResult = await supabase
        .from('recipes')
        .insert([payload])
        .select();
      data = retryResult.data;
      error = retryResult.error;
    }

    if (error) {
      console.error('Error creating recipe:', error);
      throw new Error(error.message || 'Failed to create recipe on Supabase.');
    }

    return data?.[0];
  },

  // Update existing recipe
  async update(id, updates) {
    let ingList = updates.ingredients;
    if (typeof updates.ingredients === 'string') {
      ingList = updates.ingredients
        .split('\n')
        .flatMap((line) => line.split(','))
        .map((i) => i.trim())
        .filter(Boolean);
    }

    const payload = { ...updates };
    if (ingList) payload.ingredients = ingList;
    if (payload.user_id && !isValidUUID(payload.user_id)) {
      delete payload.user_id;
    }

    const { data, error } = await supabase
      .from('recipes')
      .update(payload)
      .eq('id', id)
      .select();

    if (error) {
      console.error(`Error updating recipe ${id}:`, error);
      throw error;
    }
    return data?.[0];
  },

  // Delete recipe
  async delete(id) {
    const { data, error } = await supabase
      .from('recipes')
      .delete()
      .eq('id', id);

    if (error) {
      console.error(`Error deleting recipe ${id}:`, error);
      throw error;
    }
    return data;
  },

  // Toggle favorite
  async toggleFavorite(id, currentStatus) {
    const { data, error } = await supabase
      .from('recipes')
      .update({ is_favorite: !currentStatus })
      .eq('id', id)
      .select();

    if (error) {
      console.error(`Error toggling favorite for ${id}:`, error);
      throw error;
    }
    return data?.[0];
  },
};

const USERS_STORAGE_KEY = 'foodielog_registered_users';

function getRegisteredUsers() {
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveRegisteredUsers(users) {
  try {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  } catch (err) {
    console.error('Error saving registered users:', err);
  }
}

// User Session and Strict Auth helper
export const authService = {
  getCurrentUser() {
    try {
      const userStr = localStorage.getItem('user');
      return userStr ? JSON.parse(userStr) : null;
    } catch {
      return null;
    }
  },

  isAuthenticated() {
    return !!this.getCurrentUser();
  },

  async login(emailOrUsername, password) {
    if (!emailOrUsername || !password) {
      throw new Error('Please enter your username/email and password.');
    }

    const query = emailOrUsername.trim().toLowerCase();
    const registeredUsers = getRegisteredUsers();

    const foundUser = registeredUsers.find(
      (u) =>
        (u.email && u.email.toLowerCase() === query) ||
        (u.username && u.username.toLowerCase() === query)
    );

    if (!foundUser) {
      throw new Error('Account not found. You must complete Sign Up first before you can log in.');
    }

    if (foundUser.password !== password) {
      throw new Error('Invalid credentials. The password you entered is incorrect.');
    }

    // Ensure foundUser.id is a valid UUID
    if (!isValidUUID(foundUser.id)) {
      foundUser.id = generateUUID();
      saveRegisteredUsers(registeredUsers);
    }

    const activeUser = {
      id: foundUser.id,
      firstName: foundUser.firstName,
      lastName: foundUser.lastName,
      username: foundUser.username,
      displayName: foundUser.username,
      email: foundUser.email,
      token: 'session_' + Date.now(),
    };

    localStorage.setItem('user', JSON.stringify(activeUser));
    localStorage.setItem('token', activeUser.token);
    return activeUser;
  },

  async signUp({ firstName, lastName, username, email, password }) {
    if (!firstName || !lastName || !username || !email || !password) {
      throw new Error('All fields are required (First Name, Last Name, Username, Email, Password).');
    }

    const cleanUsername = username.trim().toLowerCase();
    const cleanEmail = email.trim().toLowerCase();

    if (cleanUsername.length < 3) {
      throw new Error('Username must be at least 3 characters long.');
    }

    if (!/^[a-zA-Z0-9_]+$/.test(cleanUsername)) {
      throw new Error('Username can only contain letters, numbers, and underscores.');
    }

    if (password.length < 6) {
      throw new Error('Password must be at least 6 characters long.');
    }

    const registeredUsers = getRegisteredUsers();

    const usernameExists = registeredUsers.some(
      (u) => u.username && u.username.toLowerCase() === cleanUsername
    );
    if (usernameExists) {
      throw new Error(`The username "${username.trim()}" is already taken. Please choose another.`);
    }

    const emailExists = registeredUsers.some(
      (u) => u.email && u.email.toLowerCase() === cleanEmail
    );
    if (emailExists) {
      throw new Error('An account with this email address already exists. Please log in.');
    }

    const newUserId = generateUUID();

    const newUser = {
      id: newUserId,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      username: cleanUsername,
      displayName: cleanUsername,
      email: cleanEmail,
      password: password,
      createdAt: new Date().toISOString(),
    };

    registeredUsers.push(newUser);
    saveRegisteredUsers(registeredUsers);

    // Optional Supabase Auth signup in background
    try {
      supabase.auth.signUp({
        email: cleanEmail,
        password: password,
        options: {
          data: {
            first_name: firstName.trim(),
            last_name: lastName.trim(),
            username: cleanUsername,
          },
        },
      });
    } catch {
      // background sync only
    }

    const activeUser = {
      id: newUser.id,
      firstName: newUser.firstName,
      lastName: newUser.lastName,
      username: newUser.username,
      displayName: newUser.username,
      email: newUser.email,
      token: 'session_' + Date.now(),
    };

    localStorage.setItem('user', JSON.stringify(activeUser));
    localStorage.setItem('token', activeUser.token);
    return activeUser;
  },

  logout() {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    try {
      supabase.auth.signOut();
    } catch {}
  },
};
