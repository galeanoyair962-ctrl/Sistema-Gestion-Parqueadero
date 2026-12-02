
const express = require("express");

const router = express.Router();

const {
    crearRol,
    listarRoles
} = require("../controllers/rolController");

// Crear un nuevo rol
router.post("/", crearRol);

// Consultar todos los roles
router.get("/", listarRoles);

module.exports = router;
