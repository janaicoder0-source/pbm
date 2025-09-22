<?php
require_once __DIR__ . '/config.php';
if($_SERVER['REQUEST_METHOD'] !== 'POST') json_response(['error'=>'Method not allowed']);
$uid = current_user_id(); if(!$uid) json_response(['error'=>'Not authenticated']);
$post_id = (int)($_POST['post_id'] ?? 0);
$text = trim($_POST['text'] ?? '');
if(!$post_id || $text === '') json_response(['error'=>'Missing data']);

$stmt = $pdo->prepare("INSERT INTO comments (post_id, user_id, text) VALUES (?, ?, ?)");
$stmt->execute([$post_id, $uid, $text]);
json_response(['ok'=>true,'comment_id'=>$pdo->lastInsertId()]);