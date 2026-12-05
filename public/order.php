<?php
const SHOP_ENTRY=true;require __DIR__.'/shop-lib.php';
ini_set('display_errors','0');ini_set('session.use_strict_mode','1');session_set_cookie_params(['httponly'=>true,'samesite'=>'Strict','secure'=>!empty($_SERVER['HTTPS'])&&$_SERVER['HTTPS']!=='off']);session_start();
try {
 if($_SERVER['REQUEST_METHOD']==='GET'&&($_GET['action']??'')==='promos'){
 $p=locked_data('promocodes',function(&$v){return $v;});$active=[];foreach($p as $code=>$v)if(!empty($v['active']))$active[]=array_merge(['code'=>$code],$v);shop_reply(200,$active);
 }
 if($_SERVER['REQUEST_METHOD']==='GET'){if(empty($_SESSION['order_csrf']))$_SESSION['order_csrf']=bin2hex(random_bytes(24));shop_reply(200,['csrf'=>$_SESSION['order_csrf']]);}
 if($_SERVER['REQUEST_METHOD']!=='POST')shop_reply(405,['error'=>'Требуется POST']);
 if(!hash_equals($_SESSION['order_csrf']??'invalid',$_SERVER['HTTP_X_CSRF_TOKEN']??''))shop_reply(403,['error'=>'Обновите страницу']);
 $b=shop_body();$action=$_GET['action']??'create';
 if(!in_array($action,['quote','create'],true))shop_reply(404,['error'=>'Неизвестное действие']);
 if($action==='quote')shop_reply(200,shop_quote($b));
 $ip=hash('sha256',$_SERVER['REMOTE_ADDR']??'unknown');
 locked_data('order-rate',function(&$all)use($ip){foreach($all as $key=>$rate)if($rate['until']<time())unset($all[$key]);$rate=$all[$ip]??['until'=>time()+60,'count'=>0];if($rate['count']>=10)throw new Exception('Слишком много запросов. Подождите минуту.');$rate['count']++;$all[$ip]=$rate;});
 $seller=shop_ready();if(($b['consent']??false)!==true||($b['offer']??false)!==true)throw new Exception('Необходимо согласие и принятие оферты');
 $name=trim($b['name']??'');$phone=preg_replace('/\D/','',$b['phone']??'');$address=trim($b['address']??'');if(strlen($name)<2||strlen($name)>300||!preg_match('/^[78]\d{10}$/D',$phone)||strlen($address)>1000||strlen($b['comment']??'')>3000)throw new Exception('Проверьте имя, телефон и адрес');
 if(isset($b['time'])&&$b['time']!=='asap'&&!preg_match('/^(1[0-9]|2[0-2]):(00|30)$/D',(string)$b['time']))throw new Exception('Выберите корректное время');
 $q=shop_quote($b);if($q['method']==='delivery'&&strlen($address)<5)throw new Exception('Укажите адрес доставки в Ульяновске');
 if(!isset($b['expectedTotal'])||$b['expectedTotal']!==$q['total'])throw new Exception('Стоимость изменилась. Обновите расчёт и подтвердите новую сумму.');
 $payment=$b['payment']??'';if(!in_array($payment,['card','cash'],true))throw new Exception('Выберите способ оплаты');
 $bankSettings=shop_settings();
 if($payment==='card'&&(empty($bankSettings['ALFA_USER'])||empty($bankSettings['ALFA_PASSWORD'])))throw new Exception('Онлайн-оплата не настроена. Выберите оплату при получении.');
 if($payment==='card'&&$q['total']<1)throw new Exception('Для нулевого заказа выберите оплату при получении.');
 $key=$b['requestId']??'';if(!is_string($key)||!preg_match('/^[a-zA-Z0-9-]{16,80}$/D',$key))throw new Exception('Неверный идентификатор запроса');
 // Stable client key + session owner prevents accidental duplicate orders after network failure.
 $owner=hash('sha256',session_id());$number=locked_data('orders',function(&$all)use($key,$owner,$q,$name,$phone,$address,$payment,$b){foreach($all as $n=>$existing)if($existing['requestId']===$key&&$existing['owner']===$owner)return $n;
 if(($_SESSION['last_order']??0)>time()-15)throw new Exception('Подождите 15 секунд перед следующим заказом');
 $n=date('Ymd').'-'.strtoupper(bin2hex(random_bytes(5)));$all[$n]=array_merge($q,['number'=>$n,'requestId'=>$key,'owner'=>$owner,'name'=>$name,'phone'=>$phone,'address'=>$address,'comment'=>(string)($b['comment']??''),'time'=>substr((string)($b['time']??'asap'),0,50),'payment'=>$payment,'createdAt'=>gmdate('c'),'status'=>$payment==='cash'?'Оплата при получении':'Ожидает оплаты','notification'=>'pending','consent'=>['at'=>gmdate('c'),'version'=>'2026-12-04','operator'=>shop_seller(),'personalData'=>true,'offer'=>true],'returnToken'=>bin2hex(random_bytes(24))]);$_SESSION['last_order']=time();return $n;});
 $o=locked_data('orders',function(&$all)use($number){return $all[$number];});
 if($o['payment']==='cash'){session_write_close();notify_order($number);shop_reply(200,['number'=>$number,'total'=>$o['total'],'status'=>$o['status']]);}
 if(!empty($o['formUrl']))shop_reply(200,['number'=>$number,'total'=>$o['total'],'formUrl'=>$o['formUrl']]);
 if(!empty($o['registrationStarted']))throw new Exception('Регистрация платежа уже начата. Не создавайте второй заказ — свяжитесь с продавцом.');
 $bankSettings=shop_settings();
 if(empty($bankSettings['ALFA_USER'])||empty($bankSettings['ALFA_PASSWORD']))throw new Exception('Онлайн-оплата не настроена. Выберите оплату при получении.');
 locked_data('orders',function(&$all)use($number,$bankSettings){$all[$number]['registrationStarted']=gmdate('c');$all[$number]['bankTestMode']=$bankSettings['ALFA_TEST_MODE']??true;});
 $base=rtrim($seller['siteUrl'],'/');$return=$base.'/alfa-callback.php?number='.rawurlencode($number).'&token='.$o['returnToken'];session_write_close();
 $r=bank_request('register.do',['orderNumber'=>$number,'amount'=>$o['total']*100,'currency'=>643,'returnUrl'=>$return,'failUrl'=>$return,'description'=>'Заказ '.$number]);
 $url=$r['formUrl']??'';$host=parse_url($url,PHP_URL_HOST);if(parse_url($url,PHP_URL_SCHEME)!=='https'||!in_array($host,['rbsuat.com','alfa.rbsuat.com','payment.alfabank.ru','pay.alfabank.ru'],true)||empty($r['orderId']))throw new Exception('Неожиданный ответ банка');
 locked_data('orders',function(&$all)use($number,$r,$url){$all[$number]['bankId']=$r['orderId'];$all[$number]['formUrl']=$url;});shop_reply(200,['number'=>$number,'total'=>$o['total'],'formUrl'=>$url]);
}catch(Throwable $e){error_log('Order: '.get_class($e));shop_reply(400,['error'=>preg_match('/[А-Яа-яЁё]/u',$e->getMessage())?$e->getMessage():'Не удалось оформить заказ. Обратитесь к продавцу.']);}
