
const express = require("express");

const router = express.Router();

const {
    registrarUsuario,
    listarUsuarios
} = require("../controllers/usuarioController");

// Registrar un usuario
router.post("/", registrarUsuario);

// Consultar todos los usuarios
router.get("/", listarUsuarios);

module.exports = router;
