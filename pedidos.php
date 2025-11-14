<?php
// Incluye el archivo de conexión
require_once 'conexion.php';

// Asegúrate de que la solicitud sea POST
if ($_SERVER["REQUEST_METHOD"] == "POST") {
    
    // 1. Obtener datos del formulario
    $nombre_proveedor = $_POST['nombre_proveedor'] ?? 'Desconocido';
    $cantidades = $_POST['cantidad'] ?? []; // Array de productos y cantidades

    $total_general = 0;
    $productos_pedido = [];
    
    // 2. Iterar y calcular el total (Usamos un array de precios fijos como ejemplo)
    // En un sistema real, los precios DEBERÍAN consultarse desde la DB por seguridad.
    $precios_fijos = [
        'Vermicelli' => 1.20, 'Linguini' => 1.30, 'Dados' => 1.50, 'Plumas' => 1.85, 
        'Rigatoni' => 1.10, 'Macarrones' => 1.45, 'Arroz' => 1.15, 'Arroz Integral' => 1.40,
        'Arroz Dorado' => 1.55, 'Caraotas' => 1.15, 'Caraotas Rojas' => 1.20, 
        'Caraotas Blancas' => 1.20, 'Lentejas' => 1.25, 'Arvejas' => 1.10, 
        'Harina Pan' => 1.00, 'Harina de Trigo' => 1.05, 'Harina de Centeno' => 1.50, 
        'Avena' => 0.90, 'Ajonjolí' => 0.95, 'Chía' => 1.00, 'Azúcar' => 1.25, 
        'Sardinas' => 0.70, 'Atún' => 1.45, 'Champiñones' => 2.05, 'Maíz' => 1.80, 
        'Guisantes' => 1.75, 'Pasta de tomate' => 1.90
    ];

    foreach ($cantidades as $nombre_producto => $cantidad) {
        // Sanitizar y validar
        $cantidad = (int) $cantidad;
        $precio = $precios_fijos[$nombre_producto] ?? 0.00;

        if ($cantidad > 0 && $precio > 0) {
            $subtotal = $cantidad * $precio;
            $total_general += $subtotal;

            $productos_pedido[] = [
                'nombre' => $nombre_producto,
                'cantidad' => $cantidad,
                'precio_unitario' => $precio,
                'subtotal' => $subtotal
            ];
        }
    }

    if (empty($productos_pedido)) {
        die("Error: No se seleccionó ningún producto o la cantidad es cero.");
    }
    
    // 3. Insertar el encabezado del Pedido
    // Usamos prepared statements para mayor seguridad
    $fecha_pedido = date("Y-m-d H:i:s");
    $estado = "Pendiente";
    
    $query_pedido = "INSERT INTO pedidos (productos, precio_unitario, cantidad, total, lote) VALUES (?, ?, ?, ?, ?)";
    $stmt_pedido = $conexion->prepare($query_pedido);
    $stmt_pedido->bind_param("sids", $productos, $precio_unitario, $cantidad, $total, $lote);
    
    if ($stmt_pedido->execute()) {
        $id_pedido = $stmt_pedido->insert_id; // Obtener el ID del pedido recién insertado
        $stmt_pedido->close();

        // 4. Insertar el Detalle del Pedido
        $query_detalle = "INSERT INTO detalle_pedido (id_pedido, producto, cantidad, precio_unitario, subtotal) VALUES (?, ?, ?, ?, ?)";
        $stmt_detalle = $conexion->prepare($query_detalle);

        // Bind inicial de parámetros, los re-ejecutamos en el bucle
        $stmt_detalle->bind_param("isidd", $id_pedido, $producto, $cantidad_item, $precio_item, $subtotal_item);

        $errores_detalle = 0;
        foreach ($productos_pedido as $item) {
            $producto = $item['nombre'];
            $cantidad_item = $item['cantidad'];
            $precio_item = $item['precio_unitario'];
            $subtotal_item = $item['subtotal'];
            
            if (!$stmt_detalle->execute()) {
                $errores_detalle++;
            }
        }
        $stmt_detalle->close();

        // 5. Mostrar resultado
        if ($errores_detalle > 0) {
            echo "Pedido guardado (ID: $id_pedido), pero hubo $errores_detalle errores al guardar detalles.";
        } else {
            echo "¡Pedido guardado exitosamente! ID de Pedido: **$id_pedido**";
            // Redirigir al usuario o mostrar un comprobante detallado
            // header("Location: comprobante_pedido.php?id=$id_pedido");
            // exit();
        }

    } else {
        echo "Error al guardar el pedido principal: " . $stmt_pedido->error;
    }
    
    $conexion->close();

} else {
    // Si alguien intenta acceder directamente a este archivo
    header("Location: Pedidos.html");
    exit();
}
?>