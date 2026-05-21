const clases = document.querySelectorAll("input[name='clase']");
const rango1 = document.getElementById("rango1");
const rango2 = document.getElementById("rango2");

const oct1 = document.getElementById("oct1");
const oct2 = document.getElementById("oct2");
const oct3 = document.getElementById("oct3");
const oct4 = document.getElementById("oct4");

const subredes = document.getElementById("subredes");

const btnConfirmar = document.getElementById("btnConfirmar");
const btnValidar = document.getElementById("btnValidar");
const btnGenerar = document.getElementById("btnGenerar");
const btnBorrar = document.getElementById("btnBorrar");
const btnSalir = document.getElementById("btnSalir");

const ipIngresada = document.getElementById("ipIngresada");
const mascaraBase = document.getElementById("mascaraBase");
const ultimaGenerada = document.getElementById("ultimaGenerada");
const saltoRed = document.getElementById("saltoRed");

let claseSeleccionada = "";

clases.forEach(radio => {
    radio.addEventListener("change", () => {
        claseSeleccionada = radio.value;

        if (claseSeleccionada === "A") {
            rango1.value = "0.0.0.0";
            rango2.value = "127.255.255.255";
        }

        if (claseSeleccionada === "B") {
            rango1.value = "128.0.0.0";
            rango2.value = "191.255.255.255";
        }

        if (claseSeleccionada === "C") {
            rango1.value = "192.0.0.0";
            rango2.value = "223.255.255.255";
        }
    });
});

btnConfirmar.addEventListener("click", () => {
    if (claseSeleccionada === "") {
        alert("Seleccione una clase de IP primero.");
        return;
    }

    clases.forEach(radio => radio.disabled = true);

    btnConfirmar.disabled = true;
    btnValidar.disabled = false;

    activarOctetos(true);
    oct1.focus();
});

function activarOctetos(estado) {
    oct1.disabled = !estado;
    oct2.disabled = !estado;
    oct3.disabled = !estado;
    oct4.disabled = !estado;
}

function soloNumeros(input, limite) {
    input.addEventListener("input", () => {
        input.value = input.value.replace(/\D/g, "");

        if (input.value.length > limite) {
            input.value = input.value.slice(0, limite);
        }
    });
}

soloNumeros(oct1, 3);
soloNumeros(oct2, 3);
soloNumeros(oct3, 3);
soloNumeros(oct4, 3);
soloNumeros(subredes, 4);

oct1.addEventListener("input", () => {
    if (oct1.value.length === 3) oct2.focus();
});

oct2.addEventListener("input", () => {
    if (oct2.value.length === 3) oct3.focus();
});

oct3.addEventListener("input", () => {
    if (oct3.value.length === 3) oct4.focus();
});

btnValidar.addEventListener("click", () => {
    const octetos = [oct1, oct2, oct3, oct4];

    for (let i = 0; i < octetos.length; i++) {
        if (octetos[i].value.trim() === "") {
            alert(`El octeto ${i + 1} está vacío. Debe ingresar un número.`);
            marcarError(octetos[i]);
            return;
        }

        if (octetos[i].value.length > 3) {
            alert(`El octeto ${i + 1} solo puede tener máximo 3 dígitos.`);
            marcarError(octetos[i]);
            return;
        }

        if (Number(octetos[i].value) > 255) {
            alert(`El octeto ${i + 1} está fuera del rango. Debe estar entre 0 y 255.`);
            marcarError(octetos[i]);
            return;
        }
    }

    let primerOcteto = Number(oct1.value);

    if (claseSeleccionada === "A" && (primerOcteto < 0 || primerOcteto > 127)) {
        alert("Error en el octeto 1: para la Clase A debe estar entre 0 y 127.");
        marcarError(oct1);
        return;
    }

    if (claseSeleccionada === "B" && (primerOcteto < 128 || primerOcteto > 191)) {
        alert("Error en el octeto 1: para la Clase B debe estar entre 128 y 191.");
        marcarError(oct1);
        return;
    }

    if (claseSeleccionada === "C" && (primerOcteto < 192 || primerOcteto > 223)) {
        alert("Error en el octeto 1: para la Clase C debe estar entre 192 y 223.");
        marcarError(oct1);
        return;
    }

    alert("IP válida. Ahora ingrese la cantidad de IP.");

    activarOctetos(false);
    subredes.disabled = false;
    btnValidar.disabled = true;
    btnGenerar.disabled = false;
    btnBorrar.disabled = false;
    subredes.focus();
});

function marcarError(input) {
    input.disabled = false;
    input.focus();
    input.select();
}

