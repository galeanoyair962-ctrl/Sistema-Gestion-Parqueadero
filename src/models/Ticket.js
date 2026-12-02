
const mongoose = require("mongoose");

const ticketSchema = new mongoose.Schema(
    {
        vehiculo: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Vehiculo",
            required: [true, "El vehículo es obligatorio"]
        },

        parqueadero: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Parqueadero",
            required: [true, "El parqueadero es obligatorio"]
        },

        cupo: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Cupo",
            required: [true, "El cupo es obligatorio"]
        },

        fechaEntrada: {
            type: Date,
            default: Date.now
        },

        fechaSalida: {
            type: Date,
            default: null
        },

        estado: {
            type: String,
            enum: ["abierto", "cerrado"],
            default: "abierto"
        }
    },
    {
        timestamps: true,
        collection: "tickets"
    }
);

module.exports = mongoose.model("Ticket", ticketSchema);
