// DATOS DE EJEMPLO
const lotesData = [
    { lote: 'LOTE001', entrada: '2025-05-01', vencimiento: '2025-11-30', pedido: '0005', descripcion: 'Harina de Trigo, Lote A' },
    { lote: 'LOTE002', entrada: '2025-05-15', vencimiento: '2026-03-20', pedido: '0005', descripcion: 'Azúcar Refinada, Lote B' },
    { lote: 'LOTE003', entrada: '2025-06-01', vencimiento: '2025-10-15', pedido: '0006', descripcion: 'Aceite de Girasol, Vencido' },
    { lote: 'LOTE004', entrada: '2025-07-10', vencimiento: '2026-06-10', pedido: '0007', descripcion: 'Arroz Premium, 5kg' },
    { lote: 'LOTE005', entrada: '2025-08-01', vencimiento: '2025-11-15', pedido: '0007', descripcion: 'Lentejas, Lote C' },
    { lote: 'LOTE006', entrada: '2025-09-20', vencimiento: '2026-01-01', pedido: '0008', descripcion: 'Café Molido, Molienda Fina' },
    { lote: 'LOTE007', entrada: '2024-10-01', vencimiento: '2025-10-31', pedido: '0008', descripcion: 'Pasta Larga, Lote D' },
    { lote: 'LOTE008', entrada: '2025-10-05', vencimiento: '2026-10-05', pedido: '0009', descripcion: 'Sal yodada, Lote E' },
];

const tableBody = document.getElementById('table-body');

// Función para renderizar la tabla con los datos proporcionados
function renderTable(data) {
    tableBody.innerHTML = ''; // Limpia el contenido actual
    // Obtiene la fecha de hoy para comparar vencimiento
    const today = new Date().toISOString().split('T')[0]; 

    data.forEach(lote => {
        const row = tableBody.insertRow();
        
        // Marcar si el lote está vencido
        if (lote.vencimiento < today) {
            row.classList.add('vencido');
        }

        // Insertar las celdas en el orden correcto
        row.insertCell().textContent = lote.lote;
        row.insertCell().textContent = lote.entrada;
        row.insertCell().textContent = lote.vencimiento;
        row.insertCell().textContent = lote.pedido;
        row.insertCell().textContent = lote.descripcion;
    });
}

// FUNCIÓN PRINCIPAL DE FILTRADO (Asignada a los eventos onkeyup/onchange en el HTML)
function filterTable() {
    // Obtener valores de los campos de búsqueda
    const searchLoteValue = document.getElementById('search-lote').value.toLowerCase();
    const startDateValue = document.getElementById('filter-date-start').value;
    const endDateValue = document.getElementById('filter-date-end').value;

    const filteredData = lotesData.filter(lote => {
        // 1. Filtrado por Texto (Lote o Pedido)
        const loteMatch = lote.lote.toLowerCase().includes(searchLoteValue) || 
                          lote.pedido.toLowerCase().includes(searchLoteValue);

        // 2. Filtrado por Fecha de Entrada (Desde)
        const startDateMatch = startDateValue 
            ? lote.entrada >= startDateValue
            : true;

        // 3. Filtrado por Fecha de Vencimiento (Hasta)
        const endDateMatch = endDateValue 
            ? lote.vencimiento <= endDateValue
            : true;

        // Debe cumplir con TODAS las condiciones
        return loteMatch && startDateMatch && endDateMatch;
    });

    // Volver a dibujar la tabla con los datos filtrados
    renderTable(filteredData);
}

// Iniciar la tabla con todos los datos al cargar la página
document.addEventListener('DOMContentLoaded', () => {
    renderTable(lotesData);
});