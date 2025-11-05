// src/middleware/verifyToken.js
const jwt = require('jsonwebtoken');
require('dotenv').config();

// 👇 Genera una clave única en cada reinicio del servidor
if (!process.env.SERVER_START_KEY) {
  process.env.SERVER_START_KEY = Date.now().toString();
}

const verifyToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(403).json({ error: 'Token no proporcionado' });
  }

  try {
    // 👇 Usa la clave que cambia en cada reinicio
    const decoded = jwt.verify(token, process.env.JWT_SECRET + process.env.SERVER_START_KEY);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Token inválido o expirado' });
  }
};

module.exports = verifyToken;
