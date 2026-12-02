
const express = require("express");

const router = express.Router();

const {
    registrarCupo,
    listarCupos
} = require("../controllers/cupoController");

// Registrar un cupo
router.post("/", registrarCupo);

// Consultar todos los cupos
router.get("/", listarCupos);

module.exports = router;
