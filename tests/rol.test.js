
const { test } = require("node:test");
const assert = require("node:assert/strict");
const proxyquire = require("proxyquire").noCallThru();

// Simulación del modelo Rol
let rolGuardado = null;
let rolEncontrado = null;
let rolesConsultados = [];

class RolSimulado {
    constructor(datos) {
        Object.assign(this, datos);
        this._id = "rol123";
        this.estado = "activo";
    }

    async save() {
        rolGuardado = this;
        return this;
    }

    static async findOne() {
        return rolEncontrado;
    }

    static async find() {
        return rolesConsultados;
    }
}

// Cargar controlador con el modelo simulado
const {
    crearRol,
    listarRoles
} = proxyquire("../src/controllers/rolController", {
    "../models/Rol": RolSimulado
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

// Restablecer simulaciones
function reiniciarSimulaciones() {
    rolGuardado = null;
    rolEncontrado = null;
    rolesConsultados = [];
}

// PRUEBA 1: Campos obligatorios
test("Debe rechazar la creación si faltan campos obligatorios", async () => {
    reiniciarSimulaciones();

    const req = {
        body: {
            nombre: "administrador"
        }
    };

    const res = crearRespuesta();

    await crearRol(req, res);

    assert.equal(res.statusCode, 400);
    assert.equal(
        res.datos.mensaje,
        "El nombre y la descripción son obligatorios"
    );
});

// PRUEBA 2: Rol duplicado
test("Debe rechazar un rol que ya está registrado", async () => {
    reiniciarSimulaciones();

    rolEncontrado = {
        nombre: "administrador"
    };

    const req = {
        body: {
            nombre: "administrador",
            descripcion: "Rol de administración"
        }
    };

    const res = crearRespuesta();

    await crearRol(req, res);

    assert.equal(res.statusCode, 400);
    assert.equal(
        res.datos.mensaje,
        "Este rol ya está registrado"
    );
});

// PRUEBA 3: Creación correcta
test("Debe crear correctamente un rol", async () => {
    reiniciarSimulaciones();

    const req = {
        body: {
            nombre: "supervisor",
            descripcion: "Rol encargado de supervisar",
            permisos: ["consultar", "editar"]
        }
    };

    const res = crearRespuesta();

    await crearRol(req, res);

    assert.equal(res.statusCode, 201);
    assert.equal(
        res.datos.mensaje,
        "Rol creado correctamente"
    );

    assert.equal(
        res.datos.rol.nombre,
        "supervisor"
    );

    assert.equal(
        rolGuardado.descripcion,
        "Rol encargado de supervisar"
    );

    assert.deepEqual(
        rolGuardado.permisos,
        ["consultar", "editar"]
    );
});

// PRUEBA 4: Consulta de roles
test("Debe consultar correctamente los roles registrados", async () => {
    reiniciarSimulaciones();

    rolesConsultados = [
        {
            nombre: "administrador",
            descripcion: "Rol principal"
        },
        {
            nombre: "supervisor",
            descripcion: "Rol de supervisión"
        }
    ];

    const req = {};
    const res = crearRespuesta();

    await listarRoles(req, res);

    assert.equal(res.statusCode, 200);
    assert.equal(res.datos.length, 2);
    assert.equal(res.datos[0].nombre, "administrador");
    assert.equal(res.datos[1].nombre, "supervisor");
});


// PRUEBA 5: Error al consultar roles
test("Debe responder con error si falla la consulta de roles", async () => {
    reiniciarSimulaciones();

    RolSimulado.find = async () => {
        throw new Error("Error simulado de consulta");
    };

    const req = {};
    const res = crearRespuesta();

    await listarRoles(req, res);

    assert.equal(res.statusCode, 500);

    assert.equal(
        res.datos.mensaje,
        "Error al consultar los roles"
    );

    // Verificar que no se expongan detalles internos
    assert.equal(
        res.datos.error,
        undefined
    );
});
