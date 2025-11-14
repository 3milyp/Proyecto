<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *'); 

ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);


require_once 'conexion.php'; 


session_start();


$error = '';


// Verificar si hubo un error en la conexión (definido en conexion.php)
    if ($conexion->connect_error) { 
        $error = "Fallo la conexión a la base de datos (revisar conexion.php): " . $conexion->connect_error;
    } else {
// Obtener la acción solicitada por JavaScript
$action = $_REQUEST['action'] ?? '';

// ----------------------------------------------------
// 3. MANEJO DE PETICIONES GET (READ - Leer productos)
// ----------------------------------------------------
if ($_SERVER['REQUEST_METHOD'] === 'GET' && $action === 'leer') {
    
    // El nombre de las columnas (id, nombre, etc.) debe coincidir con tu tabla.
    $query = "SELECT id_producto, nombre, clasificacion, medida, fecha_entrada, fecha_vencimiento, lote, cantidad FROM productos ORDER BY nombre ASC";
    
    $result = mysqli_query($conexion, $query);

    if ($result) {
        // Obtener todos los resultados como un array asociativo
        $productos = mysqli_fetch_all($result, MYSQLI_ASSOC);
        
        // Devolver la lista de productos al JavaScript
        echo json_encode($productos);
        exit;
    } else {
        $response["message"] = "Error al leer productos: " . mysqli_error($conexion);
    }
}


// ----------------------------------------------------
// 4. MANEJO DE PETICIONES POST (CREATE, UPDATE, DELETE)
// ----------------------------------------------------
elseif ($_SERVER['REQUEST_METHOD'] === 'POST') {
    
    // Los datos del formulario vienen en el campo 'data' (codificados en JSON)
    $data = json_decode($_POST['data'] ?? '{}', true); 
    $id = $_POST['id_producto'] ?? null; // ID para eliminar

    switch ($action) {
        
        case 'agregar':
            // Lógica INSERT (Usando prepared statements para mayor seguridad)
            $sql = "INSERT INTO productos (nombre, cantidad, lote, fecha_entrada, fecha_vencimiento) 
                    VALUES (?, ?, ?, ?, ?)";
            
            $stmt = mysqli_prepare($conexion, $sql);
            
            // 's' = string, 'i' = integer, se deben poner los tipos de datos en orden
            mysqli_stmt_bind_param($stmt, 'sisss', 
                $data['nombre'], 
                $data['cantidad'], 
                $data['lote'], 
                $data['fecha_entrada'], 
                $data['fecha_vencimiento']
            );
            
            if (mysqli_stmt_execute($stmt)) {
                $response = ["success" => true, "message" => "Producto agregado correctamente."];
            } else {
                $response["message"] = "Error al agregar producto: " . mysqli_error($conexion);
            }
            mysqli_stmt_close($stmt);
            break;
            
        case 'editar':
            // Lógica UPDATE
            $sql = "UPDATE productos SET 
                    nombre = ?, 
                    cantidad = ?, 
                    lote = ?, 
                    fecha_entrada = ?, 
                    fecha_vencimiento = ? 
                    WHERE id_producto = ?";
            
            $stmt = mysqli_prepare($conexion, $sql);
            
            // 's' = string, 'i' = integer. El último 'i' es para el ID
            mysqli_stmt_bind_param($stmt, 'sisssi', 
                $data['nombre'], 
                $data['cantidad'], 
                $data['lote'], 
                $data['fecha_entrada'], 
                $data['fecha_vencimiento'],
                $data['id_producto']
            );
            
            if (mysqli_stmt_execute($stmt)) {
                $response = ["success" => true, "message" => "Producto modificado correctamente."];
            } else {
                $response["message"] = "Error al modificar producto: " . mysqli_error($conexion);
            }
            mysqli_stmt_close($stmt);
            break;
            
        case 'eliminar':
            // Lógica DELETE
            $sql = "DELETE FROM productos WHERE id_producto = ?";
            
            $stmt = mysqli_prepare($conexion, $sql);
            
            // 'i' es para el ID que es un entero
            mysqli_stmt_bind_param($stmt, 'i', $id);
            
            if (mysqli_stmt_execute($stmt)) {
                $response = ["success" => true, "message" => "Producto eliminado correctamente."];
            } else {
                $response["message"] = "Error al eliminar producto: " . mysqli_error($conexion);
            }
            mysqli_stmt_close($stmt);
            break;
            
        default:
            $response["message"] = "Acción POST no reconocida.";
    }
} else {
    $response["message"] = "Método de solicitud no permitido.";
}

// 5. DEVOLVER RESPUESTA
echo json_encode($response);
}
?>