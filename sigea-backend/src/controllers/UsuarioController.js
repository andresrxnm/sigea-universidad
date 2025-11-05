const pool = require("../config/database");

// 📋 Listar todos los usuarios
const listarUsuarios = async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM usuarios");
    res.json(rows);
  } catch (error) {
    console.error("❌ Error al listar usuarios:", error.message);
    res.status(500).json({ error: "Error al listar usuarios" });
  }
};

// 🧩 Obtener un usuario por ID
const obtenerUsuario = async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM usuarios WHERE id_usuario = ?", [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: "Usuario no encontrado" });
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ error: "Error al obtener usuario" });
  }
};

// ✏️ Actualizar usuario
const actualizarUsuario = async (req, res) => {
  try {
    const { nombre, correo, id_rol } = req.body;
    await pool.query(
      "UPDATE usuarios SET nombre = ?, correo = ?, id_rol = ? WHERE id_usuario = ?",
      [nombre, correo, id_rol, req.params.id]
    );
    res.json({ ok: true, message: "Usuario actualizado correctamente" });
  } catch (error) {
    console.error("❌ Error al actualizar usuario:", error.message);
    res.status(500).json({ error: "Error al actualizar usuario" });
  }
};
const eliminarUsuario = async (req, res) => {
  try {
    const { id } = req.params;
    console.log("🗑️ Eliminando usuario con ID:", id);

    if (!id) {
      return res.status(400).json({ message: "ID de usuario no proporcionado" });
    }

    const [result] = await pool.query("DELETE FROM usuarios WHERE id_usuario = ?", [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }

    res.json({ ok: true, message: "Usuario eliminado correctamente" });
  } catch (error) {
    console.error("❌ Error al eliminar usuario:", error.message);
    res.status(500).json({ message: "Error al eliminar usuario" });
  }
};


// Exportar correctamente ✅
module.exports = {
  listarUsuarios,
  obtenerUsuario,
  actualizarUsuario,
  eliminarUsuario,
};
