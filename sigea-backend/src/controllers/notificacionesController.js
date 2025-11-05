const pool = require("../config/database");

// ✅ Listar todas o por usuario
const obtenerNotificaciones = async (req, res) => {
  try {
    const { usuario_id } = req.params;
    let query = `
      SELECT n.id_notificacion, n.tipo, n.mensaje, n.fecha_envio, n.enviado,
             e.titulo AS evento, u.nombre AS usuario
      FROM notificaciones n
      LEFT JOIN eventos e ON n.id_evento = e.id_evento
      LEFT JOIN usuarios u ON n.id_usuario = u.id_usuario
    `;

    const params = [];
    if (usuario_id) {
      query += " WHERE n.id_usuario = ?";
      params.push(usuario_id);
    }

    query += " ORDER BY n.fecha_envio DESC";

    const [notificaciones] = await pool.query(query, params);
    res.json({ ok: true, data: notificaciones });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, msg: "Error al obtener notificaciones" });
  }
};

// ✅ Crear nueva
const crearNotificacion = async (req, res) => {
  try {
    const { id_usuario, id_evento, tipo, mensaje } = req.body;
   const [resultado] = await pool.query(
  `INSERT INTO notificaciones (id_usuario, id_evento, tipo, mensaje, fecha_envio)
   VALUES (?, ?, ?, ?, NOW())`,
  [id_usuario, id_evento || null, tipo || "info", mensaje]
);

    res.json({ ok: true, msg: "Notificación creada", id_notificacion: resultado.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, msg: "Error al crear notificación" });
  }
};

// ✅ Editar notificación
const editarNotificacion = async (req, res) => {
  try {
    const { id } = req.params;
    const { id_usuario, id_evento, tipo, mensaje } = req.body;
    await pool.query(
      `UPDATE notificaciones
       SET id_usuario = ?, id_evento = ?, tipo = ?, mensaje = ?
       WHERE id_notificacion = ?`,
      [id_usuario, id_evento || null, tipo, mensaje, id]
    );
    res.json({ ok: true, msg: "Notificación actualizada" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, msg: "Error al editar notificación" });
  }
};

// ✅ Eliminar
const eliminarNotificacion = async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query(`DELETE FROM notificaciones WHERE id_notificacion = ?`, [id]);
    res.json({ ok: true, msg: "Notificación eliminada" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, msg: "Error al eliminar notificación" });
  }
};

// ✅ Marcar como enviadas
const marcarEnviada = async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query(
      `UPDATE notificaciones SET enviado = 1, fecha_envio = NOW() WHERE id_notificacion = ?`,
      [id]
    );
    res.json({ ok: true, msg: "Notificación marcada como enviada" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, msg: "Error al actualizar notificación" });
  }
};

const marcarTodasEnviadas = async (req, res) => {
  try {
    const { usuario_id } = req.params;
    await pool.query(
      `UPDATE notificaciones SET enviado = 1, fecha_envio = NOW() WHERE id_usuario = ?`,
      [usuario_id]
    );
    res.json({ ok: true, msg: "Todas las notificaciones marcadas como enviadas" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, msg: "Error al actualizar notificaciones" });
  }
};

module.exports = {
  obtenerNotificaciones,
  crearNotificacion,
  editarNotificacion,
  eliminarNotificacion,
  marcarEnviada,
  marcarTodasEnviadas,
};
