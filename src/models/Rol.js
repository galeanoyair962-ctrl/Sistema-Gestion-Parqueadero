
const mongoose = require("mongoose");

const rolSchema = new mongoose.Schema(
    {
        nombre: {
            type: String,
            required: [true, "El nombre del rol es obligatorio"],
            unique: true,
            trim: true,
            lowercase: true
        },

        descripcion: {
            type: String,
            required: [true, "La descripcion del rol es obligatoria"],
            trim: true
        },

        permisos: {
            type: [String],
            default: []
        },

        estado: {
            type: String,
            enum: ["activo", "inactivo"],
            default: "activo"
        }
    },
    {
        timestamps: true,
        collection: "roles"
    }
);

module.exports = mongoose.model("Rol", rolSchema);
