# 🍳 RecipeBook (FoodieLog)

A modern, responsive, and interactive Recipe Food Blog application migrated from MongoDB to **Supabase**.

---

## 🚀 Features

- **Supabase Cloud Database**: Fully migrated database with real-time support using PostgreSQL & `@supabase/supabase-js`.
- **Upload & Share New Recipes**:
  - Add recipe title, cooking time, category, ingredients list, and step-by-step instructions.
  - Image upload with file drag-and-drop, direct image URLs, and one-click sample photo selector.
  - Automatic image optimization and live preview.
- **Interactive Recipe Detail View**:
  - Click on any recipe card to open a full-featured modal with ingredients checklist (interactive checkboxes to track prep steps!).
  - Formatted cooking directions with numbered step badges.
- **Live Search & Category Filtering**:
  - Instant text search across recipe titles, ingredients, and instructions.
  - Category filter pills: *All, Breakfast, Lunch, Dinner, Dessert, Snacks, Drinks, Vegetarian*.
  - Sort by Newest, Oldest, or Alphabetical.
- **Bookmark & Favorites**:
  - One-click heart toggle with instant optimistic update saved to Supabase.
  - Dedicated "Favorites" view.
- **My Kitchen / My Recipes**:
  - Filter recipes submitted by the current user.
- **Edit & Delete Recipes**:
  - Full edit mode (`/editRecipe/:id`) to update any recipe detail.
  - Delete recipe with confirmation dialog.
- **User Authentication**:
  - Login, Sign Up, and instant "Demo Foodie" guest sign-in.
- **Fully Responsive & Modern UI**:
  - Fluid mobile navigation drawer, card hover elevations, and responsive layout.

---

## ⚙️ Environment Variables

### Frontend (`RecipeBook/frontend/food-blog-app/.env`)
```env
VITE_SUPABASE_URL=https://bthkmdjkvgzeycsmpjby.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_NeVAFxYYMkaZ2r2rsrv24w_a4X1UQDH
```

### Backend (`RecipeBook/backend/.env`)
```env
PORT=5000
SUPABASE_URL=https://bthkmdjkvgzeycsmpjby.supabase.co
SUPABASE_KEY=sb_publishable_NeVAFxYYMkaZ2r2rsrv24w_a4X1UQDH
SECRET_KEY=CONIE12345
```

---

## 🏃 Running the Application

### 1. Frontend (Vite + React)
```bash
cd RecipeBook/frontend/food-blog-app
npm install
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### 2. Optional Backend (Express + Supabase API)
The frontend communicates directly with Supabase, but the Express API is also fully migrated to Supabase if you wish to run it:
```bash
cd RecipeBook/backend
npm install
npm run dev
```
Runs at [http://localhost:5000](http://localhost:5000).
