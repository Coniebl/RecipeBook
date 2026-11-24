import React from 'react';
import { FaHeart } from 'react-icons/fa';

export default function Footer() {
  return (
    <footer className="app-footer">
      <div className="footer-content">
        <p>
          FoodieLog &bull; Crafted with <FaHeart color="#e63946" size={12} /> for food lovers everywhere.
        </p>
        <p className="copyright">&copy; {new Date().getFullYear()} FoodieLog. Powered by Supabase.</p>
      </div>
    </footer>
  );
}
