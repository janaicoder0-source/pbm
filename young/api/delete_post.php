<?php
require_once __DIR__ . '/config.php';
if($_SERVER['REQUEST_METHOD'] !== 'POST') json_response(['error'=>'Method not allowed']);
$uid = current_user_id(); if(!$uid) json_response(['error'=>'Not authenticated']);
$post_id = (int)($_POST['post_id'] ?? 0);
if(!$post_id) json_response(['error'=>'Missing post_id']);

$stmt = $pdo->prepare("SELECT user_id, media_path FROM posts WHERE id = ?");
$stmt->execute([$post_id]);
$post = $stmt->fetch(PDO::FETCH_ASSOC);
if(!$post) json_response(['error'=>'Post not found']);
if((int)$post['user_id'] !== $uid) json_response(['error'=>'Unauthorized']);

if($post['media_path']){
    $file = __DIR__ . '/../public' . $post['media_path'];
    if(file_exists($file)) @unlink($file);
}

$pdo->prepare("DELETE FROM posts WHERE id = ?")->execute([$post_id]);
json_response(['ok'=>true]);