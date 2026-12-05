<?php
const SHOP_ENTRY=true;require __DIR__.'/shop-lib.php';ini_set('display_errors','0');
try {
 $number=(string)($_GET['number']??$_GET['orderNumber']??$_POST['orderNumber']??'');$token=(string)($_GET['token']??'');$bankId=(string)($_POST['mdOrder']??$_GET['mdOrder']??$_GET['orderId']??'');$browser=false;
 $o=locked_data('orders',function(&$all)use($number,$token,$bankId,&$browser){if(isset($all[$number])&&$token!==''&&hash_equals($all[$number]['returnToken'],$token)){$browser=true;return $all[$number];}if(isset($all[$number])&&$bankId!==''&&empty($all[$number]['bankId'])&&!empty($all[$number]['registrationStarted']))return $all[$number];foreach($all as $order)if($bankId!==''&&($order['bankId']??'')===$bankId)return $order;return null;});
 if(!$o)shop_reply(404,['error'=>'Заказ не найден']);
 $paid=verify_payment($o['number']);
 if(!$browser)shop_reply(200,['ok'=>true,'paid'=>$paid]);
 header('Content-Type: text/html; charset=utf-8');header('Cache-Control: no-store');header('Referrer-Policy: no-referrer');
 $text=$paid?'Оплата подтверждена банком. Спасибо за заказ!':'Оплата пока не подтверждена. Если вы оплатили — обновите страницу позже или свяжитесь с продавцом. Не оплачивайте повторно.';
 $clear=$paid?'<script>try{localStorage.removeItem("mega73_cart_v2")}catch(e){}</script>':'';
 echo '<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Статус оплаты</title><body style="font:20px sans-serif;max-width:680px;margin:60px auto;padding:20px"><h1>Статус заказа</h1><p>'.htmlspecialchars($text,ENT_QUOTES,'UTF-8').'</p><a href="./">Вернуться на сайт</a>'.$clear.'</body></html>';
}catch(Throwable $e){error_log('Payment check failed');shop_reply(503,['error'=>'Не удалось проверить оплату у банка. Попробуйте позже. Повторно не оплачивайте.']);}
