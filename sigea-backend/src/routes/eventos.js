// src/routes/eventos.js
const express = require("express");
const router = express.Router();
const eventosController = require("../controllers/eventosController");
const verifyToken = require("../middleware/verifyToken");
const checkRole = require("../middleware/checkRole");

// 🔹 Todos pueden ver eventos
router.get("/", eventosController.listarEventos);
router.get("/:id", eventosController.obtenerEvento);

// 🔹 Admin y Docente pueden crear, actualizar o eliminar
router.post(
  "/",
  verifyToken,
  checkRole(["administrador", "docente"]),
  eventosController.crearEvento
);

router.put(
  "/:id",
  verifyToken,
  checkRole(["administrador", "docente"]),
  eventosController.actualizarEvento
);

router.delete(
  "/:id",
  verifyToken,
  checkRole(["administrador", "docente"]),
  eventosController.eliminarEvento
);

module.exports = router;
