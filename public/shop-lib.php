<?php
if (!defined('SHOP_ENTRY')) { http_response_code(404); exit; }
date_default_timezone_set('Europe/Samara');
class ShopError extends Exception { public $kind; public $details; function __construct($message,$kind='INVALID',$status=400,$details=[]){parent::__construct($message,$status);$this->kind=$kind;$this->details=$details;} }
function shop_reply($code,$value) { http_response_code($code);header('Content-Type: application/json; charset=utf-8');header('Cache-Control: no-store');echo json_encode($value,JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES);exit; }
function private_dir() {
    $dir=getenv('SHOP_PRIVATE_DIR') ?: dirname(__DIR__).'/.mega73-private-'.substr(hash('sha256',__DIR__),0,12);
    if(!is_dir($dir)&&!mkdir($dir,0700,true))throw new Exception('Private storage unavailable');
    if(!is_file($dir."/.htaccess"))file_put_contents($dir."/.htaccess","Require all denied\n");
    return $dir;
}
function locked_data($name,$fn) {
    $dir=private_dir();$lock=fopen($dir.'/'.$name.'.lock','c');if(!$lock||!flock($lock,LOCK_EX))throw new Exception('Storage locked');
    try {$file=$dir.'/'.$name.'.json';$data=is_file($file)?json_decode(file_get_contents($file),true):[];if(!is_array($data))throw new Exception('Corrupt storage');
    $before=$data;$result=$fn($data);if($before===$data&&is_file($file))return $result;$json=json_encode($data,JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES|JSON_PRETTY_PRINT|JSON_THROW_ON_ERROR);$temp=tempnam($dir,'.save-');if(file_put_contents($temp,$json)===false||!chmod($temp,0600)||!rename($temp,$file)){@unlink($temp);throw new Exception('Storage write failed');}return $result;
    } finally {flock($lock,LOCK_UN);fclose($lock);}
}
const SHOP_INITIAL_PASSWORD_HASH = '$2y$12$K/pqcP6J7oZrcQpq/ovYaeflnWDy3Gh48Bk6WVrXrv6sl5AiGimf2';
function shop_password_hash(){ $s=shop_settings();return $s['ADMIN_PASSWORD_HASH']??SHOP_INITIAL_PASSWORD_HASH; }
function shop_settings(){return locked_data('settings',function(&$s){return $s;});}
function shop_menu(){ $v=json_decode(file_get_contents(__DIR__.'/menu.json'),true);if(!is_array($v))throw new Exception('Invalid menu');return $v; }
function shop_seller(){foreach(shop_menu() as $p)if(($p['id']??'')==='__site')return $p['seller']??[];return [];}
function shop_ready(){ if(password_verify('OSCqQUHGTFyI3cNM',shop_password_hash()))throw new Exception('Продавец ещё не сменил демонстрационный пароль. Приём заказов закрыт.');$s=shop_seller();foreach(['name','inn','ogrn','address','phone','email','siteUrl'] as $key)if(empty($s[$key]))throw new Exception('Продавец ещё не заполнил реквизиты. Заказы временно недоступны.');return $s; }
function shop_body(){if((int)($_SERVER['CONTENT_LENGTH']??0)>64000)shop_reply(413,['error'=>'Слишком большой запрос']);$b=json_decode(file_get_contents('php://input'),true);if(!is_array($b))shop_reply(400,['error'=>'Неверный запрос']);return $b;}
function shop_quote($b){
 $menu=shop_menu();$map=[];foreach($menu as $p)if(isset($p['price']))$map[$p['id']]=$p;
 $items=$b['items']??[];if(!is_array($items)||!count($items)||count($items)>100)throw new Exception('Корзина пуста или слишком велика');$lines=[];$subtotal=0;$count=0;
 foreach($items as $item){$p=$map[$item['id']??'']??null;$qty=$item['qty']??0;if(!$p||!is_int($qty)||$qty<1||$qty>99)throw new Exception('Обновите корзину: неверное блюдо или количество');if(($p['available']??true)===false)throw new ShopError('Блюдо «'.$p['name'].'» временно недоступно','UNAVAILABLE',409);$price=$p['price'];$size=$item['size']??null;
 $options=$p['options']??[];if(!$options&&!empty($p['pizza']))$options=[['label'=>'25 см','price'=>$price],['label'=>'30 см','price'=>$price+400]];
 if($options){$found=false;foreach($options as $o)if($o['label']===$size){$price=$o['price'];$found=true;break;}if(!$found)throw new Exception('Выберите вариант блюда');}elseif($size!==null&&$size!=='')throw new Exception('Неверный вариант блюда');
 $count+=$qty;if($count>300)throw new Exception('Слишком большой заказ');$subtotal+=$price*$qty;$lines[]=['id'=>$p['id'],'name'=>$p['name'],'size'=>$size,'price'=>$price,'qty'=>$qty];}
 $code=strtoupper(trim((string)($b['promo']??'')));$discount=0;$promo=null;
 if($code!==''){$promos=locked_data('promocodes',function(&$v){return $v;});$promo=$promos[$code]??null;if(!$promo||empty($promo['active'])||$subtotal<$promo['minOrder'])throw new Exception('Промокод недоступен или не достигнута минимальная сумма');$discount=$promo['type']==='percent'?(int)round($subtotal*$promo['value']/100):$promo['value'];$discount=min($subtotal,$discount);}
 $method=$b['method']??'delivery';if(!in_array($method,['pickup','delivery'],true))throw new Exception('Выберите способ получения');$config=shop_config();$delivery=$method==='pickup'||$subtotal>=$config['deliveryFrom']?0:$config['deliveryPrice'];
 return ['items'=>$lines,'subtotal'=>$subtotal,'discount'=>$discount,'deliveryFee'=>$delivery,'total'=>$subtotal-$discount+$delivery,'promo'=>$code,'promoDetails'=>$promo,'method'=>$method];
}
function bank_request($endpoint,$params){
 $s=shop_settings();if(empty($s['ALFA_USER'])||empty($s['ALFA_PASSWORD']))throw new Exception('Онлайн-оплата пока не настроена');
 if($endpoint==='register.do'&&($s['ALFA_TEST_MODE']??true)!==true)throw new ShopError('Боевая онлайн-оплата отключена до согласования кассы','PAYMENT_DISABLED',409);
 $base=($s['ALFA_TEST_MODE']??true)?'https://alfa.rbsuat.com/payment/rest/':'https://payment.alfabank.ru/payment/rest/';
 if(!function_exists('curl_init'))throw new Exception('На хостинге требуется PHP cURL');
 $ch=curl_init($base.$endpoint);curl_setopt_array($ch,[CURLOPT_POST=>true,CURLOPT_POSTFIELDS=>http_build_query(array_merge(['userName'=>$s['ALFA_USER'],'password'=>$s['ALFA_PASSWORD']],$params)),CURLOPT_RETURNTRANSFER=>true,CURLOPT_CONNECTTIMEOUT=>8,CURLOPT_TIMEOUT=>25,CURLOPT_SSL_VERIFYPEER=>true,CURLOPT_SSL_VERIFYHOST=>2,CURLOPT_PROTOCOLS=>CURLPROTO_HTTPS]);$raw=curl_exec($ch);$status=curl_getinfo($ch,CURLINFO_HTTP_CODE);curl_close($ch);
 if($raw===false||$status!==200)throw new Exception('Банк временно недоступен. Проверьте статус заказа перед повтором.');$result=json_decode($raw,true);if(!is_array($result)||(isset($result['errorCode'])&&(int)$result['errorCode']!==0))throw new Exception('Банк не подтвердил операцию. Обратитесь к продавцу.');return $result;
}
function notify_order($number){
 // Serialize sends per order. Persist "sending" BEFORE request: no duplicate sends on callback retries.
 // An ambiguous crash stays "sending" and is visible to admin, never blindly retried.
 $lock=fopen(private_dir().'/notify-'.$number.'.lock','c');if(!flock($lock,LOCK_EX))return;
 try{$o=locked_data('orders',function(&$all)use($number){$o=$all[$number]??null;if(!$o||in_array($o['notification']??'',['sent','sending','uncertain'],true))return null;$all[$number]['notification']='sending';return $o;});if(!$o)return;
 $s=shop_settings();$state='not_configured';
 if(!empty($s['TG_BOT_TOKEN'])&&!empty($s['TG_CHAT_ID'])&&function_exists('curl_init')){
 $text=($o['status']==='ОПЛАЧЕНО ОНЛАЙН'?'✅ ОПЛАЧЕН':'📦 Новый').' Заказ #'.$number."\n".$o['status']."\n";foreach($o['items'] as $line)$text.=$line['name'].' × '.$line['qty']."\n";$text.='Итого: '.$o['total'].' ₽. Контакты — в защищённом кабинете.';
 $ch=curl_init('https://api.telegram.org/bot'.$s['TG_BOT_TOKEN'].'/sendMessage');curl_setopt_array($ch,[CURLOPT_POST=>true,CURLOPT_POSTFIELDS=>http_build_query(['chat_id'=>$s['TG_CHAT_ID'],'text'=>implode('',array_slice(preg_split('//u',$text,-1,PREG_SPLIT_NO_EMPTY),0,3500))]),CURLOPT_RETURNTRANSFER=>true,CURLOPT_TIMEOUT=>10,CURLOPT_SSL_VERIFYPEER=>true,CURLOPT_PROTOCOLS=>CURLPROTO_HTTPS]);$raw=curl_exec($ch);curl_close($ch);$response=json_decode($raw?:'null',true);$state=!empty($response['ok'])?'sent':'uncertain';}
 locked_data('orders',function(&$all)use($number,$state){$all[$number]['notification']=$state;});
 }finally{flock($lock,LOCK_UN);fclose($lock);}
}
function verify_payment($number,$transport=null){
 $o=locked_data('orders',function(&$all)use($number){return $all[$number]??null;});if(!$o||$o['payment']!=='card'||empty($o['registrationStarted']))throw new Exception('Заказ ещё не зарегистрирован в банке');
 $s=shop_settings();if(isset($o['bankTestMode'])&&$o['bankTestMode']!==($s['ALFA_TEST_MODE']??true))throw new Exception('Режим банка изменён. Для проверки верните режим этого заказа.');
 $params=!empty($o['bankId'])?['orderId'=>$o['bankId']]:['orderNumber'=>$number];
 $r=($transport??'bank_request')('getOrderStatusExtended.do',$params);
 if((int)($r['orderStatus']??-1)===2){if((int)($r['amount']??-1)!==$o['total']*100||(string)($r['orderNumber']??'')!==$number||(isset($r['currency'])&&(int)$r['currency']!==643))throw new Exception('Данные платежа не совпадают');
 locked_data('orders',function(&$all)use($number){$all[$number]['status']='ОПЛАЧЕНО ОНЛАЙН';$all[$number]['paidAt']=$all[$number]['paidAt']??gmdate('c');});notify_order($number);return true;}return false;
}

