// middleware/authMiddleware.js

const supabase = require('../utils/supabase');

const protect = async (req, res, next) => {
  let token;

  // Check if token is in Authorization header
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // Get token from header
      token = req.headers.authorization.split(' ')[1];

      // Verify token with Supabase
      // This will check the JWT signature and expiry
      const { data: { user, session }, error } = await supabase.auth.getUser(token);

      if (error || !user) {
        // If there's an error or no user, token is invalid or expired
        console.error('Supabase authentication error:', error?.message || 'No user found with token');
        return res.status(401).json({ error: 'Not authorized, token failed or expired.' });
      }

      // Attach the user and session to the request object
      req.user = user;
      req.session = session;
      next(); // Proceed to the next middleware/route handler
    } catch (error) {
      console.error('Token processing error:', error);
      res.status(401).json({ error: 'Not authorized, token invalid or malformed.' });
    }
  }

  if (!token) {
    res.status(401).json({ error: 'Not authorized, no token.' });
  }
};

module.exports = protect;