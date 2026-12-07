<?php
const SHOP_ENTRY=true;require __DIR__.'/shop-lib.php';
ini_set('display_errors','0');ini_set('session.use_strict_mode','1');
try {
 $action=$_GET['action']??'create';
 if($_SERVER['REQUEST_METHOD']==='GET'&&in_array($action,['state','catalog','promos','campaigns'],true)) {
  if($action==='campaigns')shop_reply(200,shop_public_campaigns());
  if($action==='promos'){$active=[];foreach(locked_data('promocodes',function(&$v){return $v;}) as $code=>$p)if(!empty($p['active']))$active[]=array_merge(['code'=>$code],$p);shop_reply(200,$active);}
  $lock=fopen(__DIR__.'/.menu.lock','c');if(!$lock||!flock($lock,LOCK_SH))throw new Exception('Menu lock');
  try{$state=shop_public_state();if($action==='catalog')$state['records']=shop_menu();}finally{flock($lock,LOCK_UN);fclose($lock);}shop_reply(200,$state);
 }
 session_set_cookie_params(['httponly'=>true,'samesite'=>'Strict','secure'=>!empty($_SERVER['HTTPS'])&&$_SERVER['HTTPS']!=='off']);session_start();
 if($_SERVER['REQUEST_METHOD']==='GET'&&$action==='mine'){
  $owner=isset($_SESSION['order_owner'])?hash('sha256',$_SESSION['order_owner']):null;
  session_write_close();
  $rows=$owner===null?[]:locked_data('orders',function(&$all)use($owner){$rows=[];foreach(array_reverse(array_values($all)) as $o){if(!hash_equals($owner,(string)($o['owner']??'')))continue;$row=[];foreach(['number','createdAt','items','subtotal','discount','deliveryFee','total','method','status','fulfillment'] as $k)$row[$k]=$o[$k]??null;$rows[]=$row;if(count($rows)>=50)break;}return $rows;});
  shop_reply(200,['orders'=>$rows]);
 }
 if($_SERVER['REQUEST_METHOD']==='GET'){if(empty($_SESSION['order_csrf']))$_SESSION['order_csrf']=bin2hex(random_bytes(24));shop_reply(200,['csrf'=>$_SESSION['order_csrf']]);}
 if($_SERVER['REQUEST_METHOD']!=='POST')shop_reply(405,['error'=>'Требуется POST']);
 if(!hash_equals($_SESSION['order_csrf']??'invalid',$_SERVER['HTTP_X_CSRF_TOKEN']??''))shop_reply(403,['error'=>'Обновите страницу','code'=>'CSRF']);
 $b=shop_body();if(!in_array($action,['quote','create'],true))shop_reply(404,['error'=>'Неизвестное действие']);
 if($action==='quote')shop_reply(200,array_merge(shop_quote($b),['operating'=>shop_public_state()]));
 $ip=hash('sha256',$_SERVER['REMOTE_ADDR']??'unknown');
 locked_data('order-rate',function(&$all)use($ip){foreach($all as $key=>$rate)if($rate['until']<time())unset($all[$key]);$rate=$all[$ip]??['until'=>time()+60,'count'=>0];if($rate['count']>=10)throw new ShopError('Подождите минуту','RATE_LIMIT',429);$rate['count']++;$all[$ip]=$rate;});
 if(empty($_SESSION['order_owner']))$_SESSION['order_owner']=bin2hex(random_bytes(24));
 $lock=fopen(__DIR__.'/.menu.lock','c');if(!$lock||!flock($lock,LOCK_SH))throw new Exception('Menu lock');
 try{$o=shop_place_order($b,hash('sha256',$_SESSION['order_owner']));}finally{flock($lock,LOCK_UN);fclose($lock);}
 session_write_close();
 // Notification failure must not turn an already-saved order into an apparent failure.
 try{shop_email_order($o['number']);}catch(Throwable $e){error_log('Order saved; email requires administrator review');}
 try{notify_order($o['number']);}catch(Throwable $e){error_log('Order saved; notification requires review');}
 shop_reply(200,['number'=>$o['number'],'total'=>$o['total'],'status'=>$o['status'],'fulfillment'=>$o['fulfillment']??'Новый']);
}catch(ShopError $e){shop_reply($e->getCode(),array_merge(['error'=>$e->getMessage(),'code'=>$e->kind],$e->details));}
catch(Throwable $e){error_log('Order operation failed: '.get_class($e));shop_reply(400,['code'=>'INVALID','error'=>preg_match('/[А-Яа-яЁё]/u',$e->getMessage())?$e->getMessage():'Не удалось выполнить запрос. Проверьте соединение и попробуйте ещё раз.']);}
