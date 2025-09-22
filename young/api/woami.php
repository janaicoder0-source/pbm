<?php
require_once __DIR__ . '/config.php';
$uid = current_user_id();
if(!$uid) json_response(['ok'=>false]);
$stmt = $pdo->prepare("SELECT id,name,email,photo FROM users WHERE id = ?");
$stmt->execute([$uid]);
$user = $stmt->fetch(PDO::FETCH_ASSOC);
json_response(['ok'=>true,'user'=>$user]);