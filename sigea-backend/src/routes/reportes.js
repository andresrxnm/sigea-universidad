const express = require("express");
const router = express.Router();
const { obtenerResumen, obtenerEstadisticas } = require("../controllers/reportesController");


router.get("/resumen", obtenerResumen);       // GET http://localhost:4000/api/reportes/resumen
router.get("/estadisticas", obtenerEstadisticas); // GET http://localhost:4000/api/reportes/estadisticas

module.exports = router;
