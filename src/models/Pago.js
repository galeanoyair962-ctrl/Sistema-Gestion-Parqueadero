
const mongoose = require("mongoose");

const pagoSchema = new mongoose.Schema(
    {
        ticket: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Ticket",
            required: [true, "El ticket es obligatorio"]
        },

        valorTotal: {
            type: Number,
            required: [true, "El valor total es obligatorio"],
            min: [1, "El valor del pago debe ser mayor que cero"]
        },

        metodoPago: {
            type: String,
            required: [true, "El método de pago es obligatorio"],
            enum: ["efectivo", "tarjeta", "transferencia"]
        },

        fechaPago: {
            type: Date,
            default: Date.now
        },

        estado: {
            type: String,
            enum: ["pendiente", "pagado"],
            default: "pagado"
        }
    },
    {
        timestamps: true,
        collection: "pagos"
    }
);

module.exports = mongoose.model("Pago", pagoSchema);
