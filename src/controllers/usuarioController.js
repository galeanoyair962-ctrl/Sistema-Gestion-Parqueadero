
const Usuario = require("../models/Usuario");
const Rol = require("../models/Rol");
const bcrypt = require("bcryptjs");

// Registrar un nuevo usuario
const registrarUsuario = async (req, res) => {
    try {
        const { nombre, correo, password, rol } = req.body;

        // Validar campos obligatorios
        if (!nombre || !correo || !password || !rol) {
            return res.status(400).json({
                mensaje: "Todos los campos son obligatorios"
            });
        }

        // Validar tipos de datos
        if (
            typeof nombre !== "string" ||
            typeof correo !== "string" ||
            typeof password !== "string" ||
            typeof rol !== "string"
        ) {
            return res.status(400).json({
                mensaje: "Los datos enviados no tienen un formato válido"
            });
        }

        // Normalizar datos
        const nombreNormalizado = nombre.trim();
        const correoNormalizado = correo.trim().toLowerCase();

        if (!nombreNormalizado || !correoNormalizado) {
            return res.status(400).json({
                mensaje: "El nombre y el correo son obligatorios"
            });
        }

        // Validar longitud de contraseña
        if (password.length < 8) {
            return res.status(400).json({
                mensaje: "La contraseña debe tener mínimo 8 caracteres"
            });
        }

        // Verificar si el correo ya existe
        const usuarioExistente = await Usuario.findOne({
            correo: correoNormalizado
        });

        if (usuarioExistente) {
            return res.status(400).json({
                mensaje: "El correo ya está registrado"
            });
        }

        // Verificar si el rol existe
        const rolExistente = await Rol.findById(rol);

        if (!rolExistente) {
            return res.status(404).json({
                mensaje: "El rol seleccionado no existe"
            });
        }

        // Proteger la contraseña
        const passwordEncriptada = await bcrypt.hash(password, 10);

        // Crear usuario
        const nuevoUsuario = new Usuario({
            nombre: nombreNormalizado,
            correo: correoNormalizado,
            password: passwordEncriptada,
            rol
        });

        await nuevoUsuario.save();

        return res.status(201).json({
            mensaje: "Usuario registrado correctamente",
            usuario: {
                id: nuevoUsuario._id,
                nombre: nuevoUsuario.nombre,
                correo: nuevoUsuario.correo,
                rol: nuevoUsuario.rol,
                estado: nuevoUsuario.estado
            }
        });

    } catch (error) {
        console.error("Error al registrar usuario:", error);

        return res.status(500).json({
            mensaje: "Error interno al registrar el usuario"
        });
    }
};

// Consultar todos los usuarios
const listarUsuarios = async (req, res) => {
    try {
        const usuarios = await Usuario.find()
            .select("-password")
            .populate("rol", "nombre descripcion");

        return res.status(200).json(usuarios);

    } catch (error) {
        console.error("Error al consultar usuarios:", error);

        return res.status(500).json({
            mensaje: "Error interno al consultar los usuarios"
        });
    }
};

module.exports = {
    registrarUsuario,
    listarUsuarios
};
