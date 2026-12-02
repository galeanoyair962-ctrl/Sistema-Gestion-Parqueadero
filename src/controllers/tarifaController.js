
const Tarifa = require("../models/Tarifa");

// Registrar una tarifa
const crearTarifa = async (req, res) => {
    try {
        const { tipoVehiculo, valorHora, descripcion } = req.body;

        // Validar campos obligatorios
        if (!tipoVehiculo || valorHora === undefined || valorHora === null) {
            return res.status(400).json({
                mensaje: "El tipo de vehículo y el valor por hora son obligatorios"
            });
        }

        // Validar el tipo de vehículo
        if (!["carro", "motocicleta"].includes(tipoVehiculo)) {
            return res.status(400).json({
                mensaje: "El tipo de vehículo debe ser carro o motocicleta"
            });
        }

        // Validar el valor por hora
        if (!Number.isFinite(Number(valorHora)) || Number(valorHora) <= 0) {
            return res.status(400).json({
                mensaje: "El valor por hora debe ser un número mayor que cero"
            });
        }

        // Verificar si ya existe una tarifa para ese vehículo
        const tarifaExistente = await Tarifa.findOne({ tipoVehiculo });

        if (tarifaExistente) {
            return res.status(400).json({
                mensaje: "Ya existe una tarifa para este tipo de vehículo"
            });
        }

        // Crear la tarifa
        const nuevaTarifa = new Tarifa({
            tipoVehiculo,
            valorHora: Number(valorHora),
            descripcion
        });

        await nuevaTarifa.save();

        res.status(201).json({
            mensaje: "Tarifa registrada correctamente",
            tarifa: nuevaTarifa
        });

    } catch (error) {
        res.status(500).json({
            mensaje: "Error al registrar la tarifa",
            error: error.message
        });
    }
};

// Consultar todas las tarifas
const listarTarifas = async (req, res) => {
    try {
        const tarifas = await Tarifa.find();

        res.status(200).json(tarifas);

    } catch (error) {
        res.status(500).json({
            mensaje: "Error al consultar las tarifas",
            error: error.message
        });
    }
};

module.exports = {
    crearTarifa,
    listarTarifas
};
