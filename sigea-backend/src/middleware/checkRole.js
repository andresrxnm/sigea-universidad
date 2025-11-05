// src/middleware/checkRole.js
// rolesPermitidos: array con roles en minúscula, ej: ["administrador", "docente"]

const checkRole = (rolesPermitidos) => {
  return (req, res, next) => {
    const userRole = req.user.rol; // viene de verifyToken
    if (!rolesPermitidos.includes(userRole)) {
      return res.status(403).json({ error: 'No tienes permiso para realizar esta acción' });
    }
    next();
  };
};

module.exports = checkRole;
