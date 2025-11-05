// src/controllers/authController.js
const pool = require('../config/database');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

// Registro de usuario
const register = async (req, res, next) => {
  try {
    const { nombre, correo, contraseña, id_rol } = req.body;

    if (!nombre || !correo || !contraseña) {
      return res.status(400).json({ error: 'Todos los campos son obligatorios' });
    }

    // Verificar si el correo ya existe
    const [existe] = await pool.query('SELECT * FROM usuarios WHERE correo = ?', [correo]);
    if (existe.length > 0) {
      return res.status(400).json({ error: 'El correo ya está registrado' });
    }

    // Encriptar contraseña
    const hash = await bcrypt.hash(contraseña, 10);

    // Insertar usuario (rol por defecto = estudiante → id 3)
    const [result] = await pool.query(
      'INSERT INTO usuarios (nombre, correo, contraseña, id_rol) VALUES (?, ?, ?, ?)',
      [nombre, correo, hash, id_rol || 3]
    );

    res.status(201).json({ ok: true, message: 'Usuario registrado correctamente', id: result.insertId });
  } catch (err) {
    next(err);
  }
};

// Login de usuario
const login = async (req, res, next) => {
  try {
    const { correo, contraseña } = req.body;

    if (!correo || !contraseña) {
      return res.status(400).json({ error: 'Debes ingresar correo y contraseña' });
    }

    // Traer usuario junto con su rol
    const [rows] = await pool.query(
      `SELECT u.*, r.nombre_rol 
       FROM usuarios u 
       JOIN roles r ON u.id_rol = r.id_rol 
       WHERE u.correo = ?`,
      [correo]
    );

    if (rows.length === 0) {
      return res.status(400).json({ error: 'Usuario no encontrado' });
    }

    const usuario = rows[0];

    // Verificar contraseña
    const valid = await bcrypt.compare(contraseña, usuario.contraseña);
    if (!valid) {
      return res.status(401).json({ error: 'Contraseña incorrecta' });
    }

    // Crear token con rol normalizado
  const token = jwt.sign(
  {
    id_usuario: usuario.id_usuario,
    nombre: usuario.nombre,
    rol: usuario.nombre_rol.toLowerCase().trim(),
  },
  process.env.JWT_SECRET + process.env.SERVER_START_KEY, // 🔥 cambia con cada reinicio
  { expiresIn: '4h' }
);

    res.json({
      ok: true,
      message: 'Inicio de sesión exitoso',
      token,
      usuario: {
        id_usuario: usuario.id_usuario,
        nombre: usuario.nombre,
        correo: usuario.correo,
        rol: usuario.nombre_rol.toLowerCase().trim(),
      },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { register, login };


