
const { test } = require("node:test");
const assert = require("node:assert/strict");
const proxyquire = require("proxyquire").noCallThru();

const ID_TICKET = "507f1f77bcf86cd799439011";

let pagoCreado;
let pagoGuardado;
let ticketSimulado;
let tarifaSimulada;
let pagoEncontrado;
let pagosConsultados;
let errorGuardar;
let errorConsultar;

class PagoSimulado {
    constructor(datos) {
        pagoCreado = datos;
        this._id = "507f1f77bcf86cd799439012";
        Object.assign(this, datos);
    }

    async save() {
        if (errorGuardar) {
            throw new Error(errorGuardar);
        }

        pagoGuardado = true;
        return this;
    }

    static findOne() {
        return Promise.resolve(pagoEncontrado);
    }

    static find() {
        if (errorConsultar) {
            return {
                populate() {
                    return Promise.reject(new Error(errorConsultar));
                }
            };
        }

        return {
            populate() {
                return Promise.resolve(pagosConsultados);
            }
        };
    }
}

class TicketSimulado {
    static findById() {
        return {
            populate() {
                return Promise.resolve(ticketSimulado);
            }
        };
    }
}

class TarifaSimulada {
    static findOne() {
        return Promise.resolve(tarifaSimulada);
    }
}

const { registrarPago, listarPagos } = proxyquire(
    "../src/controllers/pagoController",
    {
        "../models/Pago": PagoSimulado,
        "../models/Ticket": TicketSimulado,
        "../models/Tarifa": TarifaSimulada
    }
);

