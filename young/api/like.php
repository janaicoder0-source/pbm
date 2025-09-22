<?php
require_once __DIR__ . '/config.php';
if($_SERVER['REQUEST_METHOD'] !== 'POST') json_response(['error'=>'Method not allowed']);
$uid = current_user_id(); if(!$uid) json_response(['error'=>'Not authenticated']);
$post_id = (int)($_POST['post_id'] ?? 0);
if(!$post_id) json_response(['error'=>'Missing post_id']);

$stmt = $pdo->prepare("SELECT id FROM likes WHERE post_id = ? AND user_id = ?");
$stmt->execute([$post_id, $uid]);
$exists = $stmt->fetch();
if($exists){
    $pdo->prepare("DELETE FROM likes WHERE id = ?")->execute([$exists['id']]);
    json_response(['ok'=>true,'action'=>'unliked']);
} else {
    $pdo->prepare("INSERT INTO likes (post_id, user_id) VALUES (?, ?)")->execute([$post_id, $uid]);
    json_response(['ok'=>true,'action'=>'liked']);
}