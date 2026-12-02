
const mongoose = require("mongoose");

const parqueaderoSchema = new mongoose.Schema(
    {
        nombre: {
            type: String,
            required: [true, "El nombre del parqueadero es obligatorio"],
            trim: true
        },

        direccion: {
            type: String,
            required: [true, "La dirección es obligatoria"],
            trim: true
        },

        ciudad: {
            type: String,
            required: [true, "La ciudad es obligatoria"],
            trim: true
        },

        capacidadTotal: {
            type: Number,
            required: [true, "La capacidad total es obligatoria"],
            min: [1, "La capacidad debe ser mínimo de 1"]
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
        collection: "parqueaderos"
    }
);

module.exports = mongoose.model("Parqueadero", parqueaderoSchema);
