const pool = require("../config/database");

// Crear inscripción
exports.crearInscripcion = async (req, res) => {
  try {
    const { id_usuario, id_evento } = req.body;
    if (!id_usuario || !id_evento)
      return res.status(400).json({ error: "Faltan datos obligatorios." });

    // Verificar si ya está inscrito
    const [existe] = await pool.query(
      "SELECT * FROM inscripciones WHERE id_usuario = ? AND id_evento = ?",
      [id_usuario, id_evento]
    );
    if (existe.length > 0)
      return res.status(400).json({ ok: false, error: "Ya estás inscrito en este evento." });

    // Obtener cupos
    const [evento] = await pool.query("SELECT cupo_max FROM eventos WHERE id_evento = ?", [id_evento]);
    if (evento.length === 0)
      return res.status(404).json({ error: "Evento no encontrado." });

    const cupoMaximo = evento[0].cupo_max;
    const [inscritos] = await pool.query(
      "SELECT COUNT(*) AS total FROM inscripciones WHERE id_evento = ? AND estado = 'confirmado'",
      [id_evento]
    );
    const totalInscritos = inscritos[0].total;

    if (totalInscritos >= cupoMaximo)
      return res.status(400).json({ ok: false, error: "⚠️ Este evento ya alcanzó el límite de cupos." });

    await pool.query(
      "INSERT INTO inscripciones (id_usuario, id_evento, estado) VALUES (?, ?, 'confirmado')",
      [id_usuario, id_evento]
    );

    res.json({ ok: true, mensaje: "✅ Inscripción confirmada correctamente." });
  } catch (error) {
    console.error("❌ Error al crear inscripción:", error);
    res.status(500).json({ error: "Error al crear la inscripción." });
  }
};

// Listar todas las inscripciones
exports.listarInscripciones = async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM inscripciones");
    res.json({ ok: true, data: rows });
  } catch (error) {
    console.error("❌ Error al listar inscripciones:", error);
    res.status(500).json({ error: "Error al listar inscripciones." });
  }
};

// Inscripciones de un usuario
exports.obtenerMisInscripciones = async (req, res) => {
  try {
    const { id_usuario } = req.params;
    const [rows] = await pool.query(
      `SELECT i.id_inscripcion, i.estado, e.id_evento, e.titulo, e.descripcion, e.fecha, e.hora, e.lugar, e.cupo_max,
        (SELECT COUNT(*) FROM inscripciones WHERE id_evento = e.id_evento AND estado = 'confirmado') AS cupo_actual
       FROM inscripciones i
       JOIN eventos e ON i.id_evento = e.id_evento
       WHERE i.id_usuario = ?
       ORDER BY e.fecha DESC`,
      [id_usuario]
    );
    res.json({ ok: true, data: rows });
  } catch (error) {
    console.error("❌ Error al obtener inscripciones del usuario:", error);
    res.status(500).json({ error: "No se pudieron cargar tus inscripciones." });
  }
};

// Cancelar inscripción
exports.cancelarInscripcion = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    const { id_inscripcion } = req.params;
    const [inscripcion] = await connection.query(
      "SELECT * FROM inscripciones WHERE id_inscripcion = ?",
      [id_inscripcion]
    );
    if (inscripcion.length === 0)
      return res.status(404).json({ error: "Inscripción no encontrada." });

    await connection.query("DELETE FROM inscripciones WHERE id_inscripcion = ?", [id_inscripcion]);
    res.json({ ok: true, mensaje: "Inscripción cancelada correctamente." });
  } catch (error) {
    console.error("❌ Error al cancelar inscripción:", error);
    res.status(500).json({ error: "No se pudo cancelar la inscripción." });
  } finally {
    connection.release();
  }
};

// Ver inscritos por evento
exports.obtenerPorEvento = async (req, res) => {
  try {
    const { id_evento } = req.params;
    const [rows] = await pool.query(
      `SELECT i.id_inscripcion, i.estado, u.nombre, u.correo
       FROM inscripciones i
       INNER JOIN usuarios u ON i.id_usuario = u.id_usuario
       WHERE i.id_evento = ?`,
      [id_evento]
    );
    res.json({ ok: true, data: rows });
  } catch (error) {
    console.error("❌ Error al obtener inscritos:", error);
    res.status(500).json({ error: "Error al obtener los inscritos del evento." });
  }
};
