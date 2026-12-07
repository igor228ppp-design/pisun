<?php
if(!defined('SHOP_ENTRY')){http_response_code(404);exit;}
function shop_default_campaigns(){return [
 ['id'=>'tenderness','title'=>'Ролл «Нежность»','accent'=>'в подарок.','label'=>'Подарок к заказу','description'=>'Ваши любимые блюда — и ещё один приятный повод собраться за столом. При заказе от 900 ₽ дарим ролл «Нежность».','minOrder'=>900,'productId'=>'wp-198','image'=>'','buttonText'=>'Выбрать блюда','active'=>true,'featured'=>true,'tone'=>'plum','position'=>0],
 ['id'=>'any-roll','title'=>'Любой ролл','accent'=>'в подарок.','label'=>'Подарок к заказу','description'=>'Выберите любимый вкус. На фото — ролл «Филадельфия» из меню; выбранный подарок подтвердит оператор.','minOrder'=>1200,'productId'=>'wp-220','image'=>'','buttonText'=>'Выбрать подарок','active'=>true,'featured'=>false,'tone'=>'orange','position'=>1],
 ['id'=>'classic-top','title'=>'Классик Топ','accent'=>'в подарок.','label'=>'Подарок к заказу','description'=>'Ещё больше любимых роллов для вашего вечера.','minOrder'=>1500,'productId'=>'','image'=>'','buttonText'=>'Выбрать подарок','active'=>true,'featured'=>false,'tone'=>'green','position'=>2],
 ['id'=>'dakota','title'=>'Сет «Дакота»','accent'=>'в подарок.','label'=>'Подарок к заказу','description'=>'Когда собираетесь вместе — подарок к большому заказу.','minOrder'=>1500,'productId'=>'','image'=>'','buttonText'=>'Выбрать подарок','active'=>true,'featured'=>false,'tone'=>'plum','position'=>3],
];}
function shop_campaigns(){return locked_data('campaigns',function(&$data){return isset($data['items'])&&is_array($data['items'])?$data['items']:shop_default_campaigns();});}
function shop_campaign_image($item,$menu){if(!empty($item['productId'])){foreach($menu as $p)if(($p['id']??'')===$item['productId'])return $p['image']??'';return '';}return $item['image']??'';}
function shop_public_campaigns(){
 $menu=shop_menu();$items=[];foreach(shop_campaigns() as $c)if(!empty($c['active'])){$c['resolvedImage']=shop_campaign_image($c,$menu);$items[]=$c;}
 usort($items,function($a,$b){return ($a['position']??0)<=>($b['position']??0);});return $items;
}
function shop_save_campaign($b){
 $id=$b['id']??'';if(!is_string($id)||($id!==''&&!preg_match('/^[a-z0-9-]{1,64}$/D',$id)))throw new ShopError('Неверный идентификатор акции');
 if(!empty($b['delete'])){if($id==='')throw new ShopError('Выберите акцию');return locked_data('campaigns',function(&$data)use($id){$items=$data['items']??shop_default_campaigns();$found=false;foreach($items as $i=>$c)if($c['id']===$id){unset($items[$i]);$found=true;}if(!$found)throw new ShopError('Акция не найдена');$data['items']=array_values($items);return ['ok'=>true];});}
 $c=[];foreach(['title'=>180,'accent'=>180,'label'=>100,'description'=>3000,'buttonText'=>80] as $key=>$max){$value=$b[$key]??'';if(!is_string($value)||strlen($value)>$max*4)throw new ShopError('Проверьте текст акции');$c[$key]=trim($value);}if($c['title']===''||$c['description']==='')throw new ShopError('Введите название и описание акции');if($c['buttonText']==='')$c['buttonText']='Выбрать блюда';
 foreach(['active','featured'] as $key){if(!is_bool($b[$key]??null))throw new ShopError('Проверьте переключатели акции');$c[$key]=$b[$key];}
 foreach(['minOrder'=>1000000,'position'=>1000] as $key=>$max){if(!is_int($b[$key]??null)||$b[$key]<0||$b[$key]>$max)throw new ShopError('Проверьте минимальную сумму и порядок акции');$c[$key]=$b[$key];}
 $c['tone']=$b['tone']??'orange';if(!in_array($c['tone'],['orange','green','plum'],true))throw new ShopError('Выберите цвет карточки');
 $c['productId']=$b['productId']??'';$c['image']=$b['image']??'';if(!is_string($c['productId'])||!is_string($c['image']))throw new ShopError('Проверьте фото акции');
 if($c['productId']!==''){$found=false;foreach(shop_menu() as $p)if(($p['id']??'')===$c['productId']&&isset($p['price']))$found=true;if(!$found)throw new ShopError('Выберите существующее блюдо из меню');$c['image']='';}
 elseif($c['image']!==''&&(!preg_match('~^images/uploads/[a-f0-9]{32}\.(jpg|png|webp)$~D',$c['image'])||!is_file(__DIR__.'/'.$c['image'])))throw new ShopError('Загрузите фото кнопкой выбора файла');
 return locked_data('campaigns',function(&$data)use($id,$c){$items=$data['items']??shop_default_campaigns();if(count($items)>=40&&$id==='')throw new ShopError('Не более 40 акций. Удалите ненужные.');$next=$c;$next['id']=$id?:'offer-'.bin2hex(random_bytes(8));$found=$id==='';foreach($items as &$item){if($c['featured'])$item['featured']=false;if($item['id']===$id){$item=$next;$found=true;}}unset($item);if(!$found)throw new ShopError('Акция не найдена');if($id==='')$items[]=$next;$data['items']=array_values($items);return ['ok'=>true,'id'=>$next['id']];});
}
