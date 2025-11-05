import pool from "../database.js";

const Evento = {
  async crear({ titulo, descripcion, fecha, hora, lugar, cupo_max, id_creador }) {
    const [result] = await pool.query(
      `INSERT INTO eventos (titulo, descripcion, fecha, hora, lugar, cupo_max, id_creador)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [titulo, descripcion, fecha, hora, lugar, cupo_max, id_creador]
    );
    return result.insertId;
  },

  async obtenerTodos() {
    const [rows] = await pool.query(`
      SELECT e.*, u.nombre AS creador
      FROM eventos e
      LEFT JOIN usuarios u ON e.id_creador = u.id_usuario
      ORDER BY e.fecha DESC;
    `);
    return rows;
  },

  async obtenerPorId(id_evento) {
    const [rows] = await pool.query(
      `SELECT * FROM eventos WHERE id_evento = ?`,
      [id_evento]
    );
    return rows[0];
  },

  async actualizarEstado(id_evento, nuevoEstado) {
    const [result] = await pool.query(
      `UPDATE eventos SET estado = ? WHERE id_evento = ?`,
      [nuevoEstado, id_evento]
    );
    return result.affectedRows > 0;
  },



  
  // 🔹 NUEVO: actualizar todos los campos de un evento
  async actualizar(id_evento, { titulo, descripcion, fecha, hora, lugar, imagen, cupo_max, estado }) {
    const [result] = await pool.query(
      `UPDATE eventos
       SET titulo = ?, descripcion = ?, fecha = ?, hora = ?, lugar = ?, imagen = ?, cupo_max = ?, estado = ?
       WHERE id_evento = ?`,
      [titulo, descripcion, fecha, hora, lugar, imagen, cupo_max, estado, id_evento]
    );
    return result.affectedRows > 0;
  },

  // 🔹 NUEVO: eliminar un evento
  async eliminar(id_evento) {
    const [result] = await pool.query(
      `DELETE FROM eventos WHERE id_evento = ?`,
      [id_evento]
    );
    return result.affectedRows > 0;
  },

};


export default Evento;
