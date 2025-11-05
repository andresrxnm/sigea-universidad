const express = require("express");
const router = express.Router();
const {
  obtenerNotificaciones,
  crearNotificacion,
  editarNotificacion,
  eliminarNotificacion,
  marcarEnviada,
  marcarTodasEnviadas,
} = require("../controllers/notificacionesController");

// 🔹 Listar todas
router.get("/", obtenerNotificaciones);

// 🔹 Listar por usuario
router.get("/:usuario_id", obtenerNotificaciones);

// 🔹 Crear
router.post("/", crearNotificacion);

// 🔹 Editar
router.put("/:id", editarNotificacion);

// 🔹 Eliminar
router.delete("/:id", eliminarNotificacion);

// 🔹 Marcar como enviada
router.put("/:id/enviar", marcarEnviada);

// 🔹 Marcar todas como enviadas
router.put("/usuario/:usuario_id/enviar-todas", marcarTodasEnviadas);

module.exports = router;
