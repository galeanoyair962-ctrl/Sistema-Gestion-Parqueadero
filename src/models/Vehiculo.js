
const mongoose = require("mongoose");

const vehiculoSchema = new mongoose.Schema(
    {
        placa: {
            type: String,
            required: [true, "La placa es obligatoria"],
            unique: true,
            uppercase: true,
            trim: true
        },

        tipoVehiculo: {
            type: String,
            required: [true, "El tipo de vehículo es obligatorio"],
            enum: ["carro", "motocicleta"]
        },

        marca: {
            type: String,
            required: [true, "La marca es obligatoria"],
            trim: true
        },

        modelo: {
            type: String,
            required: [true, "El modelo es obligatorio"],
            trim: true
        },

        color: {
            type: String,
            required: [true, "El color es obligatorio"],
            trim: true
        },

        propietario: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Usuario",
            required: [true, "El propietario es obligatorio"]
        },

        estado: {
            type: String,
            enum: ["activo", "inactivo"],
            default: "activo"
        }
    },
    {
        timestamps: true,
        collection: "vehiculos"
    }
);

module.exports = mongoose.model("Vehiculo", vehiculoSchema);
