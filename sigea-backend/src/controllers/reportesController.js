const pool = require("../config/database");

// Resumen general: total usuarios, eventos e inscripciones
const obtenerResumen = async (req, res) => {
  try {
    const [usuarios] = await pool.query("SELECT COUNT(*) AS total FROM usuarios");
    const [eventos] = await pool.query("SELECT COUNT(*) AS total FROM eventos");
    const [inscripciones] = await pool.query("SELECT COUNT(*) AS total FROM inscripciones");

    res.json({
      ok: true,
      data: {
        usuarios: usuarios[0].total,
        eventos: eventos[0].total,
        inscripciones: inscripciones[0].total
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, msg: "Error al obtener resumen" });
  }
};

// Estadísticas por evento
const obtenerEstadisticas = async (req, res) => {
  try {
    const [eventos] = await pool.query(`
      SELECT e.id_evento, e.titulo, e.cupo_max,
        COUNT(i.id_inscripcion) AS total_inscritos,
        SUM(CASE WHEN i.estado='confirmado' THEN 1 ELSE 0 END) AS confirmados,
        SUM(CASE WHEN i.estado='espera' THEN 1 ELSE 0 END) AS espera,
        SUM(CASE WHEN i.estado='cancelado' THEN 1 ELSE 0 END) AS cancelados
      FROM eventos e
      LEFT JOIN inscripciones i ON e.id_evento = i.id_evento
      GROUP BY e.id_evento
      ORDER BY e.fecha ASC
    `);

    res.json({ ok: true, data: eventos });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, msg: "Error al obtener estadísticas" });
  }
};

module.exports = {
  obtenerResumen,
  obtenerEstadisticas
};
