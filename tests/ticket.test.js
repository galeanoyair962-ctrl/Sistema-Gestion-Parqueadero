
const { test } = require("node:test");
const assert = require("node:assert/strict");
const proxyquire = require("proxyquire").noCallThru();

const ID_VEHICULO = "507f1f77bcf86cd799439011";
const ID_PARQUEADERO = "507f1f77bcf86cd799439012";
const ID_CUPO = "507f1f77bcf86cd799439013";
const ID_TICKET = "507f1f77bcf86cd799439014";

let ticketGuardado = null;
let ticketEncontrado = null;
let ticketAbierto = null;

let vehiculoEncontrado = null;
let parqueaderoEncontrado = null;
let cupoEncontrado = null;

let ticketsConsultados = [];
let errorConsultaTickets = false;

class TicketSimulado {
    constructor(datos) {
        Object.assign(this, datos);
        this._id = ID_TICKET;
        this.estado = "abierto";
        this.fechaEntrada = new Date();
    }

    async save() {
        ticketGuardado = this;
        return this;
    }

    static async findById() {
        return ticketEncontrado;
    }

    static async findOne() {
        return ticketAbierto;
    }

    static find() {
        const consulta = {
            populate() {
                return this;
            },

            then(resolve, reject) {
                if (errorConsultaTickets) {
                    return Promise.reject(
                        new Error("Error simulado de consulta")
                    ).then(resolve, reject);
                }

                return Promise.resolve(ticketsConsultados)
                    .then(resolve, reject);
            }
        };

        return consulta;
    }
}

class VehiculoSimulado {
    static async findById() {
        return vehiculoEncontrado;
    }
}

class ParqueaderoSimulado {
    static async findById() {
        return parqueaderoEncontrado;
    }
}

class CupoSimulado {
    static async findById() {
        return cupoEncontrado;
    }

    async save() {
        return this;
    }
}

const {
    registrarEntrada,
    listarTickets,
    registrarSalida
} = proxyquire("../src/controllers/ticketController", {
    "../models/Ticket": TicketSimulado,
    "../models/Vehiculo": VehiculoSimulado,
    "../models/Parqueadero": ParqueaderoSimulado,
    "../models/Cupo": CupoSimulado
});

function crearRespuesta() {
    return {
        statusCode: 200,
        datos: null,

        status(codigo) {
            this.statusCode = codigo;
            return this;
        },

        json(datos) {
            this.datos = datos;
            return this;
        }
    };
}

function prepararEntrada() {
    vehiculoEncontrado = {
        _id: ID_VEHICULO,
        tipoVehiculo: "carro"
    };

    parqueaderoEncontrado = {
        _id: ID_PARQUEADERO
    };

    cupoEncontrado = {
        _id: ID_CUPO,
        parqueadero: ID_PARQUEADERO,
        tipoVehiculo: "carro",
        estado: "disponible",
        async save() {
            return this;
        }
    };
}

function reiniciarSimulaciones() {
    ticketGuardado = null;
    ticketEncontrado = null;
    ticketAbierto = null;

    vehiculoEncontrado = null;
    parqueaderoEncontrado = null;
    cupoEncontrado = null;

    ticketsConsultados = [];
    errorConsultaTickets = false;
}

// PRUEBA 1
test("Debe rechazar la entrada si faltan campos obligatorios", async () => {
    reiniciarSimulaciones();

    const req = {
        body: {
            vehiculo: ID_VEHICULO
        }
    };

    const res = crearRespuesta();

    await registrarEntrada(req, res);

    assert.equal(res.statusCode, 400);
    assert.equal(
        res.datos.mensaje,
        "El vehículo, parqueadero y cupo son obligatorios"
    );
});

// PRUEBA 2
test("Debe rechazar la entrada si el vehículo no existe", async () => {
    reiniciarSimulaciones();

    const req = {
        body: {
            vehiculo: ID_VEHICULO,
            parqueadero: ID_PARQUEADERO,
            cupo: ID_CUPO
        }
    };

    const res = crearRespuesta();

    await registrarEntrada(req, res);

    assert.equal(res.statusCode, 404);
    assert.equal(res.datos.mensaje, "El vehículo no existe");
});