btnGenerar.addEventListener("click", () => {
    if (subredes.value.trim() === "") {
        alert("Ingrese cuántas IP desea generar.");
        subredes.focus();
        return;
    }

    let cantidad = Number(subredes.value);

    if (cantidad < 1) {
        alert("La cantidad debe ser mayor a 0.");
        subredes.focus();
        subredes.select();
        return;
    }

    let bits = 0;

    while (Math.pow(2, bits) < cantidad) {
        bits++;
    }

    let salto = 256 / Math.pow(2, bits);

    if (salto < 2) {
        alert("La cantidad ingresada es demasiado alta. Ingrese máximo 128.");
        subredes.focus();
        subredes.select();
        return;
    }

    limpiarListas();

    let p1 = Number(oct1.value);
    let p2 = Number(oct2.value);
    let p3 = Number(oct3.value);
    let p4 = Number(oct4.value);

    let mascara = 256 - salto;

    if (claseSeleccionada === "A") {
        generarClaseA(p1, p2, p3, p4, cantidad, salto, mascara, bits);
    }

    if (claseSeleccionada === "B") {
        generarClaseB(p1, p2, p3, p4, cantidad, salto, mascara, bits);
    }

    if (claseSeleccionada === "C") {
        generarClaseC(p1, p2, p3, p4, cantidad, salto, mascara, bits);
    }

    ipIngresada.value = `${p1}.${p2}.${p3}.${p4}`;
    saltoRed.value = salto;

    btnGenerar.disabled = true;
    subredes.disabled = true;
});

function generarClaseA(p1, p2, p3, p4, cantidad, salto, mascara, bits) {
    let cidr = 8 + bits;
    let ultima = "";

    for (let i = 1; i <= cantidad; i++) {
        let v2 = p2 + ((i - 1) * salto);
        let o2 = v2 % 256;
        let o1 = p1 + Math.floor(v2 / 256);

        let ip = `${o1}.${o2}.0.0`;
        let primera = `${o1}.${o2}.0.1`;
        let ultimaIp = `${o1}.${o2 + salto - 1}.255.254`;
        let broadcast = `${o1}.${o2 + salto - 1}.255.255`;
        let mask = `255.${mascara}.0.0 /${cidr}`;

        agregarFila(i, ip, primera, ultimaIp, broadcast, mask);
        ultima = ip;
    }

    mascaraBase.value = `255.${mascara}.0.0`;
    ultimaGenerada.value = ultima;
}

function generarClaseB(p1, p2, p3, p4, cantidad, salto, mascara, bits) {
    let cidr = 16 + bits;
    let ultima = "";

    for (let i = 1; i <= cantidad; i++) {
        let v3 = p3 + ((i - 1) * salto);
        let o3 = v3 % 256;
        let o2 = p2 + Math.floor(v3 / 256);

        let ip = `${p1}.${o2}.${o3}.0`;
        let primera = `${p1}.${o2}.${o3}.1`;
        let ultimaIp = `${p1}.${o2}.${o3 + salto - 1}.254`;
        let broadcast = `${p1}.${o2}.${o3 + salto - 1}.255`;
        let mask = `255.255.${mascara}.0 /${cidr}`;

        agregarFila(i, ip, primera, ultimaIp, broadcast, mask);
        ultima = ip;
    }

    mascaraBase.value = `255.255.${mascara}.0`;
    ultimaGenerada.value = ultima;
}

function generarClaseC(p1, p2, p3, p4, cantidad, salto, mascara, bits) {
    let cidr = 24 + bits;
    let ultima = "";

    for (let i = 1; i <= cantidad; i++) {
        let inicio = (i - 1) * salto;

        let ip = `${p1}.${p2}.${p3}.${inicio}`;
        let primera = `${p1}.${p2}.${p3}.${inicio + 1}`;
        let ultimaIp = `${p1}.${p2}.${p3}.${inicio + salto - 2}`;
        let broadcast = `${p1}.${p2}.${p3}.${inicio + salto - 1}`;
        let mask = `255.255.255.${mascara} /${cidr}`;

        agregarFila(i, ip, primera, ultimaIp, broadcast, mask);
        ultima = ip;
    }

    mascaraBase.value = `255.255.255.${mascara}`;
    ultimaGenerada.value = ultima;
}

function agregarFila(n, ip, primera, ultima, broadcast, mascara) {
    agregar("lista1", n);
    agregar("lista2", ip);
    agregar("lista3", primera);
    agregar("lista4", ultima);
    agregar("lista5", broadcast);
    agregar("lista6", mascara);
}

function agregar(id, texto) {
    let li = document.createElement("li");
    li.textContent = texto;
    document.getElementById(id).appendChild(li);
}

function limpiarListas() {
    for (let i = 1; i <= 6; i++) {
        document.getElementById(`lista${i}`).innerHTML = "";
    }
}

btnBorrar.addEventListener("click", () => {
    location.reload();
});

btnSalir.addEventListener("click", () => {
    window.close();

    setTimeout(() => {
        alert("Si no se cerró, es porque el navegador solo permite cerrar ventanas abiertas por JavaScript.");
    }, 300);
});