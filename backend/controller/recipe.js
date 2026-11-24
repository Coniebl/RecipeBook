const { supabase } = require('../config/connectionDb');
const multer = require('multer');
const fs = require('fs');
const path = require('path');

// Ensure upload directory exists
const uploadDir = path.join(__dirname, '../public/images');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const filename = Date.now() + '-' + file.originalname.replace(/\s+/g, '_');
    cb(null, filename);
  },
});

const upload = multer({ storage: storage });

const getRecipes = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('recipes')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return res.json(data || []);
  } catch (err) {
    console.error('Error getting recipes:', err);
    return res.status(500).json({ message: err.message });
  }
};

const getRecipe = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('recipes')
      .select('*')
      .eq('id', req.params.id)
      .single();

    if (error) return res.status(404).json({ message: 'Recipe not found' });
    return res.json(data);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

const addRecipe = async (req, res) => {
  try {
    const { title, ingredients, instructions, time, category, cover_image, user_email } = req.body;

    if (!title || !instructions) {
      return res.status(400).json({ message: "Required fields (title, instructions) can't be empty" });
    }

    // Determine cover image: either uploaded file converted to base64/URL or provided in body
    let finalCoverImage = cover_image || req.body.coverImage || null;
    if (req.file) {
      try {
        const fileData = fs.readFileSync(req.file.path);
        const mimeType = req.file.mimetype || 'image/jpeg';
        finalCoverImage = `data:${mimeType};base64,${fileData.toString('base64')}`;
      } catch (e) {
        finalCoverImage = `/images/${req.file.filename}`;
      }
    }

    // Parse ingredients safely
    let ingList = [];
    if (Array.isArray(ingredients)) {
      ingList = ingredients;
    } else if (typeof ingredients === 'string') {
      try {
        ingList = JSON.parse(ingredients);
      } catch {
        ingList = ingredients
          .split('\n')
          .flatMap((i) => i.split(','))
          .map((i) => i.trim())
          .filter(Boolean);
      }
    }

    const payload = {
      title: title.trim(),
      instructions: instructions.trim(),
      ingredients: ingList,
      time: time || '30 mins',
      category: category || 'General',
      cover_image: finalCoverImage,
      user_email: user_email || (req.user ? req.user.email : null),
      user_id: req.user ? req.user.id : null,
      is_favorite: false,
    };

    const { data, error } = await supabase
      .from('recipes')
      .insert([payload])
      .select();

    if (error) throw error;
    return res.status(201).json(data?.[0]);
  } catch (err) {
    console.error('Error adding recipe:', err);
    return res.status(500).json({ message: err.message });
  }
};

const editRecipe = async (req, res) => {
  try {
    const { title, ingredients, instructions, time, category, cover_image } = req.body;
    let updates = {};

    if (title) updates.title = title;
    if (instructions) updates.instructions = instructions;
    if (time) updates.time = time;
    if (category) updates.category = category;

    if (ingredients) {
      if (Array.isArray(ingredients)) {
        updates.ingredients = ingredients;
      } else if (typeof ingredients === 'string') {
        try {
          updates.ingredients = JSON.parse(ingredients);
        } catch {
          updates.ingredients = ingredients
            .split('\n')
            .flatMap((i) => i.split(','))
            .map((i) => i.trim())
            .filter(Boolean);
        }
      }
    }

    if (req.file) {
      const fileData = fs.readFileSync(req.file.path);
      const mimeType = req.file.mimetype || 'image/jpeg';
      updates.cover_image = `data:${mimeType};base64,${fileData.toString('base64')}`;
    } else if (cover_image) {
      updates.cover_image = cover_image;
    }

    const { data, error } = await supabase
      .from('recipes')
      .update(updates)
      .eq('id', req.params.id)
      .select();

    if (error) throw error;
    return res.json(data?.[0]);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

const deleteRecipe = async (req, res) => {
  try {
    const { error } = await supabase
      .from('recipes')
      .delete()
      .eq('id', req.params.id);

    if (error) throw error;
    return res.json({ status: 'ok' });
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
};

module.exports = { getRecipes, getRecipe, addRecipe, editRecipe, deleteRecipe, upload };
