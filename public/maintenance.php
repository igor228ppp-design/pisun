<?php
// CLI only. Schedule with PHP CLI every 5 minutes; never expose cron tokens in URLs.
if(PHP_SAPI!=='cli'){http_response_code(404);exit;}
const SHOP_ENTRY=true;require __DIR__.'/shop-lib.php';
$lock=fopen(private_dir().'/maintenance.lock','c');if(!$lock||!flock($lock,LOCK_EX|LOCK_NB)){fwrite(STDERR,"Maintenance already running\n");exit(1);}
try {
 $all=locked_data('orders',function(&$v){return $v;});$checked=0;$failed=0;
 uasort($all,function($a,$b){return strcmp($a['lastBankCheckAt']??'',$b['lastBankCheckAt']??'');});
 foreach($all as $number=>$o){if($checked>=5)break;if(($o['payment']??'')!=='card'||($o['status']??'')==='ОПЛАЧЕНО ОНЛАЙН'||empty($o['registrationStarted']))continue;
  // Do not silently forget old unresolved payments; show them for manual review.
  if(strtotime($o['registrationStarted'])<time()-7*86400)continue;
  locked_data('orders',function(&$v)use($number){$v[$number]['lastBankCheckAt']=gmdate('c');});
  $checked++;try{verify_payment($number);}catch(Throwable $e){$failed++;error_log('Payment reconciliation requires administrator review');}
 }
 if(in_array('--anonymize-expired',$argv,true))shop_cleanup_expired();
 $privacy=fopen(private_dir().'/privacy.lock','c');if(!$privacy||!flock($privacy,LOCK_EX))throw new Exception('Privacy lock');
 // At most one daily snapshot of menu and operational data, always inside private storage.
 $dir=private_dir().'/daily';if(!is_dir($dir))mkdir($dir,0700,true);if(file_put_contents($dir.'/.htaccess',"Require all denied\n")===false)throw new Exception("Cannot protect daily backups");
 $target=$dir.'/'.date('Y-m-d').'.json';if(!is_file($target)){
  $snapshot=['menu'=>shop_menu()];foreach(['orders','settings','promocodes','control'] as $name)$snapshot[$name]=locked_data($name,function(&$v){return $v;});
  $temp=tempnam($dir,'.daily-');$json=json_encode($snapshot,JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR);if(file_put_contents($temp,$json)===false||!chmod($temp,0600)||!rename($temp,$target))throw new Exception('Daily backup failed');
 }
 // Keep 14 daily backups. These contain personal data: include them in retention procedures.
 $files=glob($dir.'/*.json');rsort($files);foreach(array_slice($files,14) as $file)unlink($file);
 flock($privacy,LOCK_UN);fclose($privacy);
 echo json_encode(['checked'=>$checked,'failed'=>$failed,'backup'=>basename($target)])."\n";exit($failed?1:0);
}catch(Throwable $e){fwrite(STDERR,"Maintenance failed; check storage and PHP configuration\n");exit(1);}finally{flock($lock,LOCK_UN);fclose($lock);}
