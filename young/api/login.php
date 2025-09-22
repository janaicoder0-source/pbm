<?php
require_once __DIR__ . '/config.php';
if($_SERVER['REQUEST_METHOD'] !== 'POST') json_response(['error'=>'Method not allowed']);

$email = strtolower(trim($_POST['email'] ?? ''));
$password = $_POST['password'] ?? '';

if(!$email || !$password) json_response(['error'=>'Remplis tous les champs']);

$stmt = $pdo->prepare("SELECT id, name, password_hash, photo FROM users WHERE email = ?");
$stmt->execute([$email]);
$user = $stmt->fetch(PDO::FETCH_ASSOC);
if(!$user || !password_verify($password, $user['password_hash'])) json_response(['error'=>'Email ou mot de passe incorrect']);

$_SESSION['user_id'] = (int)$user['id'];
json_response(['ok'=>true, 'user'=>['id'=>$user['id'],'name'=>$user['name'],'email'=>$email,'photo'=>$user['photo']]]);