function shop_config() {
 $s=shop_seller();return ['phone'=>$s['phone']??'','address'=>$s['pickupAddress']??'Ульяновск, ул. Водопроводная, 4','hours'=>'Ежедневно 10:00–22:50','deliveryFrom'=>(int)($s['deliveryFrom']??700),'deliveryPrice'=>(int)($s['deliveryPrice']??149)];
}
function shop_operating_state($clock=null,$control=null) {
 $now=$clock??new DateTimeImmutable('now',new DateTimeZone('Europe/Samara'));
 $now=$now->setTimezone(new DateTimeZone('Europe/Samara'));$minutes=(int)$now->format('H')*60+(int)$now->format('i');
 if($control===null)$control=locked_data('control',function(&$v){return $v;});
 $inHours=$minutes>=600&&$minutes<1370;$paused=!empty($control['paused']);
 return ['accepting'=>$inHours&&!$paused,'paused'=>$paused,'inHours'=>$inHours,'timezone'=>'Europe/Samara','serverTime'=>$now->format(DATE_ATOM),'schedule'=>'Ежедневно 10:00–22:50 (Ульяновск)', 'message'=>$paused?'Временно не принимаем заказы. Попробуйте позже.':(!$inHours?'Принимаем заказы ежедневно с 10:00 до 22:50 по Ульяновску.':'Принимаем заказы')];
}
function shop_public_state() {
 $control=locked_data('control',function(&$v){return $v;});$promos=locked_data('promocodes',function(&$v){return $v;});
 $menu=file_get_contents(__DIR__.'/menu.json');if($menu===false)throw new Exception('Menu unavailable');
 return array_merge(shop_operating_state(null,$control),['revision'=>hash('sha256',$menu.json_encode([$control,$promos]))]);
}
function shop_atomic_menu($records) {
 $json=json_encode($records,JSON_PRETTY_PRINT|JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES|JSON_THROW_ON_ERROR);
 $temp=tempnam(__DIR__,'.menu-');if(!$temp)throw new Exception('Cannot create menu temporary');
 try{if(file_put_contents($temp,$json)===false||!chmod($temp,0644)||!rename($temp,__DIR__.'/menu.json'))throw new Exception('Cannot save menu');}finally{if(is_file($temp))unlink($temp);}
}
function shop_backup_menu($raw) {
 $dir=private_dir().'/backups';if(!is_dir($dir)&&!mkdir($dir,0700,true))throw new Exception('Cannot create backups');
 if(file_put_contents($dir.'/.htaccess',"Require all denied\n")===false)throw new Exception('Cannot protect backups');
 $name=(new DateTimeImmutable())->format('Ymd-His-u').'-'.bin2hex(random_bytes(5)).'.json';
 if(file_put_contents($dir.'/'.$name,$raw)===false||!chmod($dir.'/'.$name,0600))throw new Exception('Cannot save backup');
 $files=glob($dir.'/*.json');rsort($files);foreach(array_slice($files,30) as $file)unlink($file);
 return $name;
}
function shop_mutate_menu($fn) {
 $lock=fopen(__DIR__.'/.menu.lock','c');if(!$lock||!flock($lock,LOCK_EX))throw new Exception('Cannot lock menu');
 try{$raw=file_get_contents(__DIR__.'/menu.json');$menu=json_decode($raw,true,512,JSON_THROW_ON_ERROR);$next=$fn($menu);if($next!==$menu){shop_backup_menu($raw);shop_atomic_menu($next);}return hash_file('sha256',__DIR__.'/menu.json');}finally{flock($lock,LOCK_UN);fclose($lock);}
}
function shop_backups() {
 $list=[];foreach(glob(private_dir().'/backups/*.json')?:[] as $file)$list[]=['id'=>basename($file),'createdAt'=>date(DATE_ATOM,filemtime($file))];usort($list,function($a,$b){return strcmp($b['id'],$a['id']);});return $list;
}
function shop_restore_menu($id) {
 if(!is_string($id)||!preg_match('/^\d{8}-\d{6}(?:-\d{6})?-[a-f0-9]{10}\.json$/D',$id))throw new ShopError('Неверная резервная копия');
 $raw=@file_get_contents(private_dir().'/backups/'.$id);$old=$raw===false?null:json_decode($raw,true);
 if(!is_array($old)||!count($old))throw new ShopError('Копия не найдена или повреждена');
 // Roll back dishes only: never roll back the merchant's current legal details/settings.
 return shop_mutate_menu(function($current)use($old){$meta=null;foreach($current as $p)if(($p['id']??'')==='__site')$meta=$p;$products=[];foreach($old as $p)if(($p['id']??'')!=='__site'){if(!isset($p['id'],$p['name'],$p['price']))throw new ShopError('Копия повреждена');$products[]=$p;}if($meta)$products[]=$meta;return $products;});
}
function shop_normalize_request($b) {
 if(!is_string($b['requestId']??null)||!preg_match('/^[a-zA-Z0-9-]{16,80}$/D',$b['requestId']))throw new ShopError('Неверный идентификатор запроса');
 foreach(['name','phone','address','comment','time','payment','method','promo'] as $k)if(isset($b[$k])&&!is_string($b[$k]))throw new ShopError('Проверьте поля заказа');
 $items=$b['items']??null;if(!is_array($items)||!count($items)||count($items)>100)throw new ShopError('Проверьте корзину');$lines=[];
 foreach($items as $i){if(!is_array($i)||!is_string($i['id']??null)||!is_int($i['qty']??null)||($i['qty']<1||$i['qty']>99)||isset($i['size'])&&!is_string($i['size']))throw new ShopError('Проверьте позиции заказа');$lines[]=['id'=>$i['id'],'qty'=>$i['qty'],'size'=>$i['size']??null];}
 usort($lines,function($a,$b){return strcmp($a['id'].($a['size']??''),$b['id'].($b['size']??''));});
 return ['items'=>$lines,'name'=>trim($b['name']??''),'phone'=>preg_replace('/\D/','',$b['phone']??''),'address'=>trim($b['address']??''),'comment'=>trim($b['comment']??''),'time'=>$b['time']??'asap','payment'=>$b['payment']??'cash','method'=>$b['method']??'delivery','promo'=>strtoupper(trim($b['promo']??'')),'consent'=>($b['consent']??false)===true,'offer'=>($b['offer']??false)===true,'expectedTotal'=>$b['expectedTotal']??null];
}
function shop_place_order($b,$owner,$clock=null) {
 $normalized=shop_normalize_request($b);$fingerprint=hash('sha256',json_encode($normalized));$key=$b['requestId'];
 // Only identical retries may retrieve the existing order, even after closing time.
 $existing=locked_data('orders',function(&$all)use($key,$owner,$fingerprint){foreach($all as $o)if(($o['requestId']??null)===$key){if(($o['owner']??null)!==$owner)throw new ShopError('Сеанс изменился. Уточните статус предыдущего заказа у продавца, прежде чем создавать новый.','SESSION_CHANGED',409);if(($o['fingerprint']??null)!==$fingerprint)throw new ShopError('Данные изменены после отправки. Проверьте предыдущий заказ перед созданием нового.','IDEMPOTENCY_CONFLICT',409);return $o;}return null;});if($existing)return $existing;
 $state=shop_operating_state($clock);if(!$state['accepting'])throw new ShopError($state['message'],'CLOSED',403);
 shop_ready();$n=$normalized;
 if(!$n['consent']||!$n['offer'])throw new ShopError('Необходимо согласие и принятие оферты');
 if(!preg_match('/^.{2,100}$/us',$n['name'])||!preg_match('/^[78]\d{10}$/D',$n['phone'])||strlen($n['address'])>1000||strlen($n['comment'])>3000)throw new ShopError('Проверьте имя, телефон и адрес');
 if($n['time']!=='asap'){$at=$n['time'];if(!preg_match('/^(1[0-9]|2[0-2]):[0-5][0-9]$/D',$at)||$at>='22:50')throw new ShopError('Выберите время до 22:50');$now=$clock??new DateTimeImmutable('now',new DateTimeZone('Europe/Samara'));if($at<=$now->setTimezone(new DateTimeZone('Europe/Samara'))->format('H:i'))throw new ShopError('Выбранное время уже прошло. Выберите «Как можно скорее».');}
 $q=shop_quote($n);if($n['method']==='delivery'&&strlen($n['address'])<5)throw new ShopError('Укажите адрес доставки');
 if(!is_int($n['expectedTotal'])||$n['expectedTotal']!==$q['total'])throw new ShopError('Стоимость изменилась. Обновите расчёт и подтвердите новую сумму.','PRICE_CHANGED',409,['quote'=>$q]);
 if(!in_array($n['payment'],['cash','card'],true))throw new ShopError('Выберите способ оплаты');
 if($n['payment']==='card')throw new ShopError('Онлайн-оплата отключена до согласования кассы. Выберите оплату при получении.','PAYMENT_DISABLED',409);
 return locked_data('control',function(&$control)use($key,$owner,$fingerprint,$q,$n,$clock){return locked_data('orders',function(&$all)use($key,$owner,$fingerprint,$q,$n,$clock,$control){
 foreach($all as $o)if(($o['requestId']??null)===$key){if(($o['owner']??null)!==$owner)throw new ShopError('Сеанс изменился. Уточните статус предыдущего заказа у продавца, прежде чем создавать новый.','SESSION_CHANGED',409);if(($o['fingerprint']??null)!==$fingerprint)throw new ShopError('Проверьте предыдущий заказ','IDEMPOTENCY_CONFLICT',409);return $o;}
 // Check the server clock once more immediately before committing the order.
 $state=shop_operating_state($clock,$control);if(!$state['accepting'])throw new ShopError($state['message'],'CLOSED',403);
 foreach($all as $o)if(($o['owner']??null)===$owner&&strtotime($o['createdAt'])>time()-15)throw new ShopError('Подождите 15 секунд перед следующим заказом','RATE_LIMIT',429);
 do{$number=date('Ymd').'-'.strtoupper(bin2hex(random_bytes(5)));}while(isset($all[$number]));
 $order=array_merge($q,['number'=>$number,'requestId'=>$key,'fingerprint'=>$fingerprint,'owner'=>$owner,'name'=>$n['name'],'phone'=>$n['phone'],'address'=>$n['address'],'comment'=>$n['comment'],'time'=>$n['time'],'payment'=>$n['payment'],'createdAt'=>gmdate('c'),'status'=>'Оплата при получении','fulfillment'=>'Новый','notification'=>'pending','consent'=>['at'=>gmdate('c'),'version'=>'2026-12-04','operator'=>shop_seller(),'personalData'=>true,'offer'=>true],'returnToken'=>bin2hex(random_bytes(24))]);$all[$number]=$order;return $order;
 });});
}

