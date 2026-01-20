const jwt = require('jsonwebtoken');

const requireAdmin = (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

  if (!token) {
    return res.status(401).json({ error: 'missing_token' });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'dev_secret');
    if (payload.role !== 'admin') {
      return res.status(403).json({ error: 'forbidden' });
    }
    req.admin = payload;
    return next();
  } catch (error) {
    return res.status(401).json({ error: 'invalid_token' });
  }
};

const requireUser = (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

  if (!token) {
    return res.status(401).json({ error: 'missing_token' });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'dev_secret');
    if (payload.role !== 'user') {
      return res.status(403).json({ error: 'forbidden' });
    }
    req.user = payload;
    return next();
  } catch (error) {
    return res.status(401).json({ error: 'invalid_token' });
  }
};

module.exports = { requireAdmin, requireUser };
