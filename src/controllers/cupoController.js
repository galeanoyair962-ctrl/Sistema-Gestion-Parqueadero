
const mongoose = require("mongoose");
const Cupo = require("../models/Cupo");
const Parqueadero = require("../models/Parqueadero");

// Registrar un nuevo cupo
const registrarCupo = async (req, res) => {
    try {
        const {
            numero,
            tipoVehiculo,
            parqueadero
        } = req.body;

        // Validar campos obligatorios
        if (
            numero === undefined ||
            tipoVehiculo === undefined ||
            parqueadero === undefined
        ) {
            return res.status(400).json({
                mensaje: "Todos los campos son obligatorios"
            });
        }

        // Validar tipos de datos
        if (
            typeof numero !== "string" ||
            typeof tipoVehiculo !== "string" ||
            typeof parqueadero !== "string"
        ) {
            return res.status(400).json({
                mensaje: "Los datos enviados no tienen un formato válido"
            });
        }

        // Normalizar datos
        const numeroNormalizado = numero.trim().toUpperCase();
        const tipoNormalizado = tipoVehiculo.trim().toLowerCase();
        const parqueaderoNormalizado = parqueadero.trim();

        if (
            !numeroNormalizado ||
            !tipoNormalizado ||
            !parqueaderoNormalizado
        ) {
            return res.status(400).json({
                mensaje: "Todos los campos son obligatorios"
            });
        }

        // Validar tipo de vehículo
        if (!["carro", "motocicleta"].includes(tipoNormalizado)) {
            return res.status(400).json({
                mensaje: "El tipo de vehículo no es válido"
            });
        }

        // Validar identificador del parqueadero
        if (!mongoose.Types.ObjectId.isValid(parqueaderoNormalizado)) {
            return res.status(400).json({
                mensaje: "El identificador del parqueadero no es válido"
            });
        }

        // Verificar si el parqueadero existe
        const parqueaderoExistente = await Parqueadero.findById(
            parqueaderoNormalizado
        );

        if (!parqueaderoExistente) {
            return res.status(404).json({
                mensaje: "El parqueadero seleccionado no existe"
            });
        }

        // Verificar si el número del cupo ya existe en ese parqueadero
        const cupoExistente = await Cupo.findOne({
            numero: numeroNormalizado,
            parqueadero: parqueaderoNormalizado
        });

        if (cupoExistente) {
            return res.status(400).json({
                mensaje: "Este número de cupo ya está registrado en el parqueadero"
            });
        }

        // Crear el cupo
        const nuevoCupo = new Cupo({
            numero: numeroNormalizado,
            tipoVehiculo: tipoNormalizado,
            parqueadero: parqueaderoNormalizado
        });

        await nuevoCupo.save();

        return res.status(201).json({
            mensaje: "Cupo registrado correctamente",
            cupo: nuevoCupo
        });

    } catch (error) {
        console.error("Error al registrar cupo:", error.message);

        return res.status(500).json({
            mensaje: "Error al registrar el cupo"
        });
    }
};

// Consultar todos los cupos
const listarCupos = async (req, res) => {
    try {
        const cupos = await Cupo.find()
            .populate("parqueadero", "nombre direccion ciudad");

        return res.status(200).json(cupos);

    } catch (error) {
        console.error("Error al consultar cupos:", error.message);

        return res.status(500).json({
            mensaje: "Error al consultar los cupos"
        });
    }
};

module.exports = {
    registrarCupo,
    listarCupos
};
