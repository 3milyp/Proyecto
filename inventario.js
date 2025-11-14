// DATOS DE INVENTARIO
const inventoryData = [
    { name: 'Harina de Trigo', current: 150, max: 200 },
    { name: 'Aceite de Girasol (Litro)', current: 45, max: 200 },
    { name: 'Arroz Premium (Kg)', current: 180, max: 200 },
    { name: 'Sal Yodada (Paquete)', current: 15, max: 200 },
    { name: 'Café Molido (Bolsa)', current: 110, max: 200 },
    { name: 'Lentejas (Kg)', current: 5, max: 200 },
    { name: 'Pasta Larga', current: 85, max: 200 },
];

// FUNCIÓN PRINCIPAL PARA DIBUJAR LAS BARRAS
function renderInventory() {
    // 🚨 CORRECCIÓN: Definimos 'dashboard' DENTRO de la función.
    // Esto asegura que el elemento con el ID 'inventory-dashboard' 
    // ha sido cargado en el DOM antes de intentar usarlo.
    const dashboard = document.getElementById('inventory-dashboard');

    // Validación extra: si el elemento no existe, detenemos la ejecución.
    if (!dashboard) {
        console.error("Error: Elemento 'inventory-dashboard' no encontrado en el DOM.");
        return; 
    }
    
    dashboard.innerHTML = ''; // Limpiar el contenido

    inventoryData.forEach(product => {
        // Cálculo de porcentaje
        const percentage = Math.round((product.current / product.max) * 100);
        
        let colorClass = '';

        // Definición de las reglas de color (Stock Alto, Medio, Crítico)
        if (percentage > 75) {
            colorClass = 'color-green'; // Mucho Stock (Verde)
        } else if (percentage >= 20) {
            colorClass = 'color-yellow'; // Poco Stock / Advertencia (Amarillo)
        } else {
            colorClass = 'color-red'; // Poco o Nada / Crítico (Rojo)
        }

        // Creación de la estructura HTML
        const itemHTML = `
            <div class="product-item">
                <div class="product-info">
                    <span class="product-name">${product.name}</span>
                    <span class="stock-level">Stock: ${product.current} / ${product.max}</span>
                </div>
                <div class="progress-bar-container">
                    <div class="progress-bar ${colorClass}" style="width: ${percentage}%">
                        ${percentage}%
                    </div>
                </div>
            </div>
        `;

        dashboard.innerHTML += itemHTML;
    });
}

// 🚨 CORRECCIÓN: Ejecutar la función SÓLO cuando el DOM esté completamente cargado
document.addEventListener('DOMContentLoaded', renderInventory);