// PRUEBA 3
test("Debe rechazar la entrada si el parqueadero no existe", async () => {
    reiniciarSimulaciones();

    vehiculoEncontrado = {
        tipoVehiculo: "carro"
    };

    const req = {
        body: {
            vehiculo: ID_VEHICULO,
            parqueadero: ID_PARQUEADERO,
            cupo: ID_CUPO
        }
    };

    const res = crearRespuesta();

    await registrarEntrada(req, res);

    assert.equal(res.statusCode, 404);
    assert.equal(res.datos.mensaje, "El parqueadero no existe");
});

// PRUEBA 4
test("Debe rechazar la entrada si el cupo no existe", async () => {
    reiniciarSimulaciones();

    vehiculoEncontrado = {
        tipoVehiculo: "carro"
    };

    parqueaderoEncontrado = {
        _id: ID_PARQUEADERO
    };

    const req = {
        body: {
            vehiculo: ID_VEHICULO,
            parqueadero: ID_PARQUEADERO,
            cupo: ID_CUPO
        }
    };

    const res = crearRespuesta();

    await registrarEntrada(req, res);

    assert.equal(res.statusCode, 404);
    assert.equal(res.datos.mensaje, "El cupo no existe");
});

// PRUEBA 5
test("Debe rechazar un cupo que no pertenece al parqueadero", async () => {
    reiniciarSimulaciones();

    prepararEntrada();
    cupoEncontrado.parqueadero = "507f1f77bcf86cd799439015";

    const req = {
        body: {
            vehiculo: ID_VEHICULO,
            parqueadero: ID_PARQUEADERO,
            cupo: ID_CUPO
        }
    };

    const res = crearRespuesta();

    await registrarEntrada(req, res);

    assert.equal(res.statusCode, 400);
    assert.equal(
        res.datos.mensaje,
        "El cupo no pertenece a este parqueadero"
    );
});

// PRUEBA 6
test("Debe rechazar la entrada si el tipo de vehículo no coincide con el cupo", async () => {
    reiniciarSimulaciones();

    prepararEntrada();
    cupoEncontrado.tipoVehiculo = "motocicleta";

    const req = {
        body: {
            vehiculo: ID_VEHICULO,
            parqueadero: ID_PARQUEADERO,
            cupo: ID_CUPO
        }
    };

    const res = crearRespuesta();

    await registrarEntrada(req, res);

    assert.equal(res.statusCode, 400);
    assert.equal(
        res.datos.mensaje,
        "El tipo de vehículo no coincide con el cupo"
    );
});

// PRUEBA 7
test("Debe rechazar la entrada si el cupo está ocupado", async () => {
    reiniciarSimulaciones();

    prepararEntrada();
    cupoEncontrado.estado = "ocupado";

    const req = {
        body: {
            vehiculo: ID_VEHICULO,
            parqueadero: ID_PARQUEADERO,
            cupo: ID_CUPO
        }
    };

    const res = crearRespuesta();

    await registrarEntrada(req, res);

    assert.equal(res.statusCode, 400);
    assert.equal(res.datos.mensaje, "El cupo no está disponible");
});

// PRUEBA 8
test("Debe rechazar la entrada si el vehículo ya tiene un ticket abierto", async () => {
    reiniciarSimulaciones();

    prepararEntrada();

    ticketAbierto = {
        _id: ID_TICKET,
        estado: "abierto"
    };

    const req = {
        body: {
            vehiculo: ID_VEHICULO,
            parqueadero: ID_PARQUEADERO,
            cupo: ID_CUPO
        }
    };

    const res = crearRespuesta();

    await registrarEntrada(req, res);

    assert.equal(res.statusCode, 400);
    assert.equal(
        res.datos.mensaje,
        "El vehículo ya tiene un ingreso registrado"
    );
});

