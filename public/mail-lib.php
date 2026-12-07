<?php
if(!defined('SHOP_ENTRY')){http_response_code(404);exit;}
class ShopMailError extends Exception {public $uncertain;function __construct($message,$uncertain=false){parent::__construct($message);$this->uncertain=$uncertain;}}
function shop_mail_addresses($value){
 if(!is_string($value)||strlen($value)>1500||preg_match('/[\r\n\x00]/',$value))throw new ShopError('Проверьте email для приёма заказов');
 $out=[];foreach(explode(',',$value) as $v){$v=trim($v);if($v==='')continue;if(!filter_var($v,FILTER_VALIDATE_EMAIL)||preg_match('/[^\x21-\x7e]|[<>]/',$v))throw new ShopError('Некорректный адрес электронной почты');$out[]=strtolower($v);}
 $out=array_values(array_unique($out));if(count($out)>5)throw new ShopError('Не более 5 адресов для заказов');return $out;
}
function shop_mail_validate($b){
 $r=[];foreach(['ORDER_EMAILS','MAIL_FROM','MAIL_MODE','SMTP_HOST','SMTP_PORT','SMTP_USER','SMTP_PASSWORD','SMTP_ENCRYPTION'] as $k){if(!isset($b[$k]))continue;if(!is_string($b[$k])||strlen($b[$k])>1500||preg_match('/[\r\n\x00]/',$b[$k]))throw new ShopError('Проверьте настройки почты');$r[$k]=$k==='SMTP_PASSWORD'?$b[$k]:trim($b[$k]);}
 if(isset($r['ORDER_EMAILS']))$r['ORDER_EMAILS']=implode(', ',shop_mail_addresses($r['ORDER_EMAILS']));
 if(!empty($r['MAIL_FROM'])&&count(shop_mail_addresses($r['MAIL_FROM']))!==1)throw new ShopError('Укажите один email отправителя');
 if(isset($r['MAIL_MODE'])&&!in_array($r['MAIL_MODE'],['auto','smtp','mail'],true))throw new ShopError('Выберите способ отправки почты');
 if(!empty($r['SMTP_HOST'])&&(!preg_match('/^[a-zA-Z0-9](?:[a-zA-Z0-9.-]*[a-zA-Z0-9])?$/D',$r['SMTP_HOST'])||strlen($r['SMTP_HOST'])>253))throw new ShopError('SMTP-хост — имя сервера без протокола и пути');
 if(isset($r['SMTP_PORT'])&&(!ctype_digit($r['SMTP_PORT'])||(int)$r['SMTP_PORT']<1||(int)$r['SMTP_PORT']>65535))throw new ShopError('SMTP-порт: от 1 до 65535');
 if(isset($r['SMTP_ENCRYPTION'])&&!in_array($r['SMTP_ENCRYPTION'],['ssl','tls'],true))throw new ShopError('Выберите SSL или STARTTLS');
 return $r;
}
function shop_mail_config($s){
 $to=shop_mail_addresses($s['ORDER_EMAILS']??'');$from=$s['MAIL_FROM']??'';
 if(!$to)throw new ShopMailError('Email для приёма заказов не настроен');
 if(count(shop_mail_addresses($from))!==1)throw new ShopMailError('Не настроен email отправителя');
 $mode=$s['MAIL_MODE']??'auto';$smtp=$mode==='smtp'||($mode==='auto'&&!empty($s['SMTP_HOST']));
 if($smtp&&(empty($s['SMTP_HOST'])||empty($s['SMTP_PORT'])))throw new ShopMailError('Заполните SMTP-хост и порт');
 shop_mail_validate($s);
 return ['to'=>$to,'from'=>$from,'smtp'=>$smtp];
}
function shop_mail_payment($payment){return $payment==='receipt_card'?'Картой при получении':($payment==='receipt_transfer'?'Переводом при получении':'Наличными при получении');}
function shop_order_letter($o){
 $e=function($s){return htmlspecialchars((string)$s,ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8');};$money=function($v){return number_format((float)$v,0,',',' ').' ₽';};
 $time=(new DateTimeImmutable($o['createdAt']))->setTimezone(new DateTimeZone('Europe/Samara'))->format('d.m.Y H:i');
 $title='Новый заказ #'.$o['number'].' на сумму '.$money($o['total']).' — Мега Суши 73';
 $details=['Оформлен (Ульяновск, UTC+4)'=>$time,'Получение'=>$o['method']==='pickup'?'Самовывоз':'Доставка','Желаемое время'=>$o['time']??'asap','Адрес'=>$o['method']==='pickup'?($o['consent']['operator']['pickupAddress']??shop_config()['address']):$o['address'],'Имя'=>$o['name'],'Телефон'=>$o['phone'],'Комментарий'=>$o['comment']?:'—','Оплата'=>shop_mail_payment($o['payment'])];
 if($details['Желаемое время']==='asap')$details['Желаемое время']='Как можно скорее';
 $html='<!doctype html><html lang="ru"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width"></head><body style="margin:0;background:#f4ede3;color:#191814;font:15px Arial,sans-serif"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px"><table role="presentation" width="100%" style="max-width:660px;background:#fffaf1;border-radius:20px;overflow:hidden" cellpadding="24" cellspacing="0"><tr><td style="background:#800020;color:#fffaf1"><p style="margin:0 0 12px;font-size:12px;letter-spacing:2px">МЕГА СУШИ 73 · НОВЫЙ ЗАКАЗ</p><h1 style="font-size:25px;margin:0">Заказ #'.$e($o['number']).'</h1><p style="margin-bottom:0;font-size:22px">'.$e($money($o['total'])).'</p></td></tr><tr><td><h2 style="font-size:19px;color:#800020">Информация о заказе</h2><table width="100%" cellpadding="7" cellspacing="0" style="font-size:14px">';
 $text=$title."\n\n";
 foreach($details as $k=>$v){$value=nl2br($e($v));if($k==='Телефон')$value='<a href="tel:'.$e('+'.preg_replace('/^8(?=\d{10}$)/','7',preg_replace('/\D/','',$v))).'" style="color:#800020">'.$e($v).'</a>';$html.='<tr><td style="color:#776c63;vertical-align:top;width:38%">'.$e($k).'</td><td style="overflow-wrap:anywhere">'.$value.'</td></tr>';$text.=$k.': '.$v."\n";}
 $html.='</table><h2 style="font-size:19px;color:#800020;margin-top:28px">Состав заказа</h2><table width="100%" cellpadding="9" cellspacing="0" style="border-collapse:collapse;font-size:13px"><tr style="background:#f2e7d8"><th align="left">Блюдо</th><th>Кол-во</th><th align="right">Цена</th><th align="right">Сумма</th></tr>';$text.="\nСостав заказа:\n";
 foreach($o['items'] as $p){$name=$p['name'].(!empty($p['size'])?' · '.$p['size']:'');$html.='<tr><td style="border-bottom:1px solid #eee">'.$e($name).'</td><td align="center">'.$e($p['qty']).'</td><td align="right">'.$e($money($p['price'])).'</td><td align="right">'.$e($money($p['price']*$p['qty'])).'</td></tr>';$text.=$name.' × '.$p['qty'].' · '.$money($p['price']).' = '.$money($p['price']*$p['qty'])."\n";}
 foreach(['Товары'=>$o['subtotal']??$o['total'],'Скидка'.(!empty($o['promo'])?' ('.$o['promo'].')':'')=>-($o['discount']??0),'Доставка'=>$o['deliveryFee']??0,'Итого'=>$o['total']] as $label=>$value){$html.='<tr><td colspan="3" style="padding-top:12px"><strong>'.$e($label).'</strong></td><td align="right"><strong>'.$e($money($value)).'</strong></td></tr>';$text.=$label.': '.$money($value)."\n";}
 $html.='</table><p style="margin-top:28px;font-size:12px;color:#776c63">Письмо для сотрудников магазина. Не пересылайте персональные данные посторонним. Оплата — только при получении.</p></td></tr></table></td></tr></table></body></html>';
 return ['subject'=>$title,'html'=>$html,'text'=>$text];
}
function shop_mail_header($value){
 // RFC 2047 encoded words limited to 75 chars, without requiring mbstring.
 $words=[];$part='';foreach(preg_split('//u',$value,-1,PREG_SPLIT_NO_EMPTY) as $char){if(strlen($part.$char)>42){$words[]='=?UTF-8?B?'.base64_encode($part).'?=';$part='';}$part.=$char;}if($part!=='')$words[]='=?UTF-8?B?'.base64_encode($part).'?=';return implode("\r\n ",$words);
}
function shop_mail_mime($from,$to,$letter,$id){
 foreach([$from,$to] as $v)if(count(shop_mail_addresses($v))!==1)throw new ShopMailError('Некорректный email');
 $boundary='mega73_'.bin2hex(random_bytes(15));$domain=substr(strrchr($from,'@'),1);
 $subject=shop_mail_header($letter['subject']);
 $headers=['Date: '.date(DATE_RFC2822),'From: =?UTF-8?B?'.base64_encode('Мега Суши 73').'?= <'.$from.'>','Reply-To: '.$from,'Message-ID: <'.$id.'@'.$domain.'>','MIME-Version: 1.0','Content-Type: multipart/alternative; boundary="'.$boundary.'"'];
 $body='';foreach(['plain'=>'text','html'=>'html'] as $mime=>$key)$body.='--'.$boundary."\r\nContent-Type: text/".$mime."; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n".chunk_split(base64_encode($letter[$key]),76,"\r\n");$body.='--'.$boundary."--\r\n";
 return ['subject'=>$subject,'headers'=>implode("\r\n",$headers),'body'=>$body,'wire'=>'To: <'.$to.">\r\nSubject: ".$subject."\r\n".implode("\r\n",$headers)."\r\n\r\n".$body];
}
function shop_smtp_send($s,$from,$to,$wire){
 $stage='connect';$socket=null;$deadline=microtime(true)+7;
 $expect=function($codes)use(&$socket,&$stage,$deadline){$last='';for($i=0;$i<100;$i++){if(microtime(true)>$deadline)throw new ShopMailError('SMTP: превышено время ожидания',$stage==='data_result');$line=fgets($socket,2048);if($line===false)throw new ShopMailError('SMTP: соединение прервано',$stage==='data_result');$last=$line;if(preg_match('/^\d{3} /',$line))break;}if(!preg_match('/^(\d{3}) /',$last,$m)||!in_array((int)$m[1],$codes,true))throw new ShopMailError('SMTP: сервер отклонил этап '.$stage.' (код '.(isset($m[1])?$m[1]:'нет').')');};
 $write=function($data)use(&$socket,&$stage){while($data!==''){$n=fwrite($socket,$data);if(!$n)throw new ShopMailError('SMTP: ошибка передачи',$stage==='data_result');$data=substr($data,$n);}};
 $cmd=function($command,$codes,$name)use(&$stage,$write,$expect){$stage=$name;$write($command."\r\n");$expect($codes);};
 try{
  $encryption=$s['SMTP_ENCRYPTION']??'tls';$host=$s['SMTP_HOST'];$port=(int)$s['SMTP_PORT'];
  $context=stream_context_create(['ssl'=>['verify_peer'=>true,'verify_peer_name'=>true,'allow_self_signed'=>false,'peer_name'=>$host,'SNI_enabled'=>true]]);
  $socket=@stream_socket_client(($encryption==='ssl'?'ssl':'tcp').'://'.$host.':'.$port,$errno,$errstr,3,STREAM_CLIENT_CONNECT,$context);if(!$socket)throw new ShopMailError('SMTP: не удалось подключиться. Проверьте хост, порт и сертификат');stream_set_timeout($socket,2);
  $expect([220]);$cmd('EHLO '.substr(strrchr($from,'@'),1),[250],'EHLO');
  if($encryption==='tls'){$cmd('STARTTLS',[220],'STARTTLS');if(!@stream_socket_enable_crypto($socket,true,STREAM_CRYPTO_METHOD_TLS_CLIENT))throw new ShopMailError('SMTP: не удалось включить TLS');$cmd('EHLO '.substr(strrchr($from,'@'),1),[250],'EHLO');}
  if(!empty($s['SMTP_USER'])){$cmd('AUTH LOGIN',[334],'AUTH');$cmd(base64_encode($s['SMTP_USER']),[334],'AUTH');$cmd(base64_encode($s['SMTP_PASSWORD']??''),[235],'AUTH');}
  $cmd('MAIL FROM:<'.$from.'>',[250],'MAIL FROM');$cmd('RCPT TO:<'.$to.'>',[250,251],'RCPT TO');$cmd('DATA',[354],'DATA');
  // Once DATA has been transmitted, a missing final response is ambiguous: no blind automatic retry.
  $stage='data_result';$write(preg_replace('/^\./m','..',rtrim($wire,"\r\n"))."\r\n.\r\n");$expect([250]);
  // 250 already acknowledges acceptance; QUIT failure must not mark this message failed.
  @fwrite($socket,"QUIT\r\n");
 }finally{if(is_resource($socket))fclose($socket);}
}
function shop_mail_send_one($s,$to,$letter,$id,$transport=null){
 $config=shop_mail_config($s);$mime=shop_mail_mime($config['from'],$to,$letter,$id);
 if($transport){$transport($s,$to,$mime);return;}
 if($config['smtp'])shop_smtp_send($s,$config['from'],$to,$mime['wire']);
 elseif(!function_exists('mail')||!@mail($to,$mime['subject'],$mime['body'],$mime['headers']))throw new ShopMailError('PHP mail() не принял письмо. Проверьте почту хостинга или настройте SMTP');
}
function shop_email_order($number,$manual=false,$transport=null){
 if(!preg_match('/^[a-zA-Z0-9-]{1,80}$/D',$number))throw new ShopError('Неверный номер заказа');
 $lock=fopen(private_dir().'/email-'.$number.'.lock','c');if(!$lock||!flock($lock,LOCK_EX|LOCK_NB))throw new ShopError('Письмо уже отправляется. Обновите заказы.');
 try{
  $o=locked_data('orders',function(&$v)use($number){return $v[$number]??null;});if(!$o)throw new ShopError('Заказ не найден');if(!empty($o['anonymizedAt']))throw new ShopError('Контакты обезличены — повторная отправка запрещена');
  // Idempotent checkout retries never trigger a second email attempt.
  if(!$manual&&!empty($o['emailNotification'])&&($o['emailNotification']['state']??'')!=='pending')return $o['emailNotification'];
  $s=shop_settings();$results=[];
  try{$cfg=shop_mail_config($s);}catch(Throwable $e){$result=['state'=>'not_configured','at'=>gmdate('c'),'message'=>'Проверьте адреса получателей, отправителя и настройки почты'];shop_email_log($number,$result);return $result;}
  $previous=$o['emailNotification']['recipients']??[];if($manual&&($o['emailNotification']['state']??'')==='accepted')$previous=[];$results=array_intersect_key($previous,array_flip($cfg['to']));$letter=shop_order_letter($o);
  foreach($cfg['to'] as $to){
   // Keep successful recipients on manual retry, avoiding duplicates on partial failure.
   if(($previous[$to]['state']??'')==='accepted'){$results[$to]=$previous[$to];continue;}
   $entry=['state'=>'sending','at'=>gmdate('c'),'id'=>bin2hex(random_bytes(16))];$results[$to]=$entry;
   shop_email_log($number,['state'=>'sending','at'=>gmdate('c'),'recipients'=>$results],false);
   try{shop_mail_send_one($s,$to,$letter,$entry['id'],$transport);$entry['state']='accepted';$entry['message']='Почтовый сервер принял письмо. Доставка во входящие не подтверждена.';}
   catch(Throwable $e){$entry['state']=$e instanceof ShopMailError&&$e->uncertain?'uncertain':'failed';$entry['message']=$e instanceof ShopMailError?$e->getMessage():'Не удалось отправить письмо. Проверьте настройки почты';}
   $entry['at']=gmdate('c');$results[$to]=$entry;
   shop_email_log($number,['state'=>'sending','at'=>gmdate('c'),'recipients'=>$results],false);
  }
  $states=array_column($results,'state');$state=count(array_filter($states,function($v){return $v==='accepted';}))===count($states)?'accepted':(in_array('uncertain',$states,true)?'uncertain':(in_array('accepted',$states,true)?'partial':'failed'));
  $result=['state'=>$state,'at'=>gmdate('c'),'recipients'=>$results];shop_email_log($number,$result);return $result;
 }finally{flock($lock,LOCK_UN);fclose($lock);}
}
function shop_email_log($number,$result,$history=true){locked_data('orders',function(&$v)use($number,$result,$history){$v[$number]['emailNotification']=$result;if($history){$v[$number]['emailHistory'][]=$result;$v[$number]['emailHistory']=array_slice($v[$number]['emailHistory'],-30);}});}