function shop_private_write($file,$data) {
 $dir=dirname($file);$temp=tempnam($dir,'.private-');if(!$temp)throw new Exception('Cannot create private temporary');
 try{if(file_put_contents($temp,json_encode($data,JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR))===false||!chmod($temp,0600)||!rename($temp,$file))throw new Exception('Cannot update private file');}finally{if(is_file($temp))unlink($temp);}
}
function shop_anonymize_order($number) {
 $lock=fopen(private_dir().'/privacy.lock','c');if(!$lock||!flock($lock,LOCK_EX))throw new Exception('Privacy lock');
 try{
 locked_data('orders',function(&$all)use($number){if(!isset($all[$number]))throw new ShopError('Заказ не найден');foreach(['name','phone','address','comment'] as $k)$all[$number][$k]='';$all[$number]['anonymizedAt']=gmdate('c');});
 foreach(glob(private_dir().'/daily/*.json')?:[] as $file){$copy=json_decode(file_get_contents($file),true,512,JSON_THROW_ON_ERROR);if(isset($copy['orders'][$number])){foreach(['name','phone','address','comment'] as $k)$copy['orders'][$number][$k]='';$copy['orders'][$number]['anonymizedAt']=gmdate('c');shop_private_write($file,$copy);}}
 }finally{flock($lock,LOCK_UN);fclose($lock);}
}
function shop_cleanup_expired() {
 $days=max(1,min(3650,(int)(shop_seller()['retentionDays']??30)));$all=locked_data('orders',function(&$v){return $v;});$count=0;
 foreach($all as $n=>$o)if(empty($o['anonymizedAt'])&&in_array($o['fulfillment']??'',['Завершён','Отменён'],true)&&!empty($o['fulfilledAt'])&&strtotime($o['fulfilledAt'])<time()-$days*86400){shop_anonymize_order($n);$count++;}
 return $count;
}
