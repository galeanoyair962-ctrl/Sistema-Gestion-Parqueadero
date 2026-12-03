
const Vehiculo = require("../models/Vehiculo");
const Usuario = require("../models/Usuario");
const mongoose = require("mongoose");

// Registrar un vehículo
const registrarVehiculo = async (req, res) => {
    try {
        const {
            placa,
            tipoVehiculo,
            marca,
            modelo,
            color,
            propietario
        } = req.body;

        // Validar campos obligatorios
        if (
            !placa ||
            !tipoVehiculo ||
            !marca ||
            !modelo ||
            !color ||
            !propietario
        ) {
            return res.status(400).json({
                mensaje: "Todos los campos son obligatorios"
            });
        }

        // Validar tipos de datos
        if (
            typeof placa !== "string" ||
            typeof tipoVehiculo !== "string" ||
            typeof marca !== "string" ||
            typeof modelo !== "string" ||
            typeof color !== "string" ||
            typeof propietario !== "string"
        ) {
            return res.status(400).json({
                mensaje: "Los datos enviados no tienen un formato válido"
            });
        }

        // Normalizar datos
        const placaNormalizada = placa.trim().toUpperCase();
        const marcaNormalizada = marca.trim();
        const modeloNormalizado = modelo.trim();
        const colorNormalizado = color.trim();
        const tipoNormalizado = tipoVehiculo.trim().toLowerCase();

        if (
            !placaNormalizada ||
            !marcaNormalizada ||
            !modeloNormalizado ||
            !colorNormalizado
        ) {
            return res.status(400).json({
                mensaje: "Los campos no pueden estar vacíos"
            });
        }

        // Validar tipo de vehículo
        if (!["carro", "motocicleta"].includes(tipoNormalizado)) {
            return res.status(400).json({
                mensaje: "El tipo de vehículo no es válido"
            });
        }

        // Validar identificador del propietario
        if (!mongoose.Types.ObjectId.isValid(propietario)) {
            return res.status(400).json({
                mensaje: "El identificador del propietario no es válido"
            });
        }

        // Verificar si la placa ya existe
        const vehiculoExistente = await Vehiculo.findOne({
            placa: placaNormalizada
        });

        if (vehiculoExistente) {
            return res.status(400).json({
                mensaje: "Esta placa ya está registrada"
            });
        }

        // Verificar si el propietario existe
        const usuarioExistente = await Usuario.findById(propietario);

        if (!usuarioExistente) {
            return res.status(404).json({
                mensaje: "El propietario no existe"
            });
        }

        // Crear el vehículo
        const nuevoVehiculo = new Vehiculo({
            placa: placaNormalizada,
            tipoVehiculo: tipoNormalizado,
            marca: marcaNormalizada,
            modelo: modeloNormalizado,
            color: colorNormalizado,
            propietario
        });

        await nuevoVehiculo.save();

        return res.status(201).json({
            mensaje: "Vehículo registrado correctamente",
            vehiculo: nuevoVehiculo
        });

    } catch (error) {
        console.error("Error al registrar vehículo:", error);

        return res.status(500).json({
            mensaje: "Error al registrar el vehículo"
        });
    }
};

// Consultar todos los vehículos
const listarVehiculos = async (req, res) => {
    try {
        const vehiculos = await Vehiculo.find()
            .populate("propietario", "nombre correo");

        return res.status(200).json(vehiculos);

    } catch (error) {
        console.error("Error al consultar vehículos:", error);

        return res.status(500).json({
            mensaje: "Error al consultar los vehículos"
        });
    }
};

module.exports = {
    registrarVehiculo,
    listarVehiculos
};
