<?php
if (!defined('SHOP_ENTRY')) { http_response_code(404); exit; }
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
    $result=$fn($data);$json=json_encode($data,JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES|JSON_PRETTY_PRINT|JSON_THROW_ON_ERROR);$temp=tempnam($dir,'.save-');if(file_put_contents($temp,$json)===false||!chmod($temp,0600)||!rename($temp,$file)){@unlink($temp);throw new Exception('Storage write failed');}return $result;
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
 foreach($items as $item){$p=$map[$item['id']??'']??null;$qty=$item['qty']??0;if(!$p||!is_int($qty)||$qty<1||$qty>99)throw new Exception('Обновите корзину: неверное блюдо или количество');$price=$p['price'];$size=$item['size']??null;
 $options=$p['options']??[];if(!$options&&!empty($p['pizza']))$options=[['label'=>'25 см','price'=>$price],['label'=>'30 см','price'=>$price+400]];
 if($options){$found=false;foreach($options as $o)if($o['label']===$size){$price=$o['price'];$found=true;break;}if(!$found)throw new Exception('Выберите вариант блюда');}elseif($size!==null&&$size!=='')throw new Exception('Неверный вариант блюда');
 $count+=$qty;if($count>300)throw new Exception('Слишком большой заказ');$subtotal+=$price*$qty;$lines[]=['id'=>$p['id'],'name'=>$p['name'],'size'=>$size,'price'=>$price,'qty'=>$qty];}
 $code=strtoupper(trim((string)($b['promo']??'')));$discount=0;$promo=null;
 if($code!==''){$promos=locked_data('promocodes',function(&$v){return $v;});$promo=$promos[$code]??null;if(!$promo||empty($promo['active'])||$subtotal<$promo['minOrder'])throw new Exception('Промокод недоступен или не достигнута минимальная сумма');$discount=$promo['type']==='percent'?(int)round($subtotal*$promo['value']/100):$promo['value'];$discount=min($subtotal,$discount);}
 $method=$b['method']??'delivery';if(!in_array($method,['pickup','delivery'],true))throw new Exception('Выберите способ получения');$delivery=$method==='pickup'||$subtotal>=700?0:149;
 return ['items'=>$lines,'subtotal'=>$subtotal,'discount'=>$discount,'deliveryFee'=>$delivery,'total'=>$subtotal-$discount+$delivery,'promo'=>$code,'promoDetails'=>$promo,'method'=>$method];
}
function bank_request($endpoint,$params){
 $s=shop_settings();if(empty($s['ALFA_USER'])||empty($s['ALFA_PASSWORD']))throw new Exception('Онлайн-оплата пока не настроена');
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