function crearRespuesta() {
    return {
        statusCode: null,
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

function reiniciarSimulaciones() {
    pagoCreado = null;
    pagoGuardado = false;

    ticketSimulado = {
        estado: "cerrado",
        vehiculo: {
            placa: "ABC123",
            tipoVehiculo: "carro"
        },
        fechaEntrada: new Date("2026-11-28T10:00:00"),
        fechaSalida: new Date("2026-11-28T11:30:00")
    };

    tarifaSimulada = {
        valorHora: 5000
    };

    pagoEncontrado = null;
    pagosConsultados = [];
    errorGuardar = null;
    errorConsultar = null;
}

// PRUEBA 1
test("Debe rechazar el registro si faltan campos obligatorios", async () => {
    reiniciarSimulaciones();

    const req = {
        body: {
            ticket: "",
            metodoPago: ""
        }
    };

    const res = crearRespuesta();

    await registrarPago(req, res);

    assert.equal(res.statusCode, 400);
    assert.equal(
        res.datos.mensaje,
        "El ticket y el método de pago son obligatorios"
    );
});

// PRUEBA 2
test("Debe rechazar un método de pago no permitido", async () => {
    reiniciarSimulaciones();

    const req = {
        body: {
            ticket: ID_TICKET,
            metodoPago: "cheque"
        }
    };

    const res = crearRespuesta();

    await registrarPago(req, res);

    assert.equal(res.statusCode, 400);
    assert.equal(
        res.datos.mensaje,
        "El método de pago no es válido"
    );
});

// PRUEBA 3
test("Debe rechazar el pago si el ticket no existe", async () => {
    reiniciarSimulaciones();
    ticketSimulado = null;

    const req = {
        body: {
            ticket: ID_TICKET,
            metodoPago: "efectivo"
        }
    };

    const res = crearRespuesta();

    await registrarPago(req, res);

    assert.equal(res.statusCode, 404);
    assert.equal(res.datos.mensaje, "El ticket no existe");
});

// PRUEBA 4
test("Debe rechazar el pago si el ticket todavía está abierto", async () => {
    reiniciarSimulaciones();
    ticketSimulado.estado = "abierto";

    const req = {
        body: {
            ticket: ID_TICKET,
            metodoPago: "efectivo"
        }
    };

    const res = crearRespuesta();

    await registrarPago(req, res);

    assert.equal(res.statusCode, 400);
    assert.equal(
        res.datos.mensaje,
        "No se puede pagar un ticket que todavía está abierto"
    );
});

// PRUEBA 5
test("Debe rechazar un ticket que ya tiene un pago registrado", async () => {
    reiniciarSimulaciones();
    pagoEncontrado = {
        _id: "pagoExistente"
    };

    const req = {
        body: {
            ticket: ID_TICKET,
            metodoPago: "efectivo"
        }
    };

    const res = crearRespuesta();

    await registrarPago(req, res);

    assert.equal(res.statusCode, 400);
    assert.equal(
        res.datos.mensaje,
        "Este ticket ya tiene un pago registrado"
    );
});

// PRUEBA 6
test("Debe rechazar el pago si no existe una tarifa activa", async () => {
    reiniciarSimulaciones();
    tarifaSimulada = null;

    const req = {
        body: {
            ticket: ID_TICKET,
            metodoPago: "efectivo"
        }
    };

    const res = crearRespuesta();

    await registrarPago(req, res);

    assert.equal(res.statusCode, 404);
    assert.equal(
        res.datos.mensaje,
        "No existe una tarifa activa para este vehículo"
    );
});

// PRUEBA 7
test("Debe rechazar el pago si las fechas del ticket no son válidas", async () => {
    reiniciarSimulaciones();

    ticketSimulado.fechaEntrada = new Date("fecha-invalida");
    ticketSimulado.fechaSalida = new Date("fecha-invalida");

    const req = {
        body: {
            ticket: ID_TICKET,
            metodoPago: "efectivo"
        }
    };

    const res = crearRespuesta();

    await registrarPago(req, res);

    assert.equal(res.statusCode, 400);
    assert.equal(
        res.datos.mensaje,
        "Las fechas del ticket no son válidas"
    );
});

// PRUEBA 8
test("Debe registrar correctamente un pago y calcular las horas cobradas", async () => {
    reiniciarSimulaciones();

    const req = {
        body: {
            ticket: ID_TICKET,
            metodoPago: "efectivo"
        }
    };

    const res = crearRespuesta();

    await registrarPago(req, res);

    assert.equal(res.statusCode, 201);
    assert.equal(
        res.datos.mensaje,
        "Pago registrado correctamente"
    );

    assert.equal(res.datos.detalle.vehiculo, "ABC123");
    assert.equal(res.datos.detalle.tipoVehiculo, "carro");
    assert.equal(res.datos.detalle.horasCobradas, 2);
    assert.equal(res.datos.detalle.valorPorHora, 5000);
    assert.equal(res.datos.detalle.valorTotal, 10000);
    assert.equal(res.datos.detalle.metodoPago, "efectivo");

    assert.equal(pagoGuardado, true);
    assert.equal(pagoCreado.valorTotal, 10000);
    assert.equal(pagoCreado.estado, "pagado");
});

// PRUEBA 9
test("Debe manejar errores al registrar un pago sin exponer detalles internos", async () => {
    reiniciarSimulaciones();
    errorGuardar = "Error de prueba";

    const req = {
        body: {
            ticket: ID_TICKET,
            metodoPago: "efectivo"
        }
    };

    const res = crearRespuesta();

    await registrarPago(req, res);

    assert.equal(res.statusCode, 500);
    assert.equal(
        res.datos.mensaje,
        "Error interno al registrar el pago"
    );
    assert.equal(res.datos.error, undefined);
});

// PRUEBA 10
test("Debe consultar correctamente todos los pagos", async () => {
    reiniciarSimulaciones();

    pagosConsultados = [
        {
            _id: "pago123",
            valorTotal: 5000,
            metodoPago: "efectivo",
            estado: "pagado"
        }
    ];

    const req = {};
    const res = crearRespuesta();

    await listarPagos(req, res);

    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.datos, pagosConsultados);
});

// PRUEBA 11
test("Debe manejar errores al consultar los pagos sin exponer detalles internos", async () => {
    reiniciarSimulaciones();
    errorConsultar = "Error de consulta";

    const req = {};
    const res = crearRespuesta();

    await listarPagos(req, res);

    assert.equal(res.statusCode, 500);
    assert.equal(
        res.datos.mensaje,
        "Error interno al consultar los pagos"
    );
    assert.equal(res.datos.error, undefined);
});

// PRUEBA 12
test("Debe normalizar el método de pago antes de registrarlo", async () => {
    reiniciarSimulaciones();

    const req = {
        body: {
            ticket: ID_TICKET,
            metodoPago: " EFECTIVO "
        }
    };

    const res = crearRespuesta();

    await registrarPago(req, res);

    assert.equal(res.statusCode, 201);
    assert.equal(pagoCreado.metodoPago, "efectivo");
    assert.equal(res.datos.detalle.metodoPago, "efectivo");
});
