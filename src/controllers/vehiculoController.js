
const Vehiculo = require("../models/Vehiculo");
const Usuario = require("../models/Usuario");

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

        // Verificar si la placa ya existe
        const vehiculoExistente = await Vehiculo.findOne({
            placa: placa.toUpperCase().trim()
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
            placa,
            tipoVehiculo,
            marca,
            modelo,
            color,
            propietario
        });

        await nuevoVehiculo.save();

        res.status(201).json({
            mensaje: "Vehículo registrado correctamente",
            vehiculo: nuevoVehiculo
        });

    } catch (error) {
        res.status(500).json({
            mensaje: "Error al registrar el vehículo",
            error: error.message
        });
    }
};

// Consultar todos los vehículos
const listarVehiculos = async (req, res) => {
    try {
        const vehiculos = await Vehiculo.find()
            .populate("propietario", "nombre correo");

        res.status(200).json(vehiculos);

    } catch (error) {
        res.status(500).json({
            mensaje: "Error al consultar los vehículos",
            error: error.message
        });
    }
};

module.exports = {
    registrarVehiculo,
    listarVehiculos
};
