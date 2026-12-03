
const mongoose = require("mongoose");

const Pago = require("../models/Pago");
const Ticket = require("../models/Ticket");
const Tarifa = require("../models/Tarifa");

// Registrar el pago de un vehículo
const registrarPago = async (req, res) => {
    try {
        const { ticket, metodoPago } = req.body || {};

        // Validar campos obligatorios
        if (
            !ticket ||
            typeof metodoPago !== "string" ||
            !metodoPago.trim()
        ) {
            return res.status(400).json({
                mensaje: "El ticket y el método de pago son obligatorios"
            });
        }

        // Validar identificador del ticket
        if (!mongoose.Types.ObjectId.isValid(ticket)) {
            return res.status(400).json({
                mensaje: "El identificador del ticket no es válido"
            });
        }

        // Normalizar método de pago
        const metodoNormalizado = metodoPago.trim().toLowerCase();

        const metodosPermitidos = [
            "efectivo",
            "tarjeta",
            "transferencia"
        ];

        if (!metodosPermitidos.includes(metodoNormalizado)) {
            return res.status(400).json({
                mensaje: "El método de pago no es válido"
            });
        }

        // Buscar el ticket y sus datos del vehículo
        const ticketExistente = await Ticket.findById(ticket)
            .populate("vehiculo", "placa tipoVehiculo");

        if (!ticketExistente) {
            return res.status(404).json({
                mensaje: "El ticket no existe"
            });
        }

        // Verificar que el ticket esté cerrado
        if (ticketExistente.estado !== "cerrado") {
            return res.status(400).json({
                mensaje: "No se puede pagar un ticket que todavía está abierto"
            });
        }

        // Verificar que el vehículo esté asociado al ticket
        if (
            !ticketExistente.vehiculo ||
            !ticketExistente.vehiculo.tipoVehiculo ||
            !ticketExistente.vehiculo.placa
        ) {
            return res.status(400).json({
                mensaje: "El ticket no tiene un vehículo válido asociado"
            });
        }

        // Verificar que no exista un pago para este ticket
        const pagoExistente = await Pago.findOne({ ticket });

        if (pagoExistente) {
            return res.status(400).json({
                mensaje: "Este ticket ya tiene un pago registrado"
            });
        }

        // Buscar la tarifa activa según el tipo de vehículo
        const tarifa = await Tarifa.findOne({
            tipoVehiculo: ticketExistente.vehiculo.tipoVehiculo,
            estado: "activo"
        });

        if (!tarifa) {
            return res.status(404).json({
                mensaje: "No existe una tarifa activa para este vehículo"
            });
        }

        // Validar el valor de la tarifa
        const valorHora = Number(tarifa.valorHora);

        if (!Number.isFinite(valorHora) || valorHora <= 0) {
            return res.status(400).json({
                mensaje: "El valor de la tarifa no es válido"
            });
        }

        // Calcular el tiempo de permanencia
        const fechaEntrada = new Date(ticketExistente.fechaEntrada);
        const fechaSalida = new Date(ticketExistente.fechaSalida);

        const tiempoMilisegundos =
            fechaSalida.getTime() - fechaEntrada.getTime();

        if (
            !Number.isFinite(tiempoMilisegundos) ||
            tiempoMilisegundos <= 0
        ) {
            return res.status(400).json({
                mensaje: "Las fechas del ticket no son válidas"
            });
        }

        // Convertir el tiempo a horas y redondear hacia arriba
        const horas = Math.ceil(
            tiempoMilisegundos / (1000 * 60 * 60)
        );

        // Calcular el valor total
        const valorTotal = horas * valorHora;

        if (!Number.isFinite(valorTotal) || valorTotal <= 0) {
            return res.status(400).json({
                mensaje: "No fue posible calcular el valor del pago"
            });
        }

        // Crear el pago
        const nuevoPago = new Pago({
            ticket,
            valorTotal,
            metodoPago: metodoNormalizado,
            estado: "pagado"
        });

        await nuevoPago.save();

        return res.status(201).json({
            mensaje: "Pago registrado correctamente",
            detalle: {
                vehiculo: ticketExistente.vehiculo.placa,
                tipoVehiculo: ticketExistente.vehiculo.tipoVehiculo,
                horasCobradas: horas,
                valorPorHora: valorHora,
                valorTotal,
                metodoPago: metodoNormalizado
            },
            pago: nuevoPago
        });

    } catch (error) {
        console.error("Error al registrar el pago:", error);

        return res.status(500).json({
            mensaje: "Error interno al registrar el pago"
        });
    }
};

// Consultar todos los pagos
const listarPagos = async (req, res) => {
    try {
        const pagos = await Pago.find()
            .populate({
                path: "ticket",
                populate: [
                    {
                        path: "vehiculo",
                        select: "placa marca modelo tipoVehiculo"
                    },
                    {
                        path: "parqueadero",
                        select: "nombre ciudad"
                    }
                ]
            });

        return res.status(200).json(pagos);

    } catch (error) {
        console.error("Error al consultar los pagos:", error);

        return res.status(500).json({
            mensaje: "Error interno al consultar los pagos"
        });
    }
};

module.exports = {
    registrarPago,
    listarPagos
};
