
const { test } = require("node:test");
const assert = require("node:assert/strict");
const proxyquire = require("proxyquire").noCallThru();

// Variables para simular los datos
let ticketGuardado = null;
let ticketEncontrado = null;
let ticketAbierto = null;

let vehiculoEncontrado = null;
let parqueaderoEncontrado = null;
let cupoEncontrado = null;

let cuposConsultados = [];
let ticketsConsultados = [];
let errorConsultaTickets = false;

// Modelo Ticket simulado
class TicketSimulado {
    constructor(datos) {
        Object.assign(this, datos);
        this._id = "ticket123";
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

// Modelo Vehiculo simulado
class VehiculoSimulado {
    static async findById() {
        return vehiculoEncontrado;
    }
}

// Modelo Parqueadero simulado
class ParqueaderoSimulado {
    static async findById() {
        return parqueaderoEncontrado;
    }
}

// Modelo Cupo simulado
class CupoSimulado {
    static async findById() {
        return cupoEncontrado;
    }

    async save() {
        return this;
    }
}

// Cargar controlador con modelos simulados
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

// Simular respuesta de Express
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

// Preparar datos válidos para registrar una entrada
function prepararEntrada() {
    vehiculoEncontrado = {
        _id: "vehiculo123",
        tipoVehiculo: "carro"
    };

    parqueaderoEncontrado = {
        _id: "parqueadero123"
    };

    cupoEncontrado = {
        _id: "cupo123",
        parqueadero: "parqueadero123",
        tipoVehiculo: "carro",
        estado: "disponible",
        async save() {
            return this;
        }
    };
}

// Reiniciar simulaciones
function reiniciarSimulaciones() {
    ticketGuardado = null;
    ticketEncontrado = null;
    ticketAbierto = null;

    vehiculoEncontrado = null;
    parqueaderoEncontrado = null;
    cupoEncontrado = null;

    cuposConsultados = [];
    ticketsConsultados = [];
    errorConsultaTickets = false;
}

// PRUEBA 1: Campos obligatorios
test("Debe rechazar la entrada si faltan campos obligatorios", async () => {
    reiniciarSimulaciones();

    const req = {
        body: {
            vehiculo: "vehiculo123"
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

// PRUEBA 2: Vehículo inexistente
test("Debe rechazar la entrada si el vehículo no existe", async () => {
    reiniciarSimulaciones();

    const req = {
        body: {
            vehiculo: "vehiculo123",
            parqueadero: "parqueadero123",
            cupo: "cupo123"
        }
    };

    const res = crearRespuesta();

    await registrarEntrada(req, res);

    assert.equal(res.statusCode, 404);
    assert.equal(res.datos.mensaje, "El vehículo no existe");
});

// PRUEBA 3: Parqueadero inexistente
test("Debe rechazar la entrada si el parqueadero no existe", async () => {
    reiniciarSimulaciones();

    vehiculoEncontrado = {
        tipoVehiculo: "carro"
    };

    const req = {
        body: {
            vehiculo: "vehiculo123",
            parqueadero: "parqueadero123",
            cupo: "cupo123"
        }
    };

    const res = crearRespuesta();

    await registrarEntrada(req, res);

    assert.equal(res.statusCode, 404);
    assert.equal(res.datos.mensaje, "El parqueadero no existe");
});

// PRUEBA 4: Cupo inexistente
test("Debe rechazar la entrada si el cupo no existe", async () => {
    reiniciarSimulaciones();

    vehiculoEncontrado = {
        tipoVehiculo: "carro"
    };

    parqueaderoEncontrado = {
        _id: "parqueadero123"
    };

    const req = {
        body: {
            vehiculo: "vehiculo123",
            parqueadero: "parqueadero123",
            cupo: "cupo123"
        }
    };

    const res = crearRespuesta();

    await registrarEntrada(req, res);

    assert.equal(res.statusCode, 404);
    assert.equal(res.datos.mensaje, "El cupo no existe");
});

// PRUEBA 5: Cupo de otro parqueadero
test("Debe rechazar un cupo que no pertenece al parqueadero", async () => {
    reiniciarSimulaciones();

    prepararEntrada();
    cupoEncontrado.parqueadero = "otroParqueadero";

    const req = {
        body: {
            vehiculo: "vehiculo123",
            parqueadero: "parqueadero123",
            cupo: "cupo123"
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

// PRUEBA 6: Tipo de vehículo diferente
test("Debe rechazar la entrada si el tipo de vehículo no coincide con el cupo", async () => {
    reiniciarSimulaciones();

    prepararEntrada();
    cupoEncontrado.tipoVehiculo = "motocicleta";

    const req = {
        body: {
            vehiculo: "vehiculo123",
            parqueadero: "parqueadero123",
            cupo: "cupo123"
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

// PRUEBA 7: Cupo ocupado
test("Debe rechazar la entrada si el cupo está ocupado", async () => {
    reiniciarSimulaciones();

    prepararEntrada();
    cupoEncontrado.estado = "ocupado";

    const req = {
        body: {
            vehiculo: "vehiculo123",
            parqueadero: "parqueadero123",
            cupo: "cupo123"
        }
    };

    const res = crearRespuesta();

    await registrarEntrada(req, res);

    assert.equal(res.statusCode, 400);
    assert.equal(res.datos.mensaje, "El cupo no está disponible");
});

// PRUEBA 8: Vehículo con ticket abierto
test("Debe rechazar la entrada si el vehículo ya tiene un ticket abierto", async () => {
    reiniciarSimulaciones();

    prepararEntrada();

    ticketAbierto = {
        _id: "ticketAnterior",
        estado: "abierto"
    };

    const req = {
        body: {
            vehiculo: "vehiculo123",
            parqueadero: "parqueadero123",
            cupo: "cupo123"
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

// PRUEBA 9: Entrada correcta
test("Debe registrar correctamente la entrada y ocupar el cupo", async () => {
    reiniciarSimulaciones();

    prepararEntrada();

    const req = {
        body: {
            vehiculo: "vehiculo123",
            parqueadero: "parqueadero123",
            cupo: "cupo123"
        }
    };

    const res = crearRespuesta();

    await registrarEntrada(req, res);

    assert.equal(res.statusCode, 201);
    assert.equal(
        res.datos.mensaje,
        "Entrada del vehículo registrada correctamente"
    );
    assert.equal(ticketGuardado.vehiculo, "vehiculo123");
    assert.equal(ticketGuardado.parqueadero, "parqueadero123");
    assert.equal(ticketGuardado.cupo, "cupo123");
    assert.equal(cupoEncontrado.estado, "ocupado");
});

// PRUEBA 10: Consulta de tickets
test("Debe consultar correctamente los tickets registrados", async () => {
    reiniciarSimulaciones();

    ticketsConsultados = [
        {
            _id: "ticket123",
            estado: "abierto"
        },
        {
            _id: "ticket456",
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

// PRUEBA 11: Error al consultar tickets
test("Debe responder con error si falla la consulta de tickets", async () => {
    reiniciarSimulaciones();

    errorConsultaTickets = true;

    const req = {};
    const res = crearRespuesta();

    await listarTickets(req, res);

    assert.equal(res.statusCode, 500);
    assert.equal(
        res.datos.mensaje,
        "Error al consultar los tickets"
    );
    assert.equal(
        res.datos.error,
        "Error simulado de consulta"
    );
});

// PRUEBA 12: Ticket inexistente al registrar salida
test("Debe rechazar la salida si el ticket no existe", async () => {
    reiniciarSimulaciones();

    const req = {
        params: {
            id: "ticket123"
        }
    };

    const res = crearRespuesta();

    await registrarSalida(req, res);

    assert.equal(res.statusCode, 404);
    assert.equal(res.datos.mensaje, "El ticket no existe");
});

// PRUEBA 13: Ticket cerrado
test("Debe rechazar la salida si el ticket ya está cerrado", async () => {
    reiniciarSimulaciones();

    ticketEncontrado = {
        _id: "ticket123",
        estado: "cerrado"
    };

    const req = {
        params: {
            id: "ticket123"
        }
    };

    const res = crearRespuesta();

    await registrarSalida(req, res);

    assert.equal(res.statusCode, 400);
    assert.equal(res.datos.mensaje, "Este ticket ya está cerrado");
});

// PRUEBA 14: Cupo asociado inexistente
test("Debe rechazar la salida si no encuentra el cupo asociado", async () => {
    reiniciarSimulaciones();

    ticketEncontrado = {
        _id: "ticket123",
        estado: "abierto",
        cupo: "cupo123"
    };

    const req = {
        params: {
            id: "ticket123"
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

// PRUEBA 15: Salida correcta
test("Debe registrar correctamente la salida y liberar el cupo", async () => {
    reiniciarSimulaciones();

    ticketEncontrado = {
        _id: "ticket123",
        estado: "abierto",
        cupo: "cupo123",
        async save() {
            return this;
        }
    };

    cupoEncontrado = {
        _id: "cupo123",
        estado: "ocupado",
        async save() {
            return this;
        }
    };

    const req = {
        params: {
            id: "ticket123"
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
