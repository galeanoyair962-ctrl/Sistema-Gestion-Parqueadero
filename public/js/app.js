
const API_URL = "http://localhost:3000/api";

// Consultar usuarios
async function consultarUsuarios() {
    try {
        const respuesta = await fetch(`${API_URL}/usuarios`);
        const usuarios = await respuesta.json();

        const contenedor = document.getElementById("tabla-usuarios");
        const tabla = document.createElement("table");

        tabla.innerHTML = `
            <thead>
                <tr>
                    <th>Nombre</th>
                    <th>Correo</th>
                    <th>Rol</th>
                    <th>Estado</th>
                </tr>
            </thead>
            <tbody></tbody>
        `;

        const cuerpo = tabla.querySelector("tbody");

        usuarios.forEach(usuario => {
            const fila = document.createElement("tr");

            const valores = [
                usuario.nombre,
                usuario.correo,
                usuario.rol?.nombre || "No disponible",
                usuario.estado
            ];

            valores.forEach(valor => {
                const celda = document.createElement("td");
                celda.textContent = valor || "No disponible";
                fila.appendChild(celda);
            });

            cuerpo.appendChild(fila);
        });

        contenedor.replaceChildren(tabla);

    } catch (error) {
        document.getElementById("tabla-usuarios").textContent =
            "Error al consultar los usuarios.";
        console.error(error);
    }
}

// Consultar vehículos
async function consultarVehiculos() {
    try {
        const respuesta = await fetch(`${API_URL}/vehiculos`);
        const vehiculos = await respuesta.json();

        const contenedor = document.getElementById("tabla-vehiculos");
        const tabla = document.createElement("table");

        tabla.innerHTML = `
            <thead>
                <tr>
                    <th>Placa</th>
                    <th>Tipo</th>
                    <th>Marca</th>
                    <th>Modelo</th>
                    <th>Color</th>
                    <th>Propietario</th>
                    <th>Estado</th>
                </tr>
            </thead>
            <tbody></tbody>
        `;

        const cuerpo = tabla.querySelector("tbody");

        vehiculos.forEach(vehiculo => {
            const fila = document.createElement("tr");

            const valores = [
                vehiculo.placa,
                vehiculo.tipoVehiculo,
                vehiculo.marca,
                vehiculo.modelo,
                vehiculo.color,
                vehiculo.propietario?.nombre || "No disponible",
                vehiculo.estado
            ];

            valores.forEach(valor => {
                const celda = document.createElement("td");
                celda.textContent = valor || "No disponible";
                fila.appendChild(celda);
            });

            cuerpo.appendChild(fila);
        });

        contenedor.replaceChildren(tabla);

    } catch (error) {
        document.getElementById("tabla-vehiculos").textContent =
            "Error al consultar los vehículos.";
        console.error(error);
    }
}

// Consultar parqueaderos
async function consultarParqueaderos() {
    try {
        const respuesta = await fetch(`${API_URL}/parqueaderos`);
        const parqueaderos = await respuesta.json();

        const contenedor = document.getElementById("tabla-parqueaderos");
        const tabla = document.createElement("table");

        tabla.innerHTML = `
            <thead>
                <tr>
                    <th>Nombre</th>
                    <th>Dirección</th>
                    <th>Ciudad</th>
                    <th>Capacidad</th>
                    <th>Estado</th>
                </tr>
            </thead>
            <tbody></tbody>
        `;

        const cuerpo = tabla.querySelector("tbody");

        parqueaderos.forEach(parqueadero => {
            const fila = document.createElement("tr");

            const valores = [
                parqueadero.nombre,
                parqueadero.direccion,
                parqueadero.ciudad,
                parqueadero.capacidadTotal,
                parqueadero.estado
            ];

            valores.forEach(valor => {
                const celda = document.createElement("td");
                celda.textContent = valor ?? "No disponible";
                fila.appendChild(celda);
            });

            cuerpo.appendChild(fila);
        });

        contenedor.replaceChildren(tabla);

    } catch (error) {
        document.getElementById("tabla-parqueaderos").textContent =
            "Error al consultar los parqueaderos.";
        console.error(error);
    }
}

// Consultar cupos
async function consultarCupos() {
    try {
        const respuesta = await fetch(`${API_URL}/cupos`);
        const cupos = await respuesta.json();

        const contenedor = document.getElementById("tabla-cupos");
        const tabla = document.createElement("table");

        tabla.innerHTML = `
            <thead>
                <tr>
                    <th>Número</th>
                    <th>Tipo de vehículo</th>
                    <th>Estado</th>
                </tr>
            </thead>
            <tbody></tbody>
        `;

        const cuerpo = tabla.querySelector("tbody");

        cupos.forEach(cupo => {
            const fila = document.createElement("tr");

            const valores = [
                cupo.numero,
                cupo.tipoVehiculo,
                cupo.estado
            ];

            valores.forEach(valor => {
                const celda = document.createElement("td");
                celda.textContent = valor || "No disponible";
                fila.appendChild(celda);
            });

            cuerpo.appendChild(fila);
        });

        contenedor.replaceChildren(tabla);

    } catch (error) {
        document.getElementById("tabla-cupos").textContent =
            "Error al consultar los cupos.";
        console.error(error);
    }
}

