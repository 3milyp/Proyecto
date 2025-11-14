<?php
// inventario.php


ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

include_once 'conexion.php'; 

$inventoryData = [];
$error_db = null;

// **2. CONSULTA Y EXTRACCIÓN DE DATOS**

$sql = "SELECT nombre, fecha_entrada, fecha_vencimiento FROM productos";

$result = $conexion->query($sql);

if ($result === false) {
 
    $error_db = "Error al ejecutar la consulta: " . $conexion->error;
} else if ($result->num_rows > 0) {
    
    while($row = $result->fetch_assoc()) {
        $inventoryData[] = [
            'name' => $row['nombre'],
            'current' => (int)$row['fecha_entrada'],
            'max' => (int)$row['fecha_vencimiento']
        ];
    }
    $result->free();
}

// 3. CERRAR CONEXIÓN
$conexion->close();
?>