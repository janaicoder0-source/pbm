/* ---------- LOGOUT EN CLIQUANT SUR LA PHOTO ---------- */
if(navProfilePic){
<?php
// auth.php
session_start();

// --- CONFIGURATION BASE DE DONNÉES ---
$host = 'localhost';
$db = 'social_app';
$user = 'root';
$pass = '';
$charset = 'utf8mb4';

$dsn = "mysql:host=$host;dbname=$db;charset=$charset";
$options = [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES => false,
];

try {
    $pdo = new PDO($dsn, $user, $pass, $options);
} catch (\PDOException $e) {
    exit('Erreur de connexion à la base : ' . $e->getMessage());
}

// --- UTILITAIRES ---
function response($success, $msg, $data = [])
{
    header('Content-Type: application/json');
    echo json_encode(array_merge(['success' => $success, 'message' => $msg], $data));
    exit;
}

// --- INSCRIPTION ---
if (isset($_POST['action']) && $_POST['action'] === 'signup') {
    $name = trim($_POST['name'] ?? '');
    $email = trim(strtolower($_POST['email'] ?? ''));
    $password = $_POST['password'] ?? '';
    $photo = $_POST['photo'] ?? null; // base64

    if (!$name || !$email || !$password)
        response(false, 'Tous les champs sont requis');

    // Vérifier si l'email existe déjà
    $stmt = $pdo->prepare("SELECT id FROM users WHERE email = ?");
    $stmt->execute([$email]);
    if ($stmt->fetch())
        response(false, 'Email déjà utilisé');

    // Hasher le mot de passe
    $hash = password_hash($password, PASSWORD_DEFAULT);

    // Insérer dans la table users
    $stmt = $pdo->prepare("INSERT INTO users (name,email,password,photo) VALUES (?,?,?,?)");
    $stmt->execute([$name, $email, $hash, $photo]);

    // Récupérer l'ID
    $id = $pdo->lastInsertId();

    // Enregistrer en session
    $_SESSION['user'] = ['id' => $id, 'name' => $name, 'email' => $email, 'photo' => $photo];

    response(true, 'Inscription réussie', ['user' => $_SESSION['user']]);
}

// --- CONNEXION ---
if (isset($_POST['action']) && $_POST['action'] === 'login') {
    $email = trim(strtolower($_POST['email'] ?? ''));
    $password = $_POST['password'] ?? '';

    if (!$email || !$password)
        response(false, 'Tous les champs sont requis');

    // Vérifier l'utilisateur
    $stmt = $pdo->prepare("SELECT * FROM users WHERE email = ?");
    $stmt->execute([$email]);
    $user = $stmt->fetch();

    if (!$user || !password_verify($password, $user['password'])) {
        response(false, 'Email ou mot de passe incorrect');
    }

    // Enregistrer en session
    $_SESSION['user'] = ['id' => $user['id'], 'name' => $user['name'], 'email' => $user['email'], 'photo' => $user['photo']];

    response(true, 'Connexion réussie', ['user' => $_SESSION['user']]);
}

// --- DÉCONNEXION ---
if (isset($_POST['action']) && $_POST['action'] === 'logout') {
    session_destroy();
    response(true, 'Déconnecté');
}
?>}