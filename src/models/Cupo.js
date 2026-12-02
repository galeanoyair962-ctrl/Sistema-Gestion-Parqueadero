
const mongoose = require("mongoose");

const cupoSchema = new mongoose.Schema(
    {
        numero: {
            type: String,
            required: [true, "El número del cupo es obligatorio"],
            trim: true
        },

        tipoVehiculo: {
            type: String,
            required: [true, "El tipo de vehículo es obligatorio"],
            enum: ["carro", "motocicleta"]
        },

        parqueadero: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Parqueadero",
            required: [true, "El parqueadero es obligatorio"]
        },

        estado: {
            type: String,
            enum: ["disponible", "ocupado"],
            default: "disponible"
        }
    },
    {
        timestamps: true,
        collection: "cupos"
    }
);

module.exports = mongoose.model("Cupo", cupoSchema);
