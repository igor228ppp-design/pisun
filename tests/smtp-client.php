<?php
const SHOP_ENTRY=true;require __DIR__.'/../public/shop-lib.php';
$s=['ORDER_EMAILS'=>'orders@example.test','MAIL_FROM'=>'shop@example.test','MAIL_MODE'=>'smtp','SMTP_HOST'=>'localhost','SMTP_PORT'=>$argv[1],'SMTP_ENCRYPTION'=>$argv[2],'SMTP_USER'=>'shop@example.test','SMTP_PASSWORD'=>'test-password'];
try{shop_mail_send_one($s,'orders@example.test',['subject'=>'Проверка SMTP — Мега Суши 73','html'=>'<h1>Заказ № 1</h1>','text'=>'Заказ № 1'],str_repeat('a',32));echo 'ACCEPTED';}catch(ShopMailError $e){echo ($e->uncertain?'UNCERTAIN:':'FAILED:').$e->getMessage();}