// Consultar tickets
async function consultarTickets() {
    try {
        const respuesta = await fetch(`${API_URL}/tickets`);
        const tickets = await respuesta.json();

        const contenedor = document.getElementById("tabla-tickets");
        const tabla = document.createElement("table");

        tabla.innerHTML = `
            <thead>
                <tr>
                    <th>Vehículo</th>
                    <th>Parqueadero</th>
                    <th>Cupo</th>
                    <th>Entrada</th>
                    <th>Salida</th>
                    <th>Estado</th>
                </tr>
            </thead>
            <tbody></tbody>
        `;

        const cuerpo = tabla.querySelector("tbody");

        tickets.forEach(ticket => {
            const fila = document.createElement("tr");

            const valores = [
                ticket.vehiculo?.placa || "No disponible",
                ticket.parqueadero?.nombre || "No disponible",
                ticket.cupo?.numero || "No disponible",
                ticket.fechaEntrada
                    ? new Date(ticket.fechaEntrada).toLocaleString("es-CO")
                    : "No disponible",
                ticket.fechaSalida
                    ? new Date(ticket.fechaSalida).toLocaleString("es-CO")
                    : "Pendiente",
                ticket.estado
            ];

            valores.forEach(valor => {
                const celda = document.createElement("td");
                celda.textContent = valor || "No disponible";
                fila.appendChild(celda);
            });

            cuerpo.appendChild(fila);
        });

        contenedor.replaceChildren(tabla);

    } catch (error) {
        document.getElementById("tabla-tickets").textContent =
            "Error al consultar los tickets.";
        console.error(error);
    }
}

// Consultar tarifas
async function consultarTarifas() {
    try {
        const respuesta = await fetch(`${API_URL}/tarifas`);
        const tarifas = await respuesta.json();

        const contenedor = document.getElementById("tabla-tarifas");
        const tabla = document.createElement("table");

        tabla.innerHTML = `
            <thead>
                <tr>
                    <th>Tipo de vehículo</th>
                    <th>Valor por hora</th>
                    <th>Estado</th>
                </tr>
            </thead>
            <tbody></tbody>
        `;

        const cuerpo = tabla.querySelector("tbody");

        tarifas.forEach(tarifa => {
            const fila = document.createElement("tr");

            const valores = [
                tarifa.tipoVehiculo,
                tarifa.valorHora !== undefined
                    ? `$${Number(tarifa.valorHora).toLocaleString("es-CO")}`
                    : "No disponible",
                tarifa.estado
            ];

            valores.forEach(valor => {
                const celda = document.createElement("td");
                celda.textContent = valor || "No disponible";
                fila.appendChild(celda);
            });

            cuerpo.appendChild(fila);
        });

        contenedor.replaceChildren(tabla);

    } catch (error) {
        document.getElementById("tabla-tarifas").textContent =
            "Error al consultar las tarifas.";
        console.error(error);
    }
}

// Consultar pagos
async function consultarPagos() {
    try {
        const respuesta = await fetch(`${API_URL}/pagos`);
        const pagos = await respuesta.json();

        const contenedor = document.getElementById("tabla-pagos");
        const tabla = document.createElement("table");

        tabla.innerHTML = `
            <thead>
                <tr>
                    <th>Vehículo</th>
                    <th>Parqueadero</th>
                    <th>Valor</th>
                    <th>Método de pago</th>
                    <th>Fecha</th>
                    <th>Estado</th>
                </tr>
            </thead>
            <tbody></tbody>
        `;

        const cuerpo = tabla.querySelector("tbody");

        pagos.forEach(pago => {
            const fila = document.createElement("tr");

            const valores = [
                pago.ticket?.vehiculo?.placa || "No disponible",
                pago.ticket?.parqueadero?.nombre || "No disponible",
                pago.valorTotal !== undefined
    ? `$${Number(pago.valorTotal).toLocaleString("es-CO")}`
    : "No disponible",
                pago.metodoPago,
                pago.fechaPago
                    ? new Date(pago.fechaPago).toLocaleString("es-CO")
                    : "No disponible",
                pago.estado
            ];

            valores.forEach(valor => {
                const celda = document.createElement("td");
                celda.textContent = valor || "No disponible";
                fila.appendChild(celda);
            });

            cuerpo.appendChild(fila);
        });

        contenedor.replaceChildren(tabla);

    } catch (error) {
        document.getElementById("tabla-pagos").textContent =
            "Error al consultar los pagos.";
        console.error(error);
    }
}

// Consultar roles
async function consultarRoles() {
    try {
        const respuesta = await fetch(`${API_URL}/roles`);
        const roles = await respuesta.json();

        const contenedor = document.getElementById("tabla-roles");
        const tabla = document.createElement("table");

        tabla.innerHTML = `
            <thead>
                <tr>
                    <th>Nombre del rol</th>
                    <th>Descripción</th>
                    <th>Permisos</th>
                    <th>Estado</th>
                </tr>
            </thead>
            <tbody></tbody>
        `;

        const cuerpo = tabla.querySelector("tbody");

        roles.forEach(rol => {
            const fila = document.createElement("tr");

            const valores = [
                rol.nombre,
                rol.descripcion,
                Array.isArray(rol.permisos)
                    ? rol.permisos.join(", ")
                    : "No disponible",
                rol.estado
            ];

            valores.forEach(valor => {
                const celda = document.createElement("td");
                celda.textContent = valor || "No disponible";
                fila.appendChild(celda);
            });

            cuerpo.appendChild(fila);
        });

        contenedor.replaceChildren(tabla);

    } catch (error) {
        document.getElementById("tabla-roles").textContent =
            "Error al consultar los roles.";
        console.error(error);
    }
}

// Cargar todos los módulos cuando se abra la página
document.addEventListener("DOMContentLoaded", () => {
    consultarUsuarios();
    consultarVehiculos();
    consultarParqueaderos();
    consultarCupos();
    consultarTickets();
    consultarTarifas();
    consultarPagos();
    consultarRoles();
});
