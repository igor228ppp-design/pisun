<?php
// Isolated filesystem, no real orders or external APIs. No source menu is modified.
$root=sys_get_temp_dir().'/mega-ops-'.bin2hex(random_bytes(6));mkdir($root);mkdir($root.'/site');putenv('SHOP_PRIVATE_DIR='.$root.'/private');
copy(__DIR__.'/../public/shop-lib.php',$root.'/site/shop-lib.php');copy(__DIR__.'/../public/mail-lib.php',$root.'/site/mail-lib.php');copy(__DIR__.'/../public/campaign-lib.php',$root.'/site/campaign-lib.php');
function check($condition,$msg){if(!$condition)throw new Exception($msg);}
function rejects($fn,$kind){try{$fn();}catch(ShopError $e){check($e->kind===$kind,'Wrong rejection: '.$e->kind.' wanted '.$kind);return;}throw new Exception('Expected '.$kind);}
function clockAt($time){return new DateTimeImmutable('2026-12-04T'.$time.'+04:00');}
const SHOP_ENTRY=true;require $root.'/site/shop-lib.php';
$fixture=[['id'=>'one','name'=>'Блюдо','price'=>350,'image'=>'a.jpg','desc'=>'Описание','category'=>'sets'],['id'=>'__site','seller'=>['name'=>'Тест','inn'=>'123456789012','ogrn'=>'123456789012345','address'=>'Адрес','phone'=>'+79990000000','email'=>'a@example.invalid','siteUrl'=>'https://example.invalid','deliveryFrom'=>'700','deliveryPrice'=>'149']]];
file_put_contents($root.'/site/menu.json',json_encode($fixture));
check(shop_readiness()['ready']===false,'Initial password must block readiness');check(shop_public_state()['orderingReady']===false,'Public readiness visible');check(!isset(shop_public_state()['setupIssues']),'Private setup checklist not public');
locked_data('settings',function(&$s){$s['ADMIN_PASSWORD_HASH']=password_hash('Unique-test-password',PASSWORD_DEFAULT);});
foreach(['09:59:59'=>false,'10:00:00'=>true,'22:49:59'=>true,'22:50:00'=>false,'23:59:59'=>false] as $time=>$open)check(shop_operating_state(clockAt($time),[])['accepting']===$open,'Boundary '.$time);
check(!shop_operating_state(clockAt('12:00:00'),['paused'=>true])['accepting'],'Pause must block');
check(!shop_operating_state(clockAt('23:00:00'),['paused'=>false])['accepting'],'Resume cannot override night');
$b=['requestId'=>'operation-test-key-123456','items'=>[['id'=>'one','qty'=>2,'price'=>1]],'name'=>'Тест','phone'=>'+79990000000','address'=>'Ульяновск, адрес','comment'=>'','method'=>'delivery','payment'=>'cash','time'=>'asap','promo'=>'','consent'=>true,'offer'=>true,'expectedTotal'=>700];
$missing=$fixture;$missing[1]['seller']['name']='';file_put_contents($root.'/site/menu.json',json_encode($missing));rejects(function()use($b){shop_place_order($b,'unconfigured',clockAt('12:00:00'));},'NOT_READY');file_put_contents($root.'/site/menu.json',json_encode($fixture));
check(shop_quote($b)['total']===700,'700 inclusive: free delivery');$less=$b;$less['items'][0]['qty']=1;check(shop_quote($less)['total']===499,'Below700:149 delivery');
rejects(function()use($b){shop_place_order($b,'owner',clockAt('09:59:59'));},'CLOSED');
$o=shop_place_order($b,'owner',clockAt('12:00:00'));check($o['total']===700&&$o['fulfillment']==='Новый','Order committed');
$retry=shop_place_order($b,'owner',clockAt('23:00:00'));check($retry['number']===$o['number'],'Identical retry after closing must return original');
rejects(function()use($b){shop_place_order($b,'different-session',clockAt('12:00:00'));},'SESSION_CHANGED');
$changed=$b;$changed['address']='Другой адрес';rejects(function()use($changed){shop_place_order($changed,'owner',clockAt('12:00:00'));},'IDEMPOTENCY_CONFLICT');
$stale=$b;$stale['requestId']='operation-test-stale-1234';$stale['expectedTotal']=1;rejects(function()use($stale){shop_place_order($stale,'newowner',clockAt('12:00:00'));},'PRICE_CHANGED');
$online=$b;$online['requestId']='operation-test-card-12345';$online['payment']='card';rejects(function()use($online){shop_place_order($online,'otherowner',clockAt('12:00:00'));},'PAYMENT_DISABLED');
shop_mutate_menu(function($m){$m[0]['available']=false;$m[0]['price']=400;return $m;});
rejects(function()use($b){shop_quote($b);},'UNAVAILABLE');
$backups=shop_backups();check(count($backups)===1,'Backup created');check(is_file($root.'/private/backups/.htaccess'),'Backup protected');
$beforeOrders=locked_data('orders',function(&$v){return $v;});shop_restore_menu($backups[0]['id']);check(shop_menu()[0]['price']===350,'Price rolled back');check(shop_quote($b)['total']===700,'Availability restored');check(locked_data('orders',function(&$v){return $v;})===$beforeOrders,'Rollback cannot change orders');
locked_data('control',function(&$c){$c['paused']=true;});$paused=$b;$paused['requestId']='operation-test-paused-123';rejects(function()use($paused){shop_place_order($paused,'thirdowner',clockAt('12:00:00'));},'CLOSED');
locked_data('control',function(&$c){$c['paused']=false;});foreach(['receipt_card','receipt_transfer'] as $method){$receipt=$b;$receipt['requestId']='receipt-test-'.str_replace('_','-',$method);$receipt['payment']=$method;$r=shop_place_order($receipt,$method,clockAt('12:00:00'));check($r['payment']===$method&&$r['status']==='Оплата при получении','Receipt method stored');}
$state=shop_public_state();check($state['timezone']==='Europe/Samara'&&strlen($state['revision'])===64,'Public version and timezone');
mkdir($root.'/private/daily');shop_private_write($root.'/private/daily/test.json',['orders'=>$beforeOrders]);shop_anonymize_order($o['number']);$anon=locked_data('orders',function(&$v){return $v;});check($anon[$o['number']]['phone']===''&&$anon[$o['number']]['total']===700,'Anonymize contacts, keep total');$copy=json_decode(file_get_contents($root.'/private/daily/test.json'),true);check($copy['orders'][$o['number']]['phone']==='','Backup scrubbed too');
function removeTree($path){foreach(scandir($path) as $f){if($f==='.'||$f==='..')continue;$p=$path.'/'.$f;is_dir($p)?removeTree($p):unlink($p);}rmdir($path);}removeTree($root);
echo "PASS: server timezone, opening/closing seconds, pause, delivery thresholds, prices, stock, idempotency, disabled online payment, protected backups and rollback preserving orders\n";
