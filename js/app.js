const form = document.querySelector("#agregar-gasto");
const gastosHTML = document.querySelector("#gastos ul")
let presupuesto = 0;

const eliminarGasto = (id) => {
    presupuesto.eliminarGasto(id)
    const { gastos, restante } = presupuesto;
    ui.mostrarGastos(gastos);
    ui.actualizarRestante(restante)
    ui.comprobarPresupuesto(presupuesto)
}

class Presupuesto {
    constructor(presupuesto) {
        this.presupuesto = presupuesto
        this.restante = presupuesto
        this.gastos = [];
    }

    nuevoGasto(gasto) {
        this.gastos = [...this.gastos, gasto];
        this.calcularRestante();
    }

    calcularRestante() {
        const gastado = this.gastos.reduce((total, gasto) => total + gasto.cantidad, 0)
        this.restante = this.presupuesto - gastado;
    }

    eliminarGasto(id) {
        this.gastos = this.gastos.filter(gasto => gasto.id !== id);
        this.calcularRestante();
    }
}

class UI {
    insertarPresupuesto(cantidad) {
        const { presupuesto, restante } = cantidad;
        document.querySelector("#total").textContent = presupuesto;
        document.querySelector("#restante").textContent = restante;
    }

    mostrarAlerta(mensaje, tipo) {
        const alerta = document.createElement("DIV");
        alerta.classList.add("text-center", "alert");

        if (tipo === "error") {
            alerta.classList.add("alert-danger");
        }

        if (tipo !== "error") {
            alerta.classList.add("alert-success");
        }

        alerta.textContent = mensaje;

        document.querySelector(".primario").insertBefore(alerta, form)

        setTimeout(() => {
            alerta.remove()
        }, 2000);
    }

    mostrarGastos(gastos) {

        this.limpiarHTML(gastosHTML);

        gastos.forEach(gasto => {
            const { cantidad, nombre, id } = gasto;

            const nuevoGasto = document.createElement("LI");
            nuevoGasto.className = "list-group-item d-flex justify-content-between align-items-center";
            nuevoGasto.dataset.id = id;

            nuevoGasto.innerHTML = `${nombre} <span class="badge badge-primary badge-pill">${cantidad}</span>`;

            const btnBorrar = document.createElement("BUTTON");
            btnBorrar.innerHTML = "Borrar &times"
            btnBorrar.classList.add("btn", "btn-danger", "borrar-gasto")
            btnBorrar.onclick = () => {
                eliminarGasto(id)
            }
            nuevoGasto.appendChild(btnBorrar)

            gastosHTML.appendChild(nuevoGasto)
        })
    }

    limpiarHTML = (referencia) => {
        while (referencia.firstChild) {
            referencia.removeChild(referencia.firstChild);
        }
    }

    actualizarRestante(restante) {
        document.querySelector("#restante").textContent = restante;
    }

    comprobarPresupuesto(presupuestoObj) {
        const { presupuesto, restante } = presupuestoObj;
        const restanteDiv = document.querySelector(".restante");

        //Resetear clases siempre
        restanteDiv.classList.remove("alert-success", "alert-warning", "alert-danger");

        if (restante > presupuesto / 2) {
            restanteDiv.classList.add("alert-success");
            form.querySelector("button[type='submit']").disabled = false;
        }

        if (restante <= presupuesto / 2) {
            restanteDiv.classList.add("alert-warning");
        }

        if (restante <= presupuesto / 4) {
            restanteDiv.classList.add("alert-danger");
        }

        if (restante <= 0) {
            ui.mostrarAlerta("El presupuesto se ha agotado", "error");
            form.querySelector("button[type='submit']").disabled = true;
        }
    }

}

const ui = new UI();


const agregarGasto = (e) => {
    e.preventDefault();

    const inputNombreGasto = document.querySelector("#gasto").value;
    const inputCantidadGasto = parseFloat(document.querySelector("#cantidad").value);

    if (inputNombreGasto === "" || inputCantidadGasto === "") {
        ui.mostrarAlerta("Ambos campos son obligatorios", "error")
        return;
    }

    if (inputCantidadGasto <= 0 || isNaN(inputCantidadGasto)) {
        ui.mostrarAlerta("Cantidad no válida", "error")
        return
    }

    const gasto = {
        nombre: inputNombreGasto,
        cantidad: inputCantidadGasto,
        id: Date.now()
    }

    presupuesto.nuevoGasto(gasto);

    ui.mostrarAlerta("gasto agregado correctamente");

    const { gastos, restante } = presupuesto;
    ui.mostrarGastos(gastos)
    ui.actualizarRestante(restante)
    ui.comprobarPresupuesto(presupuesto)

    form.reset();
}

const preguntarPresupuesto = () => {
    //Cuando le da click a cancelar, el valor es null y no queremos eso
    const presupuestoUsuario = parseFloat(prompt("¿Cuál es tu presupuesto?"));
    if (presupuestoUsuario === "" || presupuestoUsuario === null || isNaN(presupuestoUsuario) || presupuestoUsuario <= 0) {
        window.location.reload()
    }

    presupuesto = new Presupuesto(presupuestoUsuario)

    ui.insertarPresupuesto(presupuesto)
}

const eventListener = () => {
    document.addEventListener("DOMContentLoaded", preguntarPresupuesto)
    form.addEventListener("submit", agregarGasto)
}

eventListener();