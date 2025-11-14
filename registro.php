<?php

ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);


$error = '';
$registro_exitoso = false;

// 1. **PROCESAR EL FORMULARIO SOLO SI HA SIDO ENVIADO POR POST**
if ($_SERVER["REQUEST_METHOD"] == "POST") {
    
 
    require_once 'conexion.php'; 

  
    if ($conexion->connect_error) { 
        $error = "Fallo la conexión a la base de datos (revisar conexion.php): " . $conexion->connect_error;
    } else {
        
       
        $correo = $_POST['nombre'] ?? '';
        $correo = $_POST['correo'] ?? '';
        $cedula = $_POST['cedula'] ?? '';
        $contrasena = $_POST['contrasena'] ?? '';
        $confirmar_contrasena = $_POST['confirmar_contrasena'] ?? '';
        
        //  **VALIDACIONES**
        if  (empty($nombre) || (empty($correo) || empty($cedula) || empty($contrasena) || empty($confirmar_contrasena)) {
            $error = "Todos los campos son obligatorios.";
        } else if ($contrasena !== $confirmar_contrasena) {
            $error = "Las contraseñas no coinciden.";
        } else if (!filter_var($correo, FILTER_VALIDATE_EMAIL)) {
            $error = "El formato del correo electrónico es inválido.";
        } else {
         
            $stmt_check = $conexion->prepare("SELECT cedula FROM registro WHERE cedula = ?");
            
           
            $stmt_check->bind_param("i", $cedula); 
            $stmt_check->execute();
            $result_check = $stmt_check->get_result();
            
            if ($result_check->num_rows > 0) {
                $error = "La Cédula ya se encuentra registrada.";
            } else {
                
         
                $contrasena_hash = password_hash($contrasena, PASSWORD_DEFAULT);

               
                $stmt_insert = $conexion->prepare("INSERT INTO registro (cedula, contrasena, correo_electronico) VALUES (?, ?, ?)");
       
                $stmt_insert->bind_param("iss", $cedula, $contrasena_hash, $correo);

                if ($stmt_insert->execute()) {
                    $registro_exitoso = true;
                } else {
                    $error = "Error al intentar registrar el usuario: " . $stmt_insert->error;
                }

                $stmt_insert->close();
            }
            $stmt_check->close();
        }

        $conexion->close();
    }
}
?>
