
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

        // Verificar si el correo ya existe
        const usuarioExistente = await Usuario.findOne({
            correo: correo.toLowerCase().trim()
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
            nombre,
            correo,
            password: passwordEncriptada,
            rol
        });

        await nuevoUsuario.save();

        res.status(201).json({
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
        res.status(500).json({
            mensaje: "Error al registrar el usuario",
            error: error.message
        });
    }
};

// Consultar todos los usuarios
const listarUsuarios = async (req, res) => {
    try {
        const usuarios = await Usuario.find()
            .select("-password")
            .populate("rol", "nombre descripcion");

        res.status(200).json(usuarios);

    } catch (error) {
        res.status(500).json({
            mensaje: "Error al consultar los usuarios",
            error: error.message
        });
    }
};

module.exports = {
    registrarUsuario,
    listarUsuarios
};
