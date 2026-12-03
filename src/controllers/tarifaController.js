
const Tarifa = require("../models/Tarifa");

// Registrar una tarifa
const crearTarifa = async (req, res) => {
    try {
        const {
            tipoVehiculo,
            valorHora,
            descripcion
        } = req.body;

        // Validar campos obligatorios
        if (
    tipoVehiculo === undefined ||
    tipoVehiculo === null ||
    (typeof tipoVehiculo === "string" && !tipoVehiculo.trim()) ||
    valorHora === undefined ||
    valorHora === null ||
    valorHora === ""
) {
            return res.status(400).json({
                mensaje: "El tipo de vehículo y el valor por hora son obligatorios"
            });
        }

        // Validar tipos de datos
        if (
            typeof tipoVehiculo !== "string" ||
            (typeof valorHora !== "number" && typeof valorHora !== "string") ||
            (descripcion !== undefined && typeof descripcion !== "string")
        ) {
            return res.status(400).json({
                mensaje: "Los datos enviados no tienen un formato válido"
            });
        }

        // Normalizar datos
        const tipoNormalizado = tipoVehiculo.trim().toLowerCase();
        const valorNormalizado = Number(valorHora);
        const descripcionNormalizada = descripcion
            ? descripcion.trim()
            : "";

        // Validar tipo de vehículo
        if (!["carro", "motocicleta"].includes(tipoNormalizado)) {
            return res.status(400).json({
                mensaje: "El tipo de vehículo debe ser carro o motocicleta"
            });
        }

        // Validar valor por hora
        if (
            !Number.isFinite(valorNormalizado) ||
            valorNormalizado <= 0
        ) {
            return res.status(400).json({
                mensaje: "El valor por hora debe ser un número mayor que cero"
            });
        }

        // Verificar si ya existe una tarifa para ese vehículo
        const tarifaExistente = await Tarifa.findOne({
            tipoVehiculo: tipoNormalizado
        });

        if (tarifaExistente) {
            return res.status(400).json({
                mensaje: "Ya existe una tarifa para este tipo de vehículo"
            });
        }

        // Crear la tarifa
        const nuevaTarifa = new Tarifa({
            tipoVehiculo: tipoNormalizado,
            valorHora: valorNormalizado,
            descripcion: descripcionNormalizada
        });

        await nuevaTarifa.save();

        return res.status(201).json({
            mensaje: "Tarifa registrada correctamente",
            tarifa: nuevaTarifa
        });

    } catch (error) {
        console.error("Error al registrar tarifa:", error.message);

        return res.status(500).json({
            mensaje: "Error al registrar la tarifa"
        });
    }
};

// Consultar todas las tarifas
const listarTarifas = async (req, res) => {
    try {
        const tarifas = await Tarifa.find();

        return res.status(200).json(tarifas);

    } catch (error) {
        console.error("Error al consultar tarifas:", error.message);

        return res.status(500).json({
            mensaje: "Error al consultar las tarifas"
        });
    }
};

module.exports = {
    crearTarifa,
    listarTarifas
};
