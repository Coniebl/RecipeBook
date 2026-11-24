const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || 'https://bthkmdjkvgzeycsmpjby.supabase.co';
const SUPABASE_KEY = process.env.SUPABASE_KEY || process.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_NeVAFxYYMkaZ2r2rsrv24w_a4X1UQDH';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const connectDb = async () => {
  try {
    const { data, error } = await supabase.from('recipes').select('id').limit(1);
    if (error) {
      console.warn('Supabase connection warning:', error.message);
    } else {
      console.log('Connected to Supabase successfully!');
    }
  } catch (err) {
    console.error('Supabase connection error:', err.message);
  }
};

module.exports = { connectDb, supabase };
