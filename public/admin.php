<?php
const SHOP_ENTRY=true;require __DIR__.'/shop-lib.php';
// PHP 7.4+. Change the initial password in the integration settings before taking real orders.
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
    $credential=shop_password_hash();
    $authenticated = !empty($_SESSION['admin_until']) && $_SESSION['admin_until'] > time() && hash_equals(hash('sha256',$credential),$_SESSION['credential']??'');
    if (empty($_SESSION['csrf'])) $_SESSION['csrf'] = bin2hex(random_bytes(32));
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        if ($action === 'session') reply(200, ['authenticated'=>$authenticated, 'csrf'=>$_SESSION['csrf']]);
        if ($authenticated && $action === 'backups') reply(200,shop_backups());
        if ($authenticated && $action === 'control') reply(200,shop_admin_state());
        if ($authenticated && $action === 'settings') { $settings=shop_settings();$settings+=['ORDER_EMAILS'=>SHOP_ORDER_EMAIL_DEFAULT,'MAIL_FROM'=>SHOP_ORDER_EMAIL_DEFAULT];$settings['SMTP_PASSWORD_SET']=!empty($settings['SMTP_PASSWORD']);$settings['TG_BOT_TOKEN_SET']=!empty($settings['TG_BOT_TOKEN']);foreach(array_keys($settings) as $k)if(strpos($k,'ALFA_')===0||in_array($k,['SMTP_PASSWORD','TG_BOT_TOKEN','ADMIN_PASSWORD_HASH'],true))unset($settings[$k]);reply(200,$settings); }
        if ($authenticated && $action === 'campaigns') reply(200,shop_campaigns());
        if ($authenticated && $action === 'promocodes') reply(200,locked_data('promocodes',function(&$v){return (object)$v;}));
        if ($authenticated && $action === 'orders') reply(200,locked_data('orders',function(&$v){$rows=array_reverse(array_values($v));foreach($rows as &$r)unset($r['owner'],$r['requestId'],$r['fingerprint'],$r['returnToken'],$r['formUrl']);return $rows;}));
        if ($action !== 'session' && !$authenticated) reply(401,['error'=>'Войдите в кабинет']);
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
        $ok = is_string($body['password'] ?? null) && strlen($body['password']) <= 512 && password_verify($body['password'], $credential);
        $attempt['count'] = $ok ? 0 : $attempt['count']+1;
        rewind($limit); ftruncate($limit, 0); fwrite($limit, json_encode($attempt)); fflush($limit); fclose($limit);
        if (!$ok) reply(401, ['error'=>'Неверный пароль. Попробуйте ещё раз.']);
        session_regenerate_id(true);
        $_SESSION['admin_until'] = time()+28800;
        $_SESSION['credential']=hash('sha256',$credential);
        reply(200, ['ok'=>true]);
    }
    if (!$authenticated) reply(401, ['error'=>'Войдите в кабинет заново.']);
    if ($action === 'logout') { $_SESSION = []; session_destroy(); reply(200, ['ok'=>true]); }
    if ($action === 'password') {
        $current=$body['currentPassword']??'';$next=$body['newPassword']??'';
        if(!is_string($current)||!is_string($next)||strlen($current)>512||!password_verify($current,$credential)||strlen($next)<12||strlen($next)>72||$next==='OSCqQUHGTFyI3cNM')reply(400,['error'=>'Проверьте текущий пароль. Новый: 12–72 байта, не демонстрационный пароль.']);
        $hash=password_hash($next,PASSWORD_DEFAULT);locked_data('settings',function(&$s)use($hash){$s['ADMIN_PASSWORD_HASH']=$hash;});session_regenerate_id(true);$_SESSION['credential']=hash('sha256',$hash);reply(200,['ok'=>true]);
    }
    if ($action === 'settings') {
        $mail=shop_mail_validate($body);
        foreach(['TG_BOT_TOKEN','TG_CHAT_ID'] as $key)if(isset($body[$key])&&(!is_string($body[$key])||strlen($body[$key])>512))reply(400,['error'=>'Некорректные настройки Telegram']);
        if(!empty($body['TG_BOT_TOKEN'])&&!preg_match('/^\d+:[A-Za-z0-9_-]+$/D',$body['TG_BOT_TOKEN']))reply(400,['error'=>'Некорректный токен Telegram']);
        if(!empty($body['TG_CHAT_ID'])&&!preg_match('/^-?\d+$/D',$body['TG_CHAT_ID']))reply(400,['error'=>'Укажите числовой номер чата']);
        locked_data('settings',function(&$s)use($body,$mail){foreach($mail as $k=>$v)if($k!=='SMTP_PASSWORD'||$v!=='')$s[$k]=$v;foreach(['TG_BOT_TOKEN','TG_CHAT_ID'] as $k)if(isset($body[$k])&&($k!=='TG_BOT_TOKEN'||$body[$k]!==''))$s[$k]=trim($body[$k]);if(!empty($body['clearSmtpPassword']))unset($s['SMTP_PASSWORD']);if(!empty($body['clearSecrets']))unset($s['TG_BOT_TOKEN']);foreach(array_keys($s) as $k)if(strpos($k,'ALFA_')===0)unset($s[$k]);});reply(200,['ok'=>true]);
    }
    if($action==='testemail'){
        locked_data('mail-test-rate',function(&$v){if(($v['at']??0)>time()-30)throw new ShopError('Подождите 30 секунд перед повторным тестом');$v['at']=time();});
        $s=shop_settings();$cfg=shop_mail_config($s);$out=[];foreach($cfg['to'] as $to){try{shop_mail_send_one($s,$to,shop_test_order_letter(),bin2hex(random_bytes(16)));$out[$to]='Сервер принял письмо';}catch(ShopMailError $e){$out[$to]=$e->getMessage();}}reply(200,['results'=>$out]);
    }
    if($action==='telegramorder'){ $state=notify_order((string)($body['number']??''),true);reply(200,['state'=>$state]); }
    if($action==='emailorder'){reply(200,shop_email_order((string)($body['number']??''),true));}
    if ($action === 'campaign') reply(200,shop_save_campaign($body));
    if ($action === 'promocodes') {
        if(isset($body['featured'])&&!is_bool($body['featured']))reply(400,['error'=>'Проверьте отметку главного промокода']);
        $code=strtoupper(trim((string)($body['code']??'')));
        if(!preg_match('/^[A-Z0-9_-]{2,32}$/D',$code))reply(400,['error'=>'Код: 2–32 латинские буквы, цифры, дефис или подчёркивание']);
        if(empty($body['delete'])&&(!in_array($body['type']??'',['percent','fixed'],true)||!is_int($body['value']??null)||$body['value']<1||$body['value']>1000000||(($body['type']??'')==='percent'&&$body['value']>100)||!is_int($body['minOrder']??null)||$body['minOrder']<0||$body['minOrder']>1000000))reply(400,['error'=>'Проверьте скидку и минимальную сумму']);
        locked_data('promocodes',function(&$v)use($body,$code){if(!empty($body['delete']))unset($v[$code]);else {if(!empty($body['featured']))foreach($v as &$entry)$entry['featured']=false;unset($entry);$v[$code]=['type'=>$body['type'],'value'=>$body['value'],'minOrder'=>$body['minOrder'],'active'=>($body['active']??false)===true,'featured'=>($body['featured']??false)===true];}});reply(200,['ok'=>true]);
    }
    if ($action === 'control') {
        if(!is_bool($body['paused']??null))reply(400,['error'=>'Выберите состояние приёма']);
        locked_data('control',function(&$v)use($body){$v['paused']=$body['paused'];});reply(200,shop_admin_state());
    }
    if ($action === 'publish') {locked_data('control',function(&$v){$v['announcement']=bin2hex(random_bytes(12));});reply(200,['ok'=>true]);}
    if ($action === 'restore') {shop_restore_menu($body['id']??'');reply(200,['ok'=>true]);}
    if ($action === 'fulfillment') {
        $next=$body['fulfillment']??'';$number=(string)($body['number']??'');
        $allowed=['Новый'=>['Подтверждён','Отменён'],'Подтверждён'=>['Готовится','Отменён'],'Готовится'=>['В доставке','Готов к выдаче','Отменён'],'В доставке'=>['Завершён','Отменён'],'Готов к выдаче'=>['Завершён','Отменён'],'Завершён'=>[],'Отменён'=>[]];
        locked_data('orders',function(&$all)use($number,$next,$allowed){if(!isset($all[$number]))throw new ShopError('Заказ не найден');$o=&$all[$number];$old=$o['fulfillment']??'Новый';if(!in_array($next,$allowed[$old]??[],true))throw new ShopError('Недопустимый переход статуса');if(($o['method']==='pickup'&&$next==='В доставке')||($o['method']==='delivery'&&$next==='Готов к выдаче'))throw new ShopError('Статус не соответствует способу получения');$o['fulfillment']=$next;if(in_array($next,['Завершён','Отменён'],true))$o['fulfilledAt']=gmdate('c');$o['history'][]=['from'=>$old,'to'=>$next,'at'=>gmdate('c')];});reply(200,['ok'=>true]);
    }
    if ($action === 'anonymize') {shop_anonymize_order((string)($body['number']??''));reply(200,['ok'=>true]);}
    if ($action === 'cleanup') {reply(200,['ok'=>true,'count'=>shop_cleanup_expired()]);}
    if ($action === 'seller') {
        $fields=['name','inn','ogrn','address','phone','email','siteUrl','hours','deliveryArea','deliveryTime','retentionDays','pickupAddress','deliveryFrom','deliveryPrice','vkUrl','telegramUrl'];$seller=[];
        foreach($fields as $key){$v=trim((string)($body[$key]??(shop_seller()[$key]??(['deliveryFrom'=>'700','deliveryPrice'=>'149','pickupAddress'=>'Ульяновск, ул. Водопроводная, 4'][$key]??''))));if(strlen($v)>1500)reply(400,['error'=>'Слишком длинное поле']);$seller[$key]=$v;}
        foreach(['vkUrl'=>'vk.com','telegramUrl'=>'t.me'] as $key=>$host){if($seller[$key]!==''&&(!filter_var($seller[$key],FILTER_VALIDATE_URL)||parse_url($seller[$key],PHP_URL_SCHEME)!=='https'||strtolower(parse_url($seller[$key],PHP_URL_HOST)??'')!==$host||trim(parse_url($seller[$key],PHP_URL_PATH)??'','/')===''||parse_url($seller[$key],PHP_URL_USER)))reply(400,['error'=>'Укажите полную HTTPS-ссылку на страницу магазина в '.$host]);}
        $seller['hours']='Ежедневно 10:00–22:50';
        foreach(['deliveryFrom','deliveryPrice'] as $k)if(!ctype_digit($seller[$k])||(int)$seller[$k]>1000000)reply(400,['error'=>'Проверьте стоимость и порог доставки']);
        if($seller['retentionDays']!==''&&(!ctype_digit($seller['retentionDays'])||(int)$seller['retentionDays']<1||(int)$seller['retentionDays']>3650))reply(400,['error'=>'Срок хранения: от 1 до 3650 дней. Выберите обоснованный срок.']);
        if($seller['email']!==''&&!filter_var($seller['email'],FILTER_VALIDATE_EMAIL))reply(400,['error'=>'Проверьте email']);
        if($seller['siteUrl']!==''&&(!filter_var($seller['siteUrl'],FILTER_VALIDATE_URL)||parse_url($seller['siteUrl'],PHP_URL_SCHEME)!=='https'||parse_url($seller['siteUrl'],PHP_URL_QUERY)||parse_url($seller['siteUrl'],PHP_URL_FRAGMENT)||parse_url($seller['siteUrl'],PHP_URL_USER)))reply(400,['error'=>'Укажите HTTPS-адрес сайта без параметров']);
        if($seller['inn']!==''&&!preg_match('/^(\d{10}|\d{12})$/D',$seller['inn']))reply(400,['error'=>'ИНН: 10 или 12 цифр']);
        if($seller['ogrn']!==''&&!preg_match('/^(\d{13}|\d{15})$/D',$seller['ogrn']))reply(400,['error'=>'ОГРН/ОГРНИП: 13 или 15 цифр']);
        shop_mutate_menu(function($menu)use($seller){$found=false;foreach($menu as &$record)if(($record['id']??'')==='__site'){$record['seller']=$seller;$found=true;}unset($record);if(!$found)$menu[]=['id'=>'__site','seller'=>$seller];return $menu;});reply(200,['ok'=>true]);
    }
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
    if ($action === 'createproduct') {
        shop_mutate_menu(function($menu)use($body){
            $cats=['sets','rolls','baked','tempura','pizza','wok','rolldog','shawarma','soups','snacks','tyahon','drinks','small','lean','novinki','roman','gunkan'];
            if(!is_string($body['name']??null)||!trim($body['name'])||strlen($body['name'])>720||!is_string($body['desc']??null)||strlen($body['desc'])>12000||!money($body['price']??null)||!in_array($body['category']??null,$cats,true))throw new ShopError('Проверьте название, раздел, описание и цену');
            $id=$body['id']??'';if(!is_string($id)||!preg_match('/^custom-[a-f0-9-]{36}$/D',$id))throw new ShopError('Неверный идентификатор блюда');
            foreach($menu as $p)if(($p['id']??'')===$id)throw new ShopError('Это блюдо уже добавлено. Обновите меню.');
            $image=$body['image']??'';if(!is_string($image)||!preg_match('~^images/uploads/[a-f0-9]{32}\.(jpg|png|webp)$~D',$image)||!is_file(__DIR__.'/'.$image))throw new ShopError('Загрузите фото блюда');
            $weight=$body['weight']??'';if(!is_string($weight)||strlen($weight)>200)throw new ShopError('Проверьте вес / объём');
            if(isset($body['available'])&&!is_bool($body['available']))throw new ShopError('Проверьте наличие');
            $menu[]=['id'=>$id,'name'=>trim($body['name']),'category'=>$body['category'],'categories'=>[$body['category']],'desc'=>$body['desc'],'price'=>$body['price'],'image'=>$image,'weight'=>$weight,'available'=>$body['available']??true];return $menu;
        });reply(200,['ok'=>true]);
    }
    if ($action === 'product') {
        shop_mutate_menu(function($menu)use($body){$index = null;
        foreach ($menu as $i=>$p) if ($p['id'] === ($body['id'] ?? null)) { $index=$i; break; }
        if ($index === null || ($body['id']??'')==='__site') reply(400, ['error'=>'Блюдо не найдено']);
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
        if(isset($body['available'])&&!is_bool($body['available']))throw new ShopError('Некорректная доступность блюда');
        $p['available']=$body['available']??($p['available']??true);
        $p['name'] = trim($body['name']); $p['desc'] = $body['desc']; $p['price'] = $body['price']; $p['image'] = $image;
        if ($oldOptions) $p['options'] = $oldOptions;
        $menu[$index] = $p;
        return $menu;});
        reply(200, ['ok'=>true]);
    }
    reply(404, ['error'=>'Действие не найдено']);
} catch (ShopError $e) { reply($e->getCode(),['error'=>$e->getMessage(),'code'=>$e->kind]); } catch (Throwable $e) { error_log('Admin operation failed: '.get_class($e)); reply(500, ['error'=>preg_match('/[А-Яа-яЁё]/u',$e->getMessage())?$e->getMessage():'Ошибка сервера. Проверьте права и свободное место.']); }
