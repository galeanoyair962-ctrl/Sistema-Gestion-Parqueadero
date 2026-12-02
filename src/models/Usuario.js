
const mongoose = require("mongoose");

const usuarioSchema = new mongoose.Schema(
    {
        nombre: {
            type: String,
            required: [true, "El nombre es obligatorio"],
            trim: true
        },

        correo: {
            type: String,
            required: [true, "El correo es obligatorio"],
            unique: true,
            lowercase: true,
            trim: true,
            match: [/^\S+@\S+\.\S+$/, "Correo electrónico no válido"]
        },

        password: {
            type: String,
            required: [true, "La contraseña es obligatoria"],
            minlength: [8, "La contraseña debe tener mínimo 8 caracteres"],
            select: false
        },

        rol: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Rol",
            required: [true, "El rol es obligatorio"]
        },

        estado: {
            type: String,
            enum: ["activo", "inactivo"],
            default: "activo"
        }
    },
    {
        timestamps: true,
        collection: "usuarios"
    }
);

module.exports = mongoose.model("Usuario", usuarioSchema);
