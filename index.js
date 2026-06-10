const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// In-memory database
let peliculas = [
  { id: 1, titulo: "El Padrino", genero: "Drama", calificacion: 9.2 },
  { id: 2, titulo: "Inception", genero: "Ciencia Ficción", calificacion: 8.8 },
  { id: 3, titulo: "El Rey León", genero: "Animación", calificacion: 8.5 }
];
let nextId = 4;

// GET all movies
app.get('/api/peliculas', (req, res) => {
  res.json({ success: true, data: peliculas, total: peliculas.length });
});

// GET movie by ID
app.get('/api/peliculas/:id', (req, res) => {
  const pelicula = peliculas.find(p => p.id === parseInt(req.params.id));
  if (!pelicula) {
    return res.status(404).json({ success: false, message: 'Película no encontrada' });
  }
  res.json({ success: true, data: pelicula });
});

// POST create movie
app.post('/api/peliculas', (req, res) => {
  const { titulo, genero, calificacion } = req.body;

  if (!titulo || !genero || calificacion === undefined) {
    return res.status(400).json({
      success: false,
      message: 'Campos requeridos: titulo, genero, calificacion'
    });
  }

  if (calificacion < 0 || calificacion > 10) {
    return res.status(400).json({
      success: false,
      message: 'La calificación debe estar entre 0 y 10'
    });
  }

  const nuevaPelicula = { id: nextId++, titulo, genero, calificacion };
  peliculas.push(nuevaPelicula);
  res.status(201).json({ success: true, data: nuevaPelicula, message: 'Película creada exitosamente' });
});

// PUT update movie
app.put('/api/peliculas/:id', (req, res) => {
  const index = peliculas.findIndex(p => p.id === parseInt(req.params.id));
  if (index === -1) {
    return res.status(404).json({ success: false, message: 'Película no encontrada' });
  }

  const { titulo, genero, calificacion } = req.body;
  if (calificacion !== undefined && (calificacion < 0 || calificacion > 10)) {
    return res.status(400).json({
      success: false,
      message: 'La calificación debe estar entre 0 y 10'
    });
  }

  peliculas[index] = {
    ...peliculas[index],
    titulo: titulo || peliculas[index].titulo,
    genero: genero || peliculas[index].genero,
    calificacion: calificacion !== undefined ? calificacion : peliculas[index].calificacion
  };

  res.json({ success: true, data: peliculas[index], message: 'Película actualizada exitosamente' });
});

// DELETE movie
app.delete('/api/peliculas/:id', (req, res) => {
  const index = peliculas.findIndex(p => p.id === parseInt(req.params.id));
  if (index === -1) {
    return res.status(404).json({ success: false, message: 'Película no encontrada' });
  }

  const eliminada = peliculas.splice(index, 1)[0];
  res.json({ success: true, data: eliminada, message: 'Película eliminada exitosamente' });
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'API REST - Gestión de Películas',
    version: '1.0.0',
    endpoints: {
      'GET    /api/peliculas':        'Obtener todas las películas',
      'GET    /api/peliculas/:id':    'Obtener película por ID',
      'POST   /api/peliculas':        'Crear nueva película',
      'PUT    /api/peliculas/:id':    'Actualizar película',
      'DELETE /api/peliculas/:id':    'Eliminar película'
    }
  });
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});

module.exports = app;
