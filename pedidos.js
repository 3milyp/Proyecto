document.addEventListener('DOMContentLoaded', function() {
    const pedidoForm = document.getElementById('pedidoForm');
    const cantidadInputs = document.querySelectorAll('.cantidad');
    const totalGeneralSpan = document.getElementById('totalGeneral');
    const generarComprobanteBtn = document.getElementById('generarComprobanteBtn');

    // Función para calcular y actualizar el total
    function actualizarTotal() {
        let totalGeneral = 0;

        // Iterar sobre todas las filas de productos
        document.querySelectorAll('tbody tr').forEach(row => {
            const cantidadInput = row.querySelector('.cantidad');
            const precioUnitarioText = row.querySelector('.precio-unitario').textContent;
            const subtotalCell = row.querySelector('.subtotal');

            const cantidad = parseFloat(cantidadInput.value) || 0;
            const precio = parseFloat(precioUnitarioText.replace(',', '.')) || 0;
            
            const subtotal = cantidad * precio;
            
            // Mostrar subtotal con dos decimales
            subtotalCell.textContent = subtotal.toFixed(2);
            totalGeneral += subtotal;
        });

        // Mostrar total general con dos decimales
        totalGeneralSpan.textContent = `$${totalGeneral.toFixed(2)}`;
        return totalGeneral;
    }

    // Escuchar cambios en cualquier campo de cantidad
    cantidadInputs.forEach(input => {
        input.addEventListener('input', actualizarTotal);
    });

    // Asegurar que el total se calcula al cargar la página
    actualizarTotal(); 
    
    // Función para generar el comprobante al enviar el formulario
    if (pedidoForm) {
        pedidoForm.addEventListener('submit', function(event) {
            // 🛑 PREVENIR LA RECARGA DE LA PÁGINA
            event.preventDefault(); 
            
            const totalFinal = actualizarTotal();
            const proveedor = document.getElementById('proveedorInput').value;
            const detallePedidoDiv = document.getElementById('detallePedido');
            const comprobanteDiv = document.getElementById('comprobante');
            
            if (!proveedor) {
                alert("Por favor, introduce el nombre del proveedor.");
                return;
            }

            if (totalFinal === 0) {
                 alert("No has seleccionado ninguna cantidad para los productos.");
                 return;
            }

            // 1. Ocultar el formulario y mostrar el comprobante
            pedidoForm.style.display = 'none';
            comprobanteDiv.style.display = 'block';

            // 2. Llenar los datos del comprobante
            document.getElementById('reciboProveedor').textContent = proveedor;
            document.getElementById('reciboTotal').textContent = `$${totalFinal.toFixed(2)}`;
            
            let detalleHTML = '<table><thead><tr><th>Producto</th><th>Cant.</th><th>Subtotal</th></tr></thead><tbody>';
            
            // Recoger los productos con cantidad > 0
            document.querySelectorAll('tbody tr').forEach(row => {
                const cantidadInput = row.querySelector('.cantidad');
                const cantidad = parseFloat(cantidadInput.value) || 0;

                if (cantidad > 0) {
                    const nombreProducto = row.querySelector('td:first-child').textContent;
                    const subtotalText = row.querySelector('.subtotal').textContent;

                    detalleHTML += `
                        <tr>
                            <td>${nombreProducto}</td>
                            <td>${cantidad}</td>
                            <td>$${subtotalText}</td>
                        </tr>
                    `;
                }
            });
            
            detalleHTML += '</tbody></table>';
            detallePedidoDiv.innerHTML = detalleHTML;
        });
    }
});