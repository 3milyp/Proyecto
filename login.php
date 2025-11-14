<?php

ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);


require_once 'conexion.php'; 


session_start();


$error = '';


if ($_SERVER["REQUEST_METHOD"] == "POST") {
    
    // Usamos la variable $conexion definida en 'conexion.php'
    if ($conexion->connect_error) { 
        $error = "Fallo la conexión a la base de datos (revisar conexion.php): " . $conexion->connect_error;
    } else {
        
        $cedula = $_POST['cedula'] ?? '';
        $contrasena = $_POST['contrasena'] ?? '';
        
        if (empty($cedula) || empty($contrasena)) {
            $error = "La Cédula y la Contraseña no pueden estar vacías.";
        } else {
            

            $stmt = $conexion->prepare("SELECT id_usuario, contrasena FROM registro WHERE cedula = ?");
            
            $stmt->bind_param("i", $cedula); 
            $stmt->execute();
            $result = $stmt->get_result();
            
            if ($result->num_rows === 1) {
                $user = $result->fetch_assoc();
                
                if (password_verify($contrasena, $user['contrasena'])) { 
                    
                    $_SESSION['loggedin'] = true;
                    $_SESSION['id_usuario'] = $user['id_usuario'];

                    // **REDIRECCIÓN A LA PÁGINA DE PEDIDOS**
                    header("location: Pedidos.html"); 
                    exit; 

                } else {
                    $error = "Cédula o Contraseña incorrecta.";
                     header("location: Inicio_sesion.html?error=" . urlencode($error)); 
                }
            } else {
        
                  $error = "Cédula o Contraseña incorrecta.";
        
                  header("location: Inicio_sesion.html?error=" . urlencode($error)); 
               exit;

            $stmt->close();
        }
        }
        $conexion->close();
    }
}
?>
