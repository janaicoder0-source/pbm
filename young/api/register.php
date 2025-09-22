<?php
require_once __DIR__ . '/config.php';
if($_SERVER['REQUEST_METHOD'] !== 'POST') json_response(['error'=>'Method not allowed']);

$name = trim($_POST['name'] ?? '');
$email = strtolower(trim($_POST['email'] ?? ''));
$password = $_POST['password'] ?? '';

if(!$name || !$email || !$password) json_response(['error'=>'Remplis tous les champs']);

$stmt = $pdo->prepare("SELECT id FROM users WHERE email = ?");
$stmt->execute([$email]);
if($stmt->fetch()) json_response(['error'=>'Email déjà utilisé']);

$hash = password_hash($password, PASSWORD_DEFAULT);
$photoPath = null;

if(isset($_FILES['photo']) && $_FILES['photo']['error'] === UPLOAD_ERR_OK){
    $f = $_FILES['photo'];
    $allowed = ['image/jpeg','image/png','image/webp'];
    if(!in_array($f['type'], $allowed)) json_response(['error'=>'Type d\'image non autorisé']);
    if($f['size'] > 3 * 1024 * 1024) json_response(['error'=>'Photo trop grosse (max 3MB)']);
    $ext = pathinfo($f['name'], PATHINFO_EXTENSION);
    $nameFile = 'u_'.time().'_'.bin2hex(random_bytes(6)).'.'.$ext;
    $dest = UPLOAD_DIR . $nameFile;
    if(!move_uploaded_file($f['tmp_name'], $dest)) json_response(['error'=>'Upload failed']);
    $photoPath = UPLOAD_URL_BASE . $nameFile;
}

$stmt = $pdo->prepare("INSERT INTO users (name, email, password_hash, photo) VALUES (?, ?, ?, ?)");
$stmt->execute([$name, $email, $hash, $photoPath]);

$userId = $pdo->lastInsertId();
$_SESSION['user_id'] = (int)$userId;

json_response(['ok'=>true, 'user'=>['id'=>$userId,'name'=>$name,'email'=>$email,'photo'=>$photoPath]]);