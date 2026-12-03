
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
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

// Configuración de seguridad HTTP
app.use(helmet({
    contentSecurityPolicy: false
}));

// Configuración CORS
app.use(cors({
    origin: process.env.CLIENT_URL || `http://localhost:${PORT}`,
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

// Configuración para recibir datos
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({
    extended: true,
    limit: "10kb"
}));

// Servir los archivos del frontend
app.use(express.static(path.join(__dirname, "../public")));

// Rutas del sistema
app.use("/api/usuarios", usuarioRoutes);
app.use("/api/roles", rolRoutes);
app.use("/api/vehiculos", vehiculoRoutes);
app.use("/api/parqueaderos", parqueaderoRoutes);
app.use("/api/cupos", cupoRoutes);
app.use("/api/tickets", ticketRoutes);
app.use("/api/tarifas", tarifaRoutes);
app.use("/api/pagos", pagoRoutes);

// Ruta para recursos API inexistentes
app.use("/api", (req, res) => {
    res.status(404).json({
        mensaje: "La ruta solicitada no existe"
    });
});

// Manejo de errores generales
app.use((error, req, res, next) => {
    console.error("Error del servidor:", error.message);

    if (res.headersSent) {
        return next(error);
    }

    if (error.type === "entity.parse.failed") {
        return res.status(400).json({
            mensaje: "El formato de los datos enviados no es válido"
        });
    }

    if (error.type === "entity.too.large") {
        return res.status(413).json({
            mensaje: "Los datos enviados superan el tamaño permitido"
        });
    }

    res.status(error.status || 500).json({
        mensaje: "Ocurrió un error interno en el servidor"
    });
});

// Iniciar servidor después de conectar la base de datos
const iniciarServidor = async () => {
    try {
        await conectarDB();

        app.listen(PORT, () => {
            console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
        });

    } catch (error) {
        console.error("No fue posible iniciar el servidor:", error.message);
        process.exit(1);
    }
};

iniciarServidor();
