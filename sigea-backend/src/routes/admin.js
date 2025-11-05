const express = require("express");
const router = express.Router();
const usuariosController = require("../controllers/UsuarioController");


// 🔹 Listar todos
router.get("/", usuariosController.listarUsuarios);

// 🔹 Obtener uno
router.get("/:id", usuariosController.obtenerUsuario);

// 🔹 Actualizar
router.put("/:id", usuariosController.actualizarUsuario);

// 🔹 Eliminar
router.delete("/:id", usuariosController.eliminarUsuario);

module.exports = router;
