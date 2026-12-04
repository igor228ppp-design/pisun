<?php
// PHP 7.4+. Replace with password_hash('your-new-password', PASSWORD_DEFAULT).
const ADMIN_PASSWORD_HASH = '$2y$12$K/pqcP6J7oZrcQpq/ovYaeflnWDy3Gh48Bk6WVrXrv6sl5AiGimf2';
const MENU_FILE = __DIR__ . '/menu.json';
const UPLOAD_DIR = __DIR__ . '/images/uploads/';
ini_set('display_errors', '0');
ini_set('session.use_strict_mode', '1');
session_set_cookie_params(['lifetime'=>0, 'path'=>'/', 'secure'=>!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off', 'httponly'=>true, 'samesite'=>'Strict']);
session_start();
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
function reply($status, $data) { http_response_code($status); echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES); exit; }
function menu_read() {
    $raw = @file_get_contents(MENU_FILE);
    $menu = $raw === false ? null : json_decode($raw, true);
    if (!is_array($menu) || !$menu) reply(500, ['error'=>'Не удалось прочитать menu.json. Обратитесь к владельцу сайта.']);
    return $menu;
}
function money($value) { return is_int($value) && $value >= 1 && $value <= 1000000; }
try {
    $action = $_GET['action'] ?? 'session';
    $authenticated = !empty($_SESSION['admin_until']) && $_SESSION['admin_until'] > time();
    if (empty($_SESSION['csrf'])) $_SESSION['csrf'] = bin2hex(random_bytes(32));
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        if ($action === 'session') reply(200, ['authenticated'=>$authenticated, 'csrf'=>$_SESSION['csrf']]);
        reply(405, ['error'=>'Требуется POST-запрос']);
    }
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') reply(405, ['error'=>'Метод не поддерживается']);
    if (!hash_equals($_SESSION['csrf'], $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '')) reply(403, ['error'=>'Обновите страницу и попробуйте снова.']);
    $body = [];
    if ($action !== 'upload') {
        if ((int)($_SERVER['CONTENT_LENGTH'] ?? 0) > 100000) reply(413, ['error'=>'Слишком большой запрос']);
        $body = json_decode(file_get_contents('php://input'), true);
        if (!is_array($body)) reply(400, ['error'=>'Неверный формат данных']);
    }
    if ($action === 'login') {
        // Shared per-IP limit survives changing the browser session.
        $limitPath = sys_get_temp_dir() . '/mega73_' . hash('sha256', __DIR__ . ($_SERVER['REMOTE_ADDR'] ?? 'unknown')) . '.json';
        $limit = fopen($limitPath, 'c+');
        if (!$limit || !flock($limit, LOCK_EX)) reply(503, ['error'=>'Вход временно недоступен']);
        $attempt = json_decode(stream_get_contents($limit), true);
        if (!is_array($attempt) || ($attempt['until'] ?? 0) < time()) $attempt = ['count'=>0, 'until'=>time()+900];
        if ($attempt['count'] >= 10) { fclose($limit); reply(429, ['error'=>'Слишком много попыток. Подождите 15 минут.']); }
        $ok = is_string($body['password'] ?? null) && strlen($body['password']) <= 512 && password_verify($body['password'], ADMIN_PASSWORD_HASH);
        $attempt['count'] = $ok ? 0 : $attempt['count']+1;
        rewind($limit); ftruncate($limit, 0); fwrite($limit, json_encode($attempt)); fflush($limit); fclose($limit);
        if (!$ok) reply(401, ['error'=>'Неверный пароль. Попробуйте ещё раз.']);
        session_regenerate_id(true);
        $_SESSION['admin_until'] = time()+28800;
        reply(200, ['ok'=>true]);
    }
    if (!$authenticated) reply(401, ['error'=>'Войдите в кабинет заново.']);
    if ($action === 'logout') { $_SESSION = []; session_destroy(); reply(200, ['ok'=>true]); }
    if ($action === 'upload') {
        $file = $_FILES['photo'] ?? null;
        if (!$file || $file['error'] !== UPLOAD_ERR_OK || $file['size'] > 5*1024*1024 || !is_uploaded_file($file['tmp_name'])) reply(400, ['error'=>'Выберите фото до 5 МБ. Проверьте ограничения загрузки хостинга.']);
        $info = @getimagesize($file['tmp_name']);
        $mime = (new finfo(FILEINFO_MIME_TYPE))->file($file['tmp_name']);
        $extensions = ['image/jpeg'=>'jpg','image/png'=>'png','image/webp'=>'webp'];
        if (!$info || !isset($extensions[$mime]) || ($info['mime'] ?? '') !== $mime || $info[0] > 12000 || $info[1] > 12000) reply(400, ['error'=>'Нужно корректное фото JPG, PNG или WebP (до 12000 пикселей).']);
        if (!is_dir(UPLOAD_DIR) && !mkdir(UPLOAD_DIR, 0755, true)) reply(500, ['error'=>'Не удалось создать папку фото. Проверьте права.']);
        $name = bin2hex(random_bytes(16)) . '.' . $extensions[$mime];
        if (!move_uploaded_file($file['tmp_name'], UPLOAD_DIR . $name)) reply(500, ['error'=>'Не удалось сохранить фото. Проверьте свободное место и права папки.']);
        chmod(UPLOAD_DIR . $name, 0644);
        reply(200, ['image'=>'images/uploads/' . $name]);
    }
    if ($action === 'product') {
        // Separate lock file keeps the lock stable while menu.json is atomically replaced.
        $lock = @fopen(__DIR__ . '/.menu.lock', 'c');
        if (!$lock || !flock($lock, LOCK_EX)) reply(500, ['error'=>'Не удалось заблокировать меню для записи. Проверьте права папки.']);
        $menu = menu_read(); $index = null;
        foreach ($menu as $i=>$p) if ($p['id'] === ($body['id'] ?? null)) { $index=$i; break; }
        if ($index === null) reply(400, ['error'=>'Блюдо не найдено']);
        $p = $menu[$index];
        if (!is_string($body['name'] ?? null) || !trim($body['name']) || strlen($body['name']) > 720 || !is_string($body['desc'] ?? null) || strlen($body['desc']) > 12000 || !money($body['price'] ?? null)) reply(400, ['error'=>'Проверьте название, описание и цену от 1 до 1 000 000 ₽.']);
        $options = $body['options'] ?? []; $oldOptions = $p['options'] ?? [];
        if (!is_array($options) || count($options) !== count($oldOptions)) reply(400, ['error'=>'Неверные варианты блюда']);
        foreach ($oldOptions as $i=>$option) {
            if (!money($options[$i]['price'] ?? null)) reply(400, ['error'=>'Проверьте цены вариантов']);
            $oldOptions[$i]['price'] = $options[$i]['price'];
        }
        $image = $body['image'] ?? $p['image'];
        if ($image !== $p['image'] && (!is_string($image) || !preg_match('~^images/uploads/[a-f0-9]{32}\.(jpg|png|webp)$~D', $image) || !is_file(__DIR__ . '/' . $image))) reply(400, ['error'=>'Загрузите фото через кнопку выбора файла.']);
        $p['name'] = trim($body['name']); $p['desc'] = $body['desc']; $p['price'] = $body['price']; $p['image'] = $image;
        if ($oldOptions) $p['options'] = $oldOptions;
        $menu[$index] = $p;
        $json = json_encode($menu, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT);
        $temp = tempnam(__DIR__, '.menu-');
        if ($json === false || !$temp) reply(500, ['error'=>'Не удалось подготовить сохранение']);
        if (file_put_contents($temp, $json) === false || !chmod($temp, 0644) || !rename($temp, MENU_FILE)) { @unlink($temp); reply(500, ['error'=>'Не удалось сохранить menu.json. Проверьте права и свободное место.']); }
        flock($lock, LOCK_UN); fclose($lock);
        reply(200, ['ok'=>true]);
    }
    reply(404, ['error'=>'Действие не найдено']);
} catch (Throwable $e) { error_log((string)$e); reply(500, ['error'=>'Ошибка сервера. Обратитесь к владельцу сайта.']); }
