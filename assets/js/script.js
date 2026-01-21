const inputCLP = document.getElementById("inputCLP")
const selectMoneda = document.getElementById("selectMoneda")
const btnBuscar = document.getElementById("botonBuscar")
const resultado = document.getElementById("resultado")
const apiURL = "./assets/data/mindicador.json";
let grafico


// -------------------- Botón de conversión --------------------
btnBuscar.addEventListener("click", async () => {

    let valor = Number(inputCLP.value)
    let moneda = selectMoneda.value

    getValorMoneda(moneda, valor)

    const historial = await getHistorial(moneda);
    renderGrafico(moneda, historial);
})


// -------------------- Función para convertir --------------------
async function getValorMoneda(moneda, valor) {

    try {
        const res = await fetch(apiURL);
        const data = await res.json();

        let divisa = valor / data[moneda].valor;
        resultado.innerHTML = divisa.toFixed(2);

    } catch (error) {
        resultado.innerHTML = "Error al obtener los datos";
        console.error(error);
    }
}


// -------------------- Función para llenar select --------------------
async function renderMonedas() {

    try {
        const res = await fetch(apiURL);
        const data = await res.json();

        selectMoneda.innerHTML = "";

        Object.keys(data).forEach(key => {
            const monedaObj = data[key];

            if (monedaObj.unidad_medida === "Pesos") {
                const option = document.createElement("option")
                option.value = key;
                option.textContent = monedaObj.nombre;
                selectMoneda.appendChild(option);
            }
        });
    }

    catch (error) {
        console.error("Error al cargar monedas", error);
        const errorElement = document.getElementById("error");
        errorElement.textContent = "No se pudieron cargar las monedas. Intenta más tarde.";
    }
}


// -------------------- Función para generar historial --------------------
async function getHistorial(moneda) {
    try {
        const res = await fetch(apiURL);
        const data = await res.json();
        const valorActual = data[moneda].valor;

        const historial = [];
        for (let i = 15; i > 0; i--) {
            historial.push({
                fecha: `Día -${i}`,
                valor: (valorActual * (1 + (Math.random() - 0.5) * 0.02)).toFixed(2)
            });
        }

        return historial;
    } catch (error) {
        console.error("Error al generar historial:", error);

        const errorElement = document.getElementById("error");
        if (errorElement) {
            errorElement.textContent = "No se pudo generar el historial. Intenta más tarde.";
        }

        return [];
    }
}

// -------------------- Función para dibujar gráfico --------------------
function renderGrafico(moneda, historial) {
    const ctx = document.getElementById("graficoMoneda").getContext("2d");

    if (grafico) {
        grafico.destroy();
    }
    grafico = new Chart(ctx, {
        type: "line",
        data: {
            labels: historial.map(d => d.fecha),
            datasets: [{
                label: moneda,
                data: historial.map(d => d.valor),
                borderColor: "darkblue",
                backgroundColor: "lightblue",
                fill: true
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: false
                }
            }
        }
    });
}

renderMonedas()