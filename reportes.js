// 1. DATOS DE EJEMPLO SIMULADOS
const productsData = [
    { name: 'Arroz Premium', sales: 1500, expired: 5, stock: 180, maxStock: 200, category: 'Grano' },
    { name: 'Harina de Trigo', sales: 850, expired: 10, stock: 150, maxStock: 200, category: 'Harina' },
    { name: 'Aceite de Girasol', sales: 1900, expired: 2, stock: 45, maxStock: 200, category: 'Líquido' },
    { name: 'Pasta Larga', sales: 1200, expired: 80, stock: 85, maxStock: 200, category: 'Pasta' },
    { name: 'Sal Yodada', sales: 400, expired: 0, stock: 15, maxStock: 200, category: 'Condimento' },
    { name: 'Café Molido', sales: 2500, expired: 1, stock: 110, maxStock: 200, category: 'Bebida' },
    { name: 'Lentejas', sales: 100, expired: 50, stock: 5, maxStock: 200, category: 'Grano' },
];

// FUNCIÓN PARA GENERAR EL HTML DE CADA TARJETA DE REPORTE
function generateReportListHTML(title, data, valueKey, barClass) {
    if (data.length === 0) {
         return `<div class="report-card"><h3>${title}</h3><p>No hay datos disponibles para este reporte.</p></div>`;
    }
    
    // El valor máximo es el primer elemento (ya que los datos están ordenados)
    const maxValue = data[0][valueKey];

    let listHTML = data.map(product => {
        const value = product[valueKey];
        // Calcular el ancho de la barra basado en el valor más alto
        const barWidth = maxValue > 0 ? (value / maxValue) * 100 : 0;
        
        let displayValue = value;
        
        return `
            <li class="report-item">
                <span class="product-name">${product.name}</span>
                <span>${displayValue}</span>
            </li>
            <div class="bar-container">
                <div class="bar ${barClass}" style="width: ${barWidth}%" title="${product.name}: ${value}"></div>
            </div>
        `;
    }).join('');

    return `
        <div class="report-card">
            <h3>${title}</h3>
            <ul class="report-list">
                ${listHTML}
            </ul>
        </div>
    `;
}

// FUNCIÓN PRINCIPAL PARA CALCULAR Y RENDERIZAR TODOS LOS REPORTES
function renderReports() {
    const dashboard = document.getElementById('report-dashboard');
    if (!dashboard) {
        console.error("Error: Elemento 'report-dashboard' no encontrado.");
        return;
    }
    dashboard.innerHTML = '';

    // --- A. Reporte de Más Vendidos ---
    const topSelling = [...productsData]
        .sort((a, b) => b.sales - a.sales) 
        .slice(0, 5); 
    
    const salesReportHTML = generateReportListHTML(
        '🥇 Top 5 Más Vendidos (Unidades)', 
        topSelling, 
        'sales', 
        'sales-bar'
    );
    
    // --- B. Reporte de Más Caducados / Desechados ---
    const topExpired = [...productsData]
        .sort((a, b) => b.expired - a.expired) 
        .slice(0, 5);
    
    const expiredReportHTML = generateReportListHTML(
        '🗑️ Top 5 Más Caducados/Desechados', 
        topExpired, 
        'expired', 
        'expired-bar'
    );
    
    // --- C. Reporte de Stock Crítico (Menos Stock) ---
    // 1. Filtramos por stock bajo (< 50% para este ejemplo)
    const lowStock = [...productsData]
        .filter(p => (p.stock / p.maxStock) < 0.5)
        .sort((a, b) => a.stock - b.stock) // Orden ascendente (de menos stock a más)
        .slice(0, 5);

    const lowStockReportHTML = generateReportListHTML(
        '🚨 Stock Crítico (Menos de 50%)', 
        lowStock, 
        'stock', 
        'low-stock-bar'
    );

    // 4. Agregar todas las tarjetas al Dashboard
    dashboard.innerHTML = salesReportHTML + expiredReportHTML + lowStockReportHTML;
}

// Ejecutar la función al cargar el DOM
document.addEventListener('DOMContentLoaded', renderReports);