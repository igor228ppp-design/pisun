<?php
// Unit test: no HTTP calls to the bank or Telegram, no real credentials.
define('SHOP_ENTRY',true);
$tmp=sys_get_temp_dir().'/mega-payment-test-'.bin2hex(random_bytes(5));putenv('SHOP_PRIVATE_DIR='.$tmp);
require __DIR__.'/../public/shop-lib.php';
function check($condition,$message){if(!$condition)throw new Exception($message);}
$number='TEST-'.bin2hex(random_bytes(4));
locked_data('orders',function(&$all)use($number){$all[$number]=['number'=>$number,'bankId'=>'bank-test-id','payment'=>'card','registrationStarted'=>gmdate('c'),'status'=>'Ожидает оплаты','total'=>1000,'notification'=>'pending','items'=>[]];});
check(!verify_payment($number,function(){return ['orderStatus'=>0];}),'Unpaid must stay unpaid');
foreach([['orderStatus'=>2,'amount'=>1,'orderNumber'=>$number],['orderStatus'=>2,'amount'=>100000,'orderNumber'=>'OTHER'],['orderStatus'=>2,'amount'=>100000,'orderNumber'=>$number,'currency'=>840]] as $wrong){$thrown=false;try{verify_payment($number,function()use($wrong){return $wrong;});}catch(Exception $e){$thrown=true;}check($thrown,'Mismatch must throw');}
$paid=function()use($number){return ['orderStatus'=>2,'amount'=>100000,'orderNumber'=>$number,'currency'=>643];};
check(verify_payment($number,$paid),'Matching payment');
$o=locked_data('orders',function(&$v)use($number){return $v[$number];});check($o['status']==='ОПЛАЧЕНО ОНЛАЙН','Paid persisted');$first=$o['paidAt'];
locked_data('orders',function(&$v)use($number){$v[$number]['notification']='sent';});
check(verify_payment($number,$paid),'Repeated callback');
$o=locked_data('orders',function(&$v)use($number){return $v[$number];});check($o['notification']==='sent'&&$o['paidAt']===$first,'Idempotent paid callback');
locked_data('orders',function(&$v)use($number){$v[$number]['notification']='uncertain';});
notify_order($number);$o=locked_data('orders',function(&$v)use($number){return $v[$number];});check($o['notification']==='uncertain','Ambiguous notification must not auto resend');
foreach(glob($tmp.'/*') as $file)unlink($file);@unlink($tmp.'/.htaccess');rmdir($tmp);
echo "PASS: unpaid status, amount/order/currency mismatch, successful payment, repeat callback, notification idempotency\n";
