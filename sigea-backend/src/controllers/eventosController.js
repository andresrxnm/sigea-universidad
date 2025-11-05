const pool = require("../config/database");

// 🟢 Listar todos los eventos (ordenados por fecha y hora)
const listarEventos = async (req, res, next) => {
  try {
    const [eventos] = await pool.query(`
      SELECT e.*, u.nombre AS creador,
        (SELECT COUNT(*) 
         FROM inscripciones i 
         WHERE i.id_evento = e.id_evento AND i.estado='confirmado') AS total_inscritos
      FROM eventos e
      LEFT JOIN usuarios u ON e.id_creador = u.id_usuario
      ORDER BY e.fecha DESC, e.hora DESC
    `);

    const eventosConCupos = eventos.map(evento => ({
      ...evento,
      cupos_disponibles: evento.cupo_max - (evento.total_inscritos ?? 0)
    }));

    res.json(eventosConCupos);
  } catch (err) {
    next(err);
  }
};

// 🟢 Obtener un evento específico
const obtenerEvento = async (req, res, next) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query("SELECT * FROM eventos WHERE id_evento = ?", [id]);
    if (rows.length === 0) return res.status(404).json({ error: "Evento no encontrado" });
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
};

// 🟢 Crear un nuevo evento
const crearEvento = async (req, res, next) => {
  try {
    const { titulo, descripcion, fecha, hora, lugar, cupo_max, estado } = req.body;
    const id_creador = req.user?.id_usuario || null;

    if (!titulo || !fecha || !hora || !lugar || !cupo_max) {
      return res.status(400).json({ error: "Faltan campos obligatorios" });
    }

    const [result] = await pool.query(
      `INSERT INTO eventos (titulo, descripcion, fecha, hora, lugar, cupo_max, estado, id_creador)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [titulo, descripcion || "", fecha, hora, lugar, cupo_max, estado || "activo", id_creador]
    );

    const [nuevoEvento] = await pool.query("SELECT * FROM eventos WHERE id_evento = ?", [result.insertId]);
    res.status(201).json({ message: "✅ Evento creado con éxito", evento: nuevoEvento[0] });
  } catch (err) {
    next(err);
  }
};

// 🟡 Actualizar evento
// 🟡 Actualizar evento (con notificación automática a los inscritos)
const actualizarEvento = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { titulo, descripcion, fecha, hora, lugar, cupo_max, estado } = req.body;

    // 🔍 Obtener datos anteriores del evento antes de actualizar
    const [eventoAnterior] = await pool.query(
      "SELECT * FROM eventos WHERE id_evento = ?",
      [id]
    );

    if (eventoAnterior.length === 0) {
      return res.status(404).json({ error: "Evento no encontrado" });
    }

    const eventoPrevio = eventoAnterior[0];

    // 🔄 Actualizar el evento
    await pool.query(
      `UPDATE eventos 
       SET titulo=?, descripcion=?, fecha=?, hora=?, lugar=?, cupo_max=?, estado=? 
       WHERE id_evento=?`,
      [titulo, descripcion, fecha, hora, lugar, cupo_max, estado, id]
    );

    // 🟢 Verificar si cambió fecha, hora o lugar
    if (
      eventoPrevio.fecha !== fecha ||
      eventoPrevio.hora !== hora ||
      eventoPrevio.lugar !== lugar
    ) {
      // 🧾 Obtener los usuarios inscritos a este evento
      const [inscritos] = await pool.query(
        `SELECT id_usuario 
         FROM inscripciones 
         WHERE id_evento = ? AND estado = 'confirmado'`,
        [id]
      );

      // ✉️ Crear notificaciones para cada inscrito
      for (const usuario of inscritos) {
        const mensaje = `El evento "${titulo}" ha cambiado su ${
          eventoPrevio.fecha !== fecha
            ? "fecha"
            : eventoPrevio.hora !== hora
            ? "hora"
            : "lugar"
        }. Verifica los nuevos detalles.`;

        await pool.query(
          `INSERT INTO notificaciones (id_usuario, id_evento, tipo, mensaje, enviado, fecha_envio)
           VALUES (?, ?, 'info', ?, 0, NOW())`,
          [usuario.id_usuario, id, mensaje]
        );
      }
    }

    const [rows] = await pool.query("SELECT * FROM eventos WHERE id_evento = ?", [id]);
    res.json({ message: "✅ Evento actualizado correctamente", evento: rows[0] });
  } catch (err) {
    next(err);
  }
};


// 🔴 Eliminar evento
const eliminarEvento = async (req, res, next) => {
  try {
    const { id } = req.params;
    await pool.query("DELETE FROM eventos WHERE id_evento = ?", [id]);
    res.json({ ok: true, message: "🗑️ Evento eliminado correctamente" });
  } catch (err) {
    next(err);
  }
};

// 🟣 Ver inscritos por evento (para el administrador)
const verInscritosPorEvento = async (req, res, next) => {
  try {
    const { id_evento } = req.params;

    const [evento] = await pool.query(
      `SELECT titulo, cupo_max FROM eventos WHERE id_evento = ?`,
      [id_evento]
    );
    if (evento.length === 0) {
      return res.status(404).json({ error: "Evento no encontrado" });
    }

    const [inscritos] = await pool.query(
      `SELECT 
          i.id_inscripcion,
          u.id_usuario, u.nombre, u.correo, i.estado, i.posicion_lista_espera
       FROM inscripciones i
       JOIN usuarios u ON i.id_usuario = u.id_usuario
       WHERE i.id_evento = ?
       ORDER BY i.estado DESC, i.id_inscripcion ASC`,
      [id_evento]
    );

    const confirmados = inscritos.filter(i => i.estado === "confirmado").length;
    const enEspera = inscritos.filter(i => i.estado === "en_espera").length;

    res.json({
      evento: evento[0],
      total_confirmados: confirmados,
      total_espera: enEspera,
      inscritos
    });
  } catch (err) {
    next(err);
  }
};

// 🧨 NUEVO: Eliminar inscripción (admin desinscribe usuario)
const eliminarInscripcionDeEvento = async (req, res, next) => {
  try {
    const { id_evento, id_usuario } = req.params;

    const [result] = await pool.query(
      `DELETE FROM inscripciones WHERE id_evento = ? AND id_usuario = ?`,
      [id_evento, id_usuario]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Inscripción no encontrada" });
    }

    res.json({ ok: true, message: "🗑️ Usuario eliminado del evento correctamente" });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  listarEventos,
  obtenerEvento,
  crearEvento,
  actualizarEvento,
  eliminarEvento,
  verInscritosPorEvento,
  eliminarInscripcionDeEvento, // ✅ nuevo export
};
