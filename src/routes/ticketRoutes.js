
const express = require("express");

const router = express.Router();

const {
    registrarEntrada,
    listarTickets,
    registrarSalida
} = require("../controllers/ticketController");

// Registrar la entrada de un vehículo
router.post("/", registrarEntrada);

// Consultar todos los tickets
router.get("/", listarTickets);

// Registrar la salida de un vehículo
router.put("/:id/salida", registrarSalida);

module.exports = router;
