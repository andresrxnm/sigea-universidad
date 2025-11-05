require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
// 🔥 Cada vez que el servidor se reinicie, esta clave cambia
process.env.SERVER_START_KEY = Date.now().toString();

const pingRouter = require('./routes/ping');
const eventosRouter = require('./routes/eventos');
const authRouter = require('./routes/auth');
const adminRouter = require('./routes/admin'); // ✅ Router de usuarios (admin)
const inscripcionesRouter = require("./routes/inscripciones");
const reportesRoutes = require("./routes/reportes");
const notificacionesRouter = require("./routes/notificaciones");




const app = express();
const PORT = process.env.PORT || 4000;

// 🔹 Middlewares
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

// 🔹 Rutas principales
app.use('/api/ping', pingRouter);
app.use('/api/eventos', eventosRouter);
app.use('/api/auth', authRouter);
app.use('/api/usuarios', adminRouter); // ✅ Montado correctamente
app.use("/api/inscripciones", inscripcionesRouter);
app.use("/api/reportes", reportesRoutes);
app.use("/api/notificaciones", notificacionesRouter);


// 🔹 Prueba de conexión a la base de datos
const pool = require('./config/database');
app.get('/api/dbtest', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT NOW() AS hora');
    res.json({ ok: true, db_connected: true, hora: rows[0].hora });
  } catch (error) {
    console.error('❌ Error al conectar con la BD:', error.message);
    res.status(500).json({ ok: false, error: error.message });
  }
});

// 🔹 Manejo global de errores
app.use((err, req, res, next) => {
  console.error('🔥 Error del servidor:', err);
  res.status(500).json({ error: 'Error del servidor', details: err.message });
});

// 🔹 Servidor en marcha
app.listen(PORT, () => {
  console.log(`🚀 Servidor ejecutándose en http://localhost:${PORT}`);
  console.log('✅ Rutas activas:');
  console.log('   GET    /api/usuarios');
  console.log('   GET    /api/usuarios/:id');
  console.log('   PUT    /api/usuarios/:id');
  console.log('   DELETE /api/usuarios/:id');
});
