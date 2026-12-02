
const Rol = require("../models/Rol");

// Crear un nuevo rol
const crearRol = async (req, res) => {
    try {
        const { nombre, descripcion, permisos } = req.body;

        // Validar campos obligatorios
        if (!nombre || !descripcion) {
            return res.status(400).json({
                mensaje: "El nombre y la descripción son obligatorios"
            });
        }

        // Verificar si el rol ya existe
        const rolExistente = await Rol.findOne({
            nombre: nombre.toLowerCase().trim()
        });

        if (rolExistente) {
            return res.status(400).json({
                mensaje: "Este rol ya está registrado"
            });
        }

        // Crear el rol
        const nuevoRol = new Rol({
            nombre,
            descripcion,
            permisos: permisos || []
        });

        await nuevoRol.save();

        res.status(201).json({
            mensaje: "Rol creado correctamente",
            rol: nuevoRol
        });

    } catch (error) {
        res.status(500).json({
            mensaje: "Error al crear el rol",
            error: error.message
        });
    }
};

// Consultar todos los roles
const listarRoles = async (req, res) => {
    try {
        const roles = await Rol.find();

        res.status(200).json(roles);

    } catch (error) {
        res.status(500).json({
            mensaje: "Error al consultar los roles",
            error: error.message
        });
    }
};

module.exports = {
    crearRol,
    listarRoles
};
