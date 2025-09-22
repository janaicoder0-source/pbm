<?php
require_once __DIR__ . '/config.php';
if($_SERVER['REQUEST_METHOD'] !== 'POST') json_response(['error'=>'Method not allowed']);
$uid = current_user_id(); if(!$uid) json_response(['error'=>'Not authenticated']);

if(!isset($_FILES['photo']) || $_FILES['photo']['error'] !== UPLOAD_ERR_OK) json_response(['error'=>'No file']);
$f = $_FILES['photo'];
$allowed = ['image/jpeg','image/png','image/webp'];
if(!in_array($f['type'], $allowed)) json_response(['error'=>'Type non autorisé']);
if($f['size'] > 6*1024*1024) json_response(['error'=>'Photo trop grande']);

$ext = pathinfo($f['name'], PATHINFO_EXTENSION);
$basename = 'u_'.time().'_'.bin2hex(random_bytes(6)).'.'.$ext;
$dest = UPLOAD_DIR . $basename;
if(!move_uploaded_file($f['tmp_name'], $dest)) json_response(['error'=>'Upload failed']);

$path = UPLOAD_URL_BASE . $basename;
$pdo->prepare("UPDATE users SET photo = ? WHERE id = ?")->execute([$path, $uid]);
json_response(['ok'=>true,'photo'=>$path]);