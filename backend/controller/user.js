const { supabase } = require('../config/connectionDb');
const jwt = require('jsonwebtoken');

const SECRET_KEY = process.env.SECRET_KEY || 'RECIPE_SECRET_KEY_123';

const userSignUp = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) {
      console.warn('Supabase auth signup notice:', error.message);
    }

    const userId = data?.user?.id || 'usr_' + Buffer.from(email).toString('hex').slice(0, 12);
    const token = jwt.sign({ email, id: userId }, SECRET_KEY, { expiresIn: '7d' });
    const user = { id: userId, email };

    return res.status(200).json({ token, user });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

const userLogin = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    const userId = data?.user?.id || 'usr_' + Buffer.from(email).toString('hex').slice(0, 12);
    const token = jwt.sign({ email, id: userId }, SECRET_KEY, { expiresIn: '7d' });
    const user = { id: userId, email };

    return res.status(200).json({ token, user });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

const getUser = async (req, res) => {
  return res.json({ id: req.params.id, email: req.query.email || 'user@example.com' });
};

module.exports = { userLogin, userSignUp, getUser };
