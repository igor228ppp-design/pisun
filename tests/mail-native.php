<?php
// Run only with a local capturing sendmail_path, never a real MTA.
if(!getenv('MEGA_MAIL_CAPTURE_TEST'))throw new Exception('Capturing sendmail fixture required');
const SHOP_ENTRY=true;require __DIR__.'/../public/shop-lib.php';
shop_mail_send_one(['ORDER_EMAILS'=>'orders@example.test','MAIL_FROM'=>'shop@example.test','MAIL_MODE'=>'auto'],'orders@example.test',['subject'=>'Тест PHP mail()','html'=>'<h1>Заказ № 1</h1>','text'=>'Заказ № 1'],str_repeat('b',32));echo "PASS: native mail() accepted via local capture fixture\n";
