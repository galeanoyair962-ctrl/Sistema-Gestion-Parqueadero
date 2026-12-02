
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
        if (!nombre || !direccion || !ciudad || !capacidadTotal) {
            return res.status(400).json({
                mensaje: "Todos los campos obligatorios deben estar completos"
            });
        }

        // Validar que la capacidad sea un número positivo
        if (!Number.isInteger(Number(capacidadTotal)) || Number(capacidadTotal) < 1) {
            return res.status(400).json({
                mensaje: "La capacidad total debe ser un número entero mayor que cero"
            });
        }

        // Crear el parqueadero
        const nuevoParqueadero = new Parqueadero({
            nombre,
            direccion,
            ciudad,
            capacidadTotal,
            descripcion
        });

        await nuevoParqueadero.save();

        res.status(201).json({
            mensaje: "Parqueadero registrado correctamente",
            parqueadero: nuevoParqueadero
        });

    } catch (error) {
        res.status(500).json({
            mensaje: "Error al registrar el parqueadero",
            error: error.message
        });
    }
};

// Consultar todos los parqueaderos
const listarParqueaderos = async (req, res) => {
    try {
        const parqueaderos = await Parqueadero.find();

        res.status(200).json(parqueaderos);

    } catch (error) {
        res.status(500).json({
            mensaje: "Error al consultar los parqueaderos",
            error: error.message
        });
    }
};

module.exports = {
    registrarParqueadero,
    listarParqueaderos
};
