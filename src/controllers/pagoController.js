
const Pago = require("../models/Pago");
const Ticket = require("../models/Ticket");
const Tarifa = require("../models/Tarifa");

// Registrar el pago de un vehículo
const registrarPago = async (req, res) => {
    try {
        const { ticket, metodoPago } = req.body;

        // Validar campos obligatorios
        if (!ticket || !metodoPago) {
            return res.status(400).json({
                mensaje: "El ticket y el método de pago son obligatorios"
            });
        }

        // Validar método de pago
        const metodosPermitidos = [
            "efectivo",
            "tarjeta",
            "transferencia"
        ];

        if (!metodosPermitidos.includes(metodoPago)) {
            return res.status(400).json({
                mensaje: "El método de pago no es válido"
            });
        }

        // Buscar el ticket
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

        // Verificar que no exista un pago para este ticket
        const pagoExistente = await Pago.findOne({ ticket });

        if (pagoExistente) {
            return res.status(400).json({
                mensaje: "Este ticket ya tiene un pago registrado"
            });
        }

        // Buscar la tarifa según el tipo de vehículo
        const tarifa = await Tarifa.findOne({
            tipoVehiculo: ticketExistente.vehiculo.tipoVehiculo,
            estado: "activo"
        });

        if (!tarifa) {
            return res.status(404).json({
                mensaje: "No existe una tarifa activa para este vehículo"
            });
        }

        // Calcular el tiempo de permanencia
        const fechaEntrada = new Date(ticketExistente.fechaEntrada);
        const fechaSalida = new Date(ticketExistente.fechaSalida);

        const tiempoMilisegundos = fechaSalida - fechaEntrada;

        if (!Number.isFinite(tiempoMilisegundos) || tiempoMilisegundos <= 0) {
            return res.status(400).json({
                mensaje: "Las fechas del ticket no son válidas"
            });
        }

        // Convertir el tiempo a horas y redondear hacia arriba
        const horas = Math.ceil(
            tiempoMilisegundos / (1000 * 60 * 60)
        );

        // Calcular el valor total
        const valorTotal = horas * tarifa.valorHora;

        // Crear el pago
        const nuevoPago = new Pago({
            ticket,
            valorTotal,
            metodoPago,
            estado: "pagado"
        });

        await nuevoPago.save();

        res.status(201).json({
            mensaje: "Pago registrado correctamente",
            detalle: {
                vehiculo: ticketExistente.vehiculo.placa,
                tipoVehiculo: ticketExistente.vehiculo.tipoVehiculo,
                horasCobradas: horas,
                valorPorHora: tarifa.valorHora,
                valorTotal,
                metodoPago
            },
            pago: nuevoPago
        });

    } catch (error) {
        res.status(500).json({
            mensaje: "Error al registrar el pago",
            error: error.message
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

        res.status(200).json(pagos);

    } catch (error) {
        res.status(500).json({
            mensaje: "Error al consultar los pagos",
            error: error.message
        });
    }
};

module.exports = {
    registrarPago,
    listarPagos
};
