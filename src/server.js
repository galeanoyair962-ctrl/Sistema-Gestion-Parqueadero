
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");
const conectarDB = require("./config/database");

// Importar rutas
const usuarioRoutes = require("./routes/usuarioRoutes");
const rolRoutes = require("./routes/rolRoutes");
const vehiculoRoutes = require("./routes/vehiculoRoutes");
const parqueaderoRoutes = require("./routes/parqueaderoRoutes");
const cupoRoutes = require("./routes/cupoRoutes");
const ticketRoutes = require("./routes/ticketRoutes");
const tarifaRoutes = require("./routes/tarifaRoutes");
const pagoRoutes = require("./routes/pagoRoutes");

const app = express();
const PORT = process.env.PORT || 3000;

// Configuraciones
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir los archivos del frontend
app.use(express.static(path.join(__dirname, "../public")));

// Ruta principal
app.get("/", (req, res) => {
    res.json({
        mensaje: "Sistema de Gestión Integral para el Control Vehicular en Parqueaderos",
        estado: "Servidor funcionando correctamente"
    });
});

// Rutas del sistema
app.use("/api/usuarios", usuarioRoutes);
app.use("/api/roles", rolRoutes);
app.use("/api/vehiculos", vehiculoRoutes);
app.use("/api/parqueaderos", parqueaderoRoutes);
app.use("/api/cupos", cupoRoutes);
app.use("/api/tickets", ticketRoutes);
app.use("/api/tarifas", tarifaRoutes);
app.use("/api/pagos", pagoRoutes);

// Iniciar servidor
const iniciarServidor = async () => {
    await conectarDB();

    app.listen(PORT, () => {
        console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
    });
};

iniciarServidor();
