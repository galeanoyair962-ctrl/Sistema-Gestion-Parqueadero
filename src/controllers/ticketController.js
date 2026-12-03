
const mongoose = require("mongoose");

const Ticket = require("../models/Ticket");
const Vehiculo = require("../models/Vehiculo");
const Parqueadero = require("../models/Parqueadero");
const Cupo = require("../models/Cupo");

// Registrar la entrada de un vehículo
const registrarEntrada = async (req, res) => {
    try {
        const { vehiculo, parqueadero, cupo } = req.body || {};

        // Validar campos obligatorios
        if (!vehiculo || !parqueadero || !cupo) {
            return res.status(400).json({
                mensaje: "El vehículo, parqueadero y cupo son obligatorios"
            });
        }

        // Validar formato de los identificadores
        if (
            !mongoose.Types.ObjectId.isValid(vehiculo) ||
            !mongoose.Types.ObjectId.isValid(parqueadero) ||
            !mongoose.Types.ObjectId.isValid(cupo)
        ) {
            return res.status(400).json({
                mensaje: "Uno o varios identificadores no son válidos"
            });
        }

        // Verificar que el vehículo exista
        const vehiculoExistente = await Vehiculo.findById(vehiculo);

        if (!vehiculoExistente) {
            return res.status(404).json({
                mensaje: "El vehículo no existe"
            });
        }

        // Verificar que el parqueadero exista
        const parqueaderoExistente = await Parqueadero.findById(parqueadero);

        if (!parqueaderoExistente) {
            return res.status(404).json({
                mensaje: "El parqueadero no existe"
            });
        }

        // Verificar que el cupo exista
        const cupoExistente = await Cupo.findById(cupo);

        if (!cupoExistente) {
            return res.status(404).json({
                mensaje: "El cupo no existe"
            });
        }

        // Verificar que el cupo pertenezca al parqueadero
        if (String(cupoExistente.parqueadero) !== String(parqueadero)) {
            return res.status(400).json({
                mensaje: "El cupo no pertenece a este parqueadero"
            });
        }

        // Verificar que el tipo de vehículo coincida con el cupo
        if (
            cupoExistente.tipoVehiculo !==
            vehiculoExistente.tipoVehiculo
        ) {
            return res.status(400).json({
                mensaje: "El tipo de vehículo no coincide con el cupo"
            });
        }

        // Verificar que el cupo esté disponible
        if (cupoExistente.estado !== "disponible") {
            return res.status(400).json({
                mensaje: "El cupo no está disponible"
            });
        }

        // Verificar que el vehículo no tenga otro ticket abierto
        const ticketAbierto = await Ticket.findOne({
            vehiculo,
            estado: "abierto"
        });

        if (ticketAbierto) {
            return res.status(400).json({
                mensaje: "El vehículo ya tiene un ingreso registrado"
            });
        }

        // Crear el ticket de entrada
        const nuevoTicket = new Ticket({
            vehiculo,
            parqueadero,
            cupo
        });

        await nuevoTicket.save();

        // Cambiar el estado del cupo a ocupado
        cupoExistente.estado = "ocupado";
        await cupoExistente.save();

        return res.status(201).json({
            mensaje: "Entrada del vehículo registrada correctamente",
            ticket: nuevoTicket
        });

    } catch (error) {
        console.error("Error al registrar la entrada:", error);

        return res.status(500).json({
            mensaje: "Error interno al registrar la entrada"
        });
    }
};

// Consultar todos los tickets
const listarTickets = async (req, res) => {
    try {
        const tickets = await Ticket.find()
            .populate("vehiculo", "placa marca modelo tipoVehiculo")
            .populate("parqueadero", "nombre direccion ciudad")
            .populate("cupo", "numero tipoVehiculo estado");

        return res.status(200).json(tickets);

    } catch (error) {
        console.error("Error al consultar los tickets:", error);

        return res.status(500).json({
            mensaje: "Error interno al consultar los tickets"
        });
    }
};

// Registrar la salida de un vehículo
const registrarSalida = async (req, res) => {
    try {
        const { id } = req.params;

        // Validar identificador del ticket
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                mensaje: "El identificador del ticket no es válido"
            });
        }

        // Buscar el ticket
        const ticket = await Ticket.findById(id);

        if (!ticket) {
            return res.status(404).json({
                mensaje: "El ticket no existe"
            });
        }

        // Verificar que el ticket esté abierto
        if (ticket.estado !== "abierto") {
            return res.status(400).json({
                mensaje: "Este ticket ya está cerrado"
            });
        }

        // Buscar el cupo asociado
        const cupo = await Cupo.findById(ticket.cupo);

        if (!cupo) {
            return res.status(404).json({
                mensaje: "No se encontró el cupo asociado al ticket"
            });
        }

        // Registrar la fecha de salida y cerrar el ticket
        ticket.fechaSalida = new Date();
        ticket.estado = "cerrado";

        await ticket.save();

        // Liberar el cupo
        cupo.estado = "disponible";
        await cupo.save();

        return res.status(200).json({
            mensaje: "Salida del vehículo registrada correctamente",
            ticket
        });

    } catch (error) {
        console.error("Error al registrar la salida:", error);

        return res.status(500).json({
            mensaje: "Error interno al registrar la salida"
        });
    }
};

// Exportar las funciones
module.exports = {
    registrarEntrada,
    listarTickets,
    registrarSalida
};
