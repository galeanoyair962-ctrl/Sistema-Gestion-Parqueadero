
const Parqueadero = require("../models/Parqueadero");

// Registrar un nuevo parqueadero
const registrarParqueadero = async (req, res) => {
    try {
        const {
            nombre,
            direccion,
            ciudad,
            capacidadTotal,
            descripcion
        } = req.body;

        // Validar campos obligatorios
        if (
            !nombre ||
            !direccion ||
            !ciudad ||
            capacidadTotal === undefined ||
            capacidadTotal === null ||
            capacidadTotal === ""
        ) {
            return res.status(400).json({
                mensaje: "Todos los campos obligatorios deben estar completos"
            });
        }

        // Validar tipos de datos
        if (
            typeof nombre !== "string" ||
            typeof direccion !== "string" ||
            typeof ciudad !== "string" ||
            (descripcion !== undefined && typeof descripcion !== "string")
        ) {
            return res.status(400).json({
                mensaje: "Los datos enviados no tienen un formato válido"
            });
        }

        // Normalizar datos
        const nombreNormalizado = nombre.trim();
        const direccionNormalizada = direccion.trim();
        const ciudadNormalizada = ciudad.trim();
        const descripcionNormalizada =
            typeof descripcion === "string" ? descripcion.trim() : "";

        if (
            !nombreNormalizado ||
            !direccionNormalizada ||
            !ciudadNormalizada
        ) {
            return res.status(400).json({
                mensaje: "Los campos obligatorios no pueden estar vacíos"
            });
        }

        // Validar capacidad
        const capacidad = Number(capacidadTotal);

        if (!Number.isInteger(capacidad) || capacidad < 1) {
            return res.status(400).json({
                mensaje: "La capacidad total debe ser un número entero mayor que cero"
            });
        }

        // Crear el parqueadero
        const nuevoParqueadero = new Parqueadero({
            nombre: nombreNormalizado,
            direccion: direccionNormalizada,
            ciudad: ciudadNormalizada,
            capacidadTotal: capacidad,
            descripcion: descripcionNormalizada
        });

        await nuevoParqueadero.save();

        return res.status(201).json({
            mensaje: "Parqueadero registrado correctamente",
            parqueadero: nuevoParqueadero
        });

    } catch (error) {
        console.error("Error al registrar parqueadero:", error);

        return res.status(500).json({
            mensaje: "Error al registrar el parqueadero"
        });
    }
};

// Consultar todos los parqueaderos
const listarParqueaderos = async (req, res) => {
    try {
        const parqueaderos = await Parqueadero.find();

        return res.status(200).json(parqueaderos);

    } catch (error) {
        console.error("Error al consultar parqueaderos:", error);

        return res.status(500).json({
            mensaje: "Error al consultar los parqueaderos"
        });
    }
};

module.exports = {
    registrarParqueadero,
    listarParqueaderos
};
