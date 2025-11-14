$(document).ready(function() {
    
    // --- 1. CONFIGURACIÓN DE ELEMENTOS ---
    const $formProducto = $('#form-producto');
    const $btnGuardar = $('#btn-guardar');
    const $tablaProductosBody = $('#tabla-productos tbody');
    
    // Variables de estado
    let operacionActual = ''; // 'agregar' o 'editar'
    let productoSeleccionadoId = null; // ID del producto de la DB seleccionado en la tabla
    let producto_nombre = null;
    let producto_lote = null;

    // RUTA CLAVE: Archivo de backend que maneja la DB
    const urlAPI = 'productos.php'; 


    // ----------------------------------------------------
    // 2. LÓGICA DE SELECCIÓN DE FILA Y VISTAS
    // ----------------------------------------------------

    // Habilita la selección de fila (para editar o eliminar)
    $tablaProductosBody.on('click', 'tr', function() {
        // Quita la selección a todas las filas y añade la clase 'selected' a la clicada
        $tablaProductosBody.find('tr').removeClass('selected');
        $(this).addClass('selected');
        
        // El ID del producto se extrae del atributo data-id (que debe ser llenado por el backend)
       console.log($(this).data())
       productoSeleccionadoId = $(this).data('id'); 
       producto_nombre = $(this).data('nombre'); 
       producto_lote = $(this).data('lote');
    });

    // Muestra el formulario para AGREGAR
    $('#btn-agregar').on('click', function() {
        $('#form-titulo').text('Agregar Producto');
        operacionActual = 'agregar';
        productoSeleccionadoId = null;
        producto_nombre = null;
        producto_lote = null;
        // Limpiar campos
        $('#producto-nombre, #producto-cantidad, #producto-lote, #producto-fecha-entrada, #producto-fecha-vencimiento').val('');
        $formProducto.slideDown(); 
    });

    // Muestra el formulario para EDITAR
    $('#btn-editor').on('click', function() {
        if (productoSeleccionadoId === null || !$tablaProductosBody.find('tr.selected').length) {
             alert("Por favor, selecciona una fila de la tabla para editar.");
             return;
        }

        $('#form-titulo').text('Editar Producto (ID: ' + productoSeleccionadoId + " | Nombre: " + producto_nombre + " | Lote: " + producto_lote + ')');
        operacionActual = 'editar';
        // En un sistema real, aquí harías una llamada GET a la API para cargar los datos del producto
        $formProducto.slideDown(); 
    });

    // Oculta el formulario al cancelar
    $('#btn-cancelar').on('click', function() {
        $formProducto.slideUp();
    });


    // ----------------------------------------------------
    // 3. CRUD: CREATE & UPDATE (AGREGAR & EDITAR)
    // ----------------------------------------------------

    $btnGuardar.on('click', function(e) {
        e.preventDefault(); 

        const datosProducto = {
            id_producto: productoSeleccionadoId, // Solo se usa si 'editar'
            nombre: $('#producto-nombre').val(),
            cantidad: $('#producto-cantidad').val(),
            lote: $('#producto-lote').val(),
            fecha_entrada: $('#producto-fecha-entrada').val(),
            fecha_vencimiento: $('#producto-fecha-vencimiento').val(),
        };

        const accion = operacionActual;

        // Petición AJAX al servidor (INSERT o UPDATE)
        $.ajax({
            url: urlAPI,
            type: 'POST',
            data: {
                action: accion,
                data: JSON.stringify(datosProducto) // Se envían los datos
            },
            dataType: 'json',
            success: function(response) {
                if (response.success) {
                    alert('¡Éxito! Producto ' + accion + 'do correctamente.');
                    $formProducto.slideUp();
                    cargarProductos(); // CLAVE: Recargar la tabla
                } else {
                    alert('Error al guardar: ' + (response.message || 'Error desconocido.'));
                }
            },
             error: function(jqXHR, textStatus, errorThrown) {
    
            console.error('Error al cargar productos:', {
                status: jqXHR.status,
                textStatus: textStatus,
                errorThrown: errorThrown,
                responseText: jqXHR.responseText 
            });
           alert('Ocurrió un error de conexión con el servidor: Verifique la consola para más detalles ');
        }
        });
    });


    // ----------------------------------------------------
    // 4. CRUD: DELETE (ELIMINAR)
    // ----------------------------------------------------

    $('#btn-eliminar').on('click', function() {
        if (productoSeleccionadoId === null || !$tablaProductosBody.find('tr.selected').length) {
            alert("Por favor, selecciona una fila de la tabla para eliminar.");
            return;
        }

        if (confirm('¿Está seguro de que desea eliminar el producto seleccionado?')) {
            $.ajax({
                url: urlAPI, 
                type: 'POST',
                data: {
                    action: 'eliminar',
                    id_producto: productoSeleccionadoId
                },
                dataType: 'json',
                success: function(response) {
                    if (response.success) {
                        alert('Producto eliminado correctamente.');
                        productoSeleccionadoId = null; 
                        cargarProductos(); // Recarga la tabla
                    } else {
                        alert('Error al eliminar: ' + (response.message || 'Error desconocido.'));
                    }
                },
                error: function() {
                    alert('Error de conexión al intentar eliminar.');
                }
            });
        }
    });

    // ----------------------------------------------------
    // 5. CRUD: READ (CARGAR DATOS EN LA TABLA)
    // ----------------------------------------------------

    // Función que lee los productos de la base de datos y rellena la tabla
    function cargarProductos() {
        console.log('Iniciando carga de productos desde:', urlAPI);
        $.ajax({
            url: urlAPI,
            type: 'GET', // Usamos GET para leer datos
            data: { action: 'leer' }, 
            dataType: 'json',
            success: function(productos) {
                console.log('Datos recibidos (Respuesta JSON):', productos);

                $tablaProductosBody.empty();
                
                if (Array.isArray(productos) && productos.length > 0) {
                    productos.forEach(producto => {
                        // Importante: El ID de la base de datos se guarda en data-id
                        const row = `
                            <tr data-id="${producto.id_producto || ''}" data-nombre="${producto.nombre || ''}" 
                               data-lote="${producto.lote || ''}">
                                <td>${producto.nombre}</td>
                                <td>${producto.cantidad}</td>
                                <td>${producto.lote}</td>
                                <td>${producto.fecha_entrada}</td>
                                <td>${producto.fecha_vencimiento}</td>
                            </tr>
                        `;
                        $tablaProductosBody.append(row);
                        console.log(`Carga exitosa. Se agregaron ${productos.length} productos.`);
                    });
                } else {
                      console.warn('Carga exitosa, pero la respuesta no contiene un array de productos válido o está vacío.');
                      $tablaProductosBody.html('<tr><td colspan="5" class="text-center text-gray-500">No hay productos disponibles.</td></tr>');
                }
            },
            error: function(jqXHR, textStatus, errorThrown) {
    
            console.error('Error al cargar productos:', {
                status: jqXHR.status,
                textStatus: textStatus,
                errorThrown: errorThrown,
                responseText: jqXHR.responseText 
            });
            $tablaProductosBody.html('<tr><td colspan="5" class="text-center text-red-500">Error al cargar: Verifique la consola para más detalles.</td></tr>');
        }
        });
    }

    // Llama a la función al iniciar la página para llenar la tabla
    cargarProductos(); 
});
