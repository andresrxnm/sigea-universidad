const express = require("express");
const router = express.Router();
const inscripcionesController = require("../controllers/inscripcionesController");

// Crear una inscripción
router.post("/", inscripcionesController.crearInscripcion);

// Listar todas las inscripciones
router.get("/", inscripcionesController.listarInscripciones);

// Obtener inscripciones de un usuario específico
router.get("/usuario/:id_usuario", inscripcionesController.obtenerMisInscripciones);

// Cancelar inscripción
router.delete("/:id_inscripcion", inscripcionesController.cancelarInscripcion);

// ✅ Ver inscritos por evento
router.get("/evento/:id_evento", inscripcionesController.obtenerPorEvento);

module.exports = router;
