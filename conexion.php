<?php

$servidor = "127.0.0.1"; 
$usuario = "root";
$clave_acceso_bd = ""; 
$base_datos = "novamarket";
$puerto = 3306; 


$conexion = new mysqli($servidor, $usuario, $clave_acceso_bd, $base_datos, $puerto);


// Evaluación de la conexión
if ($conexion->connect_error) {
    
    
    die(" Conexión fallida al servidor de base de datos. Error: " . $conexion->connect_error);
}


$conexion->set_charset("utf8");

?>