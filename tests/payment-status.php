<?php
// Regression: acquiring is no longer part of the runtime.
const SHOP_ENTRY=true;require __DIR__.'/../public/shop-lib.php';
if(function_exists('verify_payment')||function_exists('bank_request'))throw new Exception('Acquiring runtime must be removed');
$callback=file_get_contents(__DIR__.'/../public/alfa-callback.php');if(strpos($callback,'http_response_code(410)')===false)throw new Exception('Legacy callback must return 410');
$maintenance=file_get_contents(__DIR__.'/../public/maintenance.php');if(strpos($maintenance,'verify_payment')!==false)throw new Exception('Cron must not contact bank');
echo "PASS: no acquiring API, no bank reconciliation, legacy callback disabled\n";
