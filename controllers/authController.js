// controllers/authController.js

const supabase = require('../utils/supabase');

// @desc    Register a new user
// @route   POST /api/auth/signup
// @access  Public
exports.signup = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Please provide email and password' });
  }

  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    // Depending on your Supabase email confirmation settings:
    if (data.user && data.session) {
      // User signed up and logged in automatically (if email confirmation is off)
      res.status(201).json({ 
        message: 'User registered successfully and logged in.',
        user: data.user,
        session: data.session
      });
    } else if (data.user && !data.session) {
      // User registered, but needs to confirm email (if email confirmation is on)
      res.status(200).json({ 
        message: 'User registered successfully. Please check your email to confirm your account.',
        user: data.user
      });
    } else {
      // General case if data is unexpectedly structured
      res.status(200).json({ message: 'User registration process initiated. Check your email for next steps.' });
    }
    
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ error: 'Server error during signup.' });
  }
};

// @desc    Log in a user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Please provide email and password' });
  }

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return res.status(401).json({ error: error.message }); // 401 Unauthorized for bad credentials
    }

    // On successful login, data will contain user and session
    res.status(200).json({ 
      message: 'Logged in successfully.',
      user: data.user,
      session: data.session
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Server error during login.' });
  }
};

// @desc    Log out a user
// @route   POST /api/auth/logout
// @access  Private (but handled by Supabase, so simple call)
exports.logout = async (req, res) => {
  try {
    const { error } = await supabase.auth.signOut();

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    res.status(200).json({ message: 'Logged out successfully.' });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({ error: 'Server error during logout.' });
  }
};

// @desc    Get current authenticated user (optional, but useful)
// @route   GET /api/auth/me
// @access  Private (requires authentication middleware)
exports.getMe = async (req, res) => {
  // The 'req.user' object will be populated by the protect middleware
  if (!req.user) {
    return res.status(401).json({ error: 'Not authorized, no user found' });
  }
  res.status(200).json({ user: req.user });
};