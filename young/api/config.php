<?php
// api/config.php
session_start();

define('DB_HOST', 'localhost');
define('DB_NAME', 'parlons_db');    // change si besoin
define('DB_USER', 'db_user');       // <- mets ton user
define('DB_PASS', 'db_password');   // <- mets ton mot de passe

define('UPLOAD_DIR', __DIR__ . '/../public/uploads/'); // dossier physique
define('UPLOAD_URL_BASE', '/uploads/');               // URL à partir du dossier public

ini_set('display_errors', 0);
error_reporting(E_ALL);

try {
    $pdo = new PDO(
        "mysql:host=".DB_HOST.";dbname=".DB_NAME.";charset=utf8mb4",
        DB_USER, DB_PASS,
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
    );
} catch (Exception $e) {
    http_response_code(500);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['error' => 'DB connection failed']);
    exit;
}

function json_response($data){
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data);
    exit;
}

function current_user_id(){
    return isset($_SESSION['user_id']) ? (int)$_SESSION['user_id'] : null;
}