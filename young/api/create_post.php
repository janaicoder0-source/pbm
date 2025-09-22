<?php
require_once __DIR__ . '/config.php';
if($_SERVER['REQUEST_METHOD'] !== 'POST') json_response(['error'=>'Method not allowed']);

$uid = current_user_id();
if(!$uid) json_response(['error'=>'Not authenticated']);

$text = trim($_POST['text'] ?? '') ?: null;
$mediaPath = null;
$mediaType = null;

if(isset($_FILES['media']) && $_FILES['media']['error'] === UPLOAD_ERR_OK){
    $f = $_FILES['media'];
    $allowedImages = ['image/jpeg','image/png','image/webp'];
    $allowedVideos = ['video/mp4','video/webm','video/quicktime'];
    $maxMB = 32; // limite serveur : adapte selon php.ini
    if($f['size'] > $maxMB * 1024 * 1024) json_response(['error'=>'Fichier trop grand']);
    $mime = $f['type'];
    if(in_array($mime, $allowedImages)){ $mediaType = 'image'; }
    elseif(in_array($mime, $allowedVideos)){ $mediaType = 'video'; }
    else json_response(['error'=>'Type de média non autorisé']);

    $ext = pathinfo($f['name'], PATHINFO_EXTENSION);
    $basename = 'p_'.time().'_'.bin2hex(random_bytes(6)).'.'.$ext;
    $dest = UPLOAD_DIR . $basename;
    if(!move_uploaded_file($f['tmp_name'], $dest)) json_response(['error'=>'Upload failed']);
    $mediaPath = UPLOAD_URL_BASE . $basename;
}

$stmt = $pdo->prepare("INSERT INTO posts (user_id, text, media_path, media_type) VALUES (?, ?, ?, ?)");
$stmt->execute([$uid, $text, $mediaPath, $mediaType]);
$postId = $pdo->lastInsertId();

json_response(['ok'=>true,'post_id'=>$postId]);