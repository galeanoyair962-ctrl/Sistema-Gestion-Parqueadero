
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

        // Validar tipos de datos
        if (
            typeof nombre !== "string" ||
            typeof descripcion !== "string"
        ) {
            return res.status(400).json({
                mensaje: "El nombre y la descripción deben ser textos"
            });
        }

        // Validar permisos
        if (permisos !== undefined && !Array.isArray(permisos)) {
            return res.status(400).json({
                mensaje: "Los permisos deben enviarse en una lista"
            });
        }

        // Normalizar datos
        const nombreNormalizado = nombre.trim().toLowerCase();
        const descripcionNormalizada = descripcion.trim();

        if (!nombreNormalizado || !descripcionNormalizada) {
            return res.status(400).json({
                mensaje: "El nombre y la descripción no pueden estar vacíos"
            });
        }

        // Validar que los permisos sean textos
        if (
            permisos &&
            permisos.some(
                permiso =>
                    typeof permiso !== "string" ||
                    !permiso.trim()
            )
        ) {
            return res.status(400).json({
                mensaje: "Cada permiso debe ser un texto válido"
            });
        }

        // Verificar si el rol ya existe
        const rolExistente = await Rol.findOne({
            nombre: nombreNormalizado
        });

        if (rolExistente) {
            return res.status(400).json({
                mensaje: "Este rol ya está registrado"
            });
        }

        // Crear el rol
        const nuevoRol = new Rol({
            nombre: nombreNormalizado,
            descripcion: descripcionNormalizada,
            permisos: permisos
                ? permisos.map(permiso => permiso.trim())
                : []
        });

        await nuevoRol.save();

        return res.status(201).json({
            mensaje: "Rol creado correctamente",
            rol: nuevoRol
        });

    } catch (error) {
        console.error("Error al crear rol:", error);

        return res.status(500).json({
            mensaje: "Error interno al crear el rol"
        });
    }
};

// Consultar todos los roles
const listarRoles = async (req, res) => {
    try {
        const roles = await Rol.find();

        return res.status(200).json(roles);

    } catch (error) {
        console.error("Error al consultar roles:", error);

        return res.status(500).json({
    mensaje: "Error al consultar los roles"
});
    }
};

module.exports = {
    crearRol,
    listarRoles
};
