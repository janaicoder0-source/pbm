<?php
require_once __DIR__ . '/config.php';
if($_SERVER['REQUEST_METHOD'] !== 'GET') { /* allow GET */ }

header('Content-Type: application/json; charset=utf-8');

$sql = "SELECT p.id, p.text, p.media_path, p.media_type, p.created_at, u.id AS user_id, u.name AS user_name, u.photo AS user_photo
        FROM posts p
        JOIN users u ON p.user_id = u.id
        ORDER BY p.created_at DESC";
$stmt = $pdo->query($sql);
$rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

$posts = [];
foreach($rows as $r){
    $s = $pdo->prepare("SELECT COUNT(*) FROM likes WHERE post_id = ?");
    $s->execute([$r['id']]); $likesCount = (int)$s->fetchColumn();

    $s2 = $pdo->prepare("SELECT u.name, u.photo FROM likes l JOIN users u ON l.user_id = u.id WHERE l.post_id = ? LIMIT 10");
    $s2->execute([$r['id']]); $likedBy = $s2->fetchAll(PDO::FETCH_ASSOC);

    $s3 = $pdo->prepare("SELECT c.id, c.text, c.created_at, u.name, u.photo FROM comments c JOIN users u ON c.user_id = u.id WHERE c.post_id = ? ORDER BY c.created_at ASC");
    $s3->execute([$r['id']]); $comments = $s3->fetchAll(PDO::FETCH_ASSOC);

    $posts[] = [
      'id' => (int)$r['id'],
      'text' => $r['text'],
      'media_path' => $r['media_path'],
      'media_type' => $r['media_type'],
      'created_at' => $r['created_at'],
      'author' => ['id'=>(int)$r['user_id'],'name'=>$r['user_name'],'photo'=>$r['user_photo']],
      'likes_count' => $likesCount,
      'liked_by' => $likedBy,
      'comments' => $comments
    ];
}

echo json_encode(['ok'=>true,'posts'=>$posts]);