// PRUEBA 9
test("Debe registrar correctamente la entrada y ocupar el cupo", async () => {
    reiniciarSimulaciones();

    prepararEntrada();

    const req = {
        body: {
            vehiculo: ID_VEHICULO,
            parqueadero: ID_PARQUEADERO,
            cupo: ID_CUPO
        }
    };

    const res = crearRespuesta();

    await registrarEntrada(req, res);

    assert.equal(res.statusCode, 201);
    assert.equal(
        res.datos.mensaje,
        "Entrada del vehículo registrada correctamente"
    );
    assert.equal(ticketGuardado.vehiculo, ID_VEHICULO);
    assert.equal(ticketGuardado.parqueadero, ID_PARQUEADERO);
    assert.equal(ticketGuardado.cupo, ID_CUPO);
    assert.equal(cupoEncontrado.estado, "ocupado");
});

// PRUEBA 10
test("Debe consultar correctamente los tickets registrados", async () => {
    reiniciarSimulaciones();

    ticketsConsultados = [
        {
            _id: ID_TICKET,
            estado: "abierto"
        },
        {
            _id: "507f1f77bcf86cd799439016",
            estado: "cerrado"
        }
    ];

    const req = {};
    const res = crearRespuesta();

    await listarTickets(req, res);

    assert.equal(res.statusCode, 200);
    assert.equal(res.datos.length, 2);
    assert.equal(res.datos[0].estado, "abierto");
    assert.equal(res.datos[1].estado, "cerrado");
});

// PRUEBA 11
test("Debe responder con error si falla la consulta de tickets", async () => {
    reiniciarSimulaciones();

    errorConsultaTickets = true;

    const req = {};
    const res = crearRespuesta();

    await listarTickets(req, res);

    assert.equal(res.statusCode, 500);
    assert.equal(
        res.datos.mensaje,
        "Error interno al consultar los tickets"
    );
    assert.equal(res.datos.error, undefined);
});

// PRUEBA 12
test("Debe rechazar la salida si el ticket no existe", async () => {
    reiniciarSimulaciones();

    const req = {
        params: {
            id: ID_TICKET
        }
    };

    const res = crearRespuesta();

    await registrarSalida(req, res);

    assert.equal(res.statusCode, 404);
    assert.equal(res.datos.mensaje, "El ticket no existe");
});

// PRUEBA 13
test("Debe rechazar la salida si el ticket ya está cerrado", async () => {
    reiniciarSimulaciones();

    ticketEncontrado = {
        _id: ID_TICKET,
        estado: "cerrado"
    };

    const req = {
        params: {
            id: ID_TICKET
        }
    };

    const res = crearRespuesta();

    await registrarSalida(req, res);

    assert.equal(res.statusCode, 400);
    assert.equal(res.datos.mensaje, "Este ticket ya está cerrado");
});

// PRUEBA 14
test("Debe rechazar la salida si no encuentra el cupo asociado", async () => {
    reiniciarSimulaciones();

    ticketEncontrado = {
        _id: ID_TICKET,
        estado: "abierto",
        cupo: ID_CUPO
    };

    const req = {
        params: {
            id: ID_TICKET
        }
    };

    const res = crearRespuesta();

    await registrarSalida(req, res);

    assert.equal(res.statusCode, 404);
    assert.equal(
        res.datos.mensaje,
        "No se encontró el cupo asociado al ticket"
    );
});

// PRUEBA 15
test("Debe registrar correctamente la salida y liberar el cupo", async () => {
    reiniciarSimulaciones();

    ticketEncontrado = {
        _id: ID_TICKET,
        estado: "abierto",
        cupo: ID_CUPO,
        async save() {
            return this;
        }
    };

    cupoEncontrado = {
        _id: ID_CUPO,
        estado: "ocupado",
        async save() {
            return this;
        }
    };

    const req = {
        params: {
            id: ID_TICKET
        }
    };

    const res = crearRespuesta();

    await registrarSalida(req, res);

    assert.equal(res.statusCode, 200);
    assert.equal(
        res.datos.mensaje,
        "Salida del vehículo registrada correctamente"
    );
    assert.equal(ticketEncontrado.estado, "cerrado");
    assert.ok(ticketEncontrado.fechaSalida instanceof Date);
    assert.equal(cupoEncontrado.estado, "disponible");
});
