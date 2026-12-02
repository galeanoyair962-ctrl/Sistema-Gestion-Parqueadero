
const mongoose = require("mongoose");

const tarifaSchema = new mongoose.Schema(
    {
        tipoVehiculo: {
            type: String,
            required: [true, "El tipo de vehículo es obligatorio"],
            enum: ["carro", "motocicleta"],
            unique: true
        },

        valorHora: {
            type: Number,
            required: [true, "El valor por hora es obligatorio"],
            min: [1, "El valor por hora debe ser mayor que cero"]
        },

        descripcion: {
            type: String,
            trim: true,
            default: ""
        },

        estado: {
            type: String,
            enum: ["activo", "inactivo"],
            default: "activo"
        }
    },
    {
        timestamps: true,
        collection: "tarifas"
    }
);

module.exports = mongoose.model("Tarifa", tarifaSchema);
