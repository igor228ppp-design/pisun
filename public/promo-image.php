<?php
// Only four fixed official images; never accept a URL or filesystem path from a request.
const SHOP_ENTRY=true;require __DIR__.'/shop-lib.php';ini_set('display_errors','0');
$images=['tenderness'=>'IMG_3252.jpeg','classic-top'=>'IMG_3250.jpeg','any-roll'=>'IMG_3254.jpeg','dakota'=>'IMG_3311.jpeg'];
$id=$_GET['id']??'';if(!is_string($id)||!isset($images[$id])||!in_array($_SERVER['REQUEST_METHOD'],['GET','HEAD'],true)){http_response_code(404);exit;}
try{
 $dir=private_dir().'/official-promos';if(!is_dir($dir)&&!mkdir($dir,0700,true))throw new Exception('Cache unavailable');
 $file=$dir.'/'.$images[$id];$lock=fopen($file.'.lock','c');if(!$lock||!flock($lock,LOCK_EX))throw new Exception('Image locked');
 try{
  if(!is_file($file)){
   if(is_file($file.'.failed')&&filemtime($file.'.failed')>time()-60)throw new Exception('Retry later');
   $bytes=null;
   foreach(['https://mega-sushi-73.ru/wp-content/uploads/2026/11/','https://i1.wp.com/mega-sushi-73.ru/wp-content/uploads/2026/11/'] as $base){
    if(!function_exists('curl_init'))break;
    $body='';$ch=curl_init($base.$images[$id]);curl_setopt_array($ch,[CURLOPT_CONNECTTIMEOUT=>3,CURLOPT_TIMEOUT=>8,CURLOPT_FOLLOWLOCATION=>false,CURLOPT_SSL_VERIFYPEER=>true,CURLOPT_SSL_VERIFYHOST=>2,CURLOPT_PROTOCOLS=>CURLPROTO_HTTPS,CURLOPT_USERAGENT=>'MegaSushi73-OfficialImageCache/1.0',CURLOPT_WRITEFUNCTION=>function($ch,$chunk)use(&$body){if(strlen($body)+strlen($chunk)>8*1024*1024)return 0;$body.=$chunk;return strlen($chunk);}]);$ok=curl_exec($ch);$status=curl_getinfo($ch,CURLINFO_HTTP_CODE);curl_close($ch);
    $info=@getimagesizefromstring($body);if($ok!==false&&$status===200&&$info&&in_array($info['mime'],['image/jpeg','image/png','image/webp'],true)){$bytes=$body;break;}
   }
   if($bytes===null){touch($file.'.failed');throw new Exception('Official image unavailable');}
   $temp=tempnam($dir,'.image-');try{if(file_put_contents($temp,$bytes)===false||!chmod($temp,0600)||!rename($temp,$file))throw new Exception('Image save failed');}finally{if(is_file($temp))unlink($temp);}
   if(is_file($file.'.failed'))unlink($file.'.failed');
  }
 }finally{flock($lock,LOCK_UN);fclose($lock);}
 $info=@getimagesize($file);if(!$info||!in_array($info['mime'],['image/jpeg','image/png','image/webp'],true))throw new Exception('Invalid cached image');
 header('Content-Type: '.$info['mime']);header('X-Content-Type-Options: nosniff');header('Cache-Control: public, max-age=86400');header('Content-Length: '.filesize($file));if($_SERVER['REQUEST_METHOD']!=='HEAD')readfile($file);
}catch(Throwable $e){http_response_code(503);header('Cache-Control: no-store');header('Retry-After: 60');}
