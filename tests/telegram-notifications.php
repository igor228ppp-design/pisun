<?php
$root=sys_get_temp_dir().'/mega-telegram-'.bin2hex(random_bytes(5));mkdir($root);putenv('SHOP_PRIVATE_DIR='.$root.'/private');const SHOP_ENTRY=true;require __DIR__.'/../public/shop-lib.php';
function must($v,$m){if(!$v)throw new Exception($m);}
locked_data('orders',function(&$v){$v['TEST-1']=['number'=>'TEST-1','total'=>700,'notification'=>'sent'];});
notify_order('TEST-1');must(locked_data('orders',function(&$v){return $v['TEST-1']['notification'];})==='sent','No automatic duplicate');
must(notify_order('TEST-1',true)==='not_configured','Manual resend reports missing config');
try{notify_order('TEST-1',true);throw new Exception('No rate limit');}catch(ShopError $e){must($e->kind==='RATE_LIMIT','Rate limited');}
try{notify_order('../escape',true);throw new Exception('Path accepted');}catch(ShopError $e){}
try{notify_order('MISSING',true);throw new Exception('Missing accepted');}catch(ShopError $e){must($e->kind==='NOT_FOUND','Missing order rejected');}
$o=locked_data('orders',function(&$v){return $v['TEST-1'];});must($o['total']===700&&count($o['telegramHistory'])===1,'Order preserved and attempt journaled');
echo "PASS: Telegram manual retry, automatic duplicate suppression, cooldown, safe IDs, missing orders and history\n";
