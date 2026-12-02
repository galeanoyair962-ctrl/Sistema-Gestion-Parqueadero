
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
        if (!numero || !tipoVehiculo || !parqueadero) {
            return res.status(400).json({
                mensaje: "Todos los campos son obligatorios"
            });
        }

        // Verificar si el parqueadero existe
        const parqueaderoExistente = await Parqueadero.findById(parqueadero);

        if (!parqueaderoExistente) {
            return res.status(404).json({
                mensaje: "El parqueadero seleccionado no existe"
            });
        }

        // Verificar si el número del cupo ya existe en ese parqueadero
        const cupoExistente = await Cupo.findOne({
            numero: numero.trim(),
            parqueadero
        });

        if (cupoExistente) {
            return res.status(400).json({
                mensaje: "Este número de cupo ya está registrado en el parqueadero"
            });
        }

        // Crear el cupo
        const nuevoCupo = new Cupo({
            numero,
            tipoVehiculo,
            parqueadero
        });

        await nuevoCupo.save();

        res.status(201).json({
            mensaje: "Cupo registrado correctamente",
            cupo: nuevoCupo
        });

    } catch (error) {
        res.status(500).json({
            mensaje: "Error al registrar el cupo",
            error: error.message
        });
    }
};

// Consultar todos los cupos
const listarCupos = async (req, res) => {
    try {
        const cupos = await Cupo.find()
            .populate("parqueadero", "nombre direccion ciudad");

        res.status(200).json(cupos);

    } catch (error) {
        res.status(500).json({
            mensaje: "Error al consultar los cupos",
            error: error.message
        });
    }
};

module.exports = {
    registrarCupo,
    listarCupos
};
