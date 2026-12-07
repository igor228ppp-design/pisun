"""Isolated endpoint regression: owner isolation and private-field redaction."""
import hashlib,json,os,pathlib,subprocess,tempfile
root=pathlib.Path(__file__).resolve().parents[1]
php=str(root/'.local/php/php')
with tempfile.TemporaryDirectory() as d:
 p=pathlib.Path(d)
 rows={}
 for number,owner in [('ours','alice'),('theirs','bob')]:
  rows[number]={'number':number,'owner':hashlib.sha256(owner.encode()).hexdigest(),'items':[], 'total':700,'phone':'SECRET','address':'SECRET','requestId':'SECRET','fingerprint':'SECRET','emailNotification':{'secret':'SECRET'}}
 (p/'orders.json').write_text(json.dumps(rows))
 wrapper=p/'request.php'
 wrapper.write_text('<?php session_save_path('+json.dumps(d)+'); session_id("testbuyer"); session_start(); if($argv[1]!=="guest")$_SESSION["order_owner"]=$argv[1];else unset($_SESSION["order_owner"]);session_write_close();$_SERVER["REQUEST_METHOD"]="GET";$_GET["action"]="mine";require '+json.dumps(str(root/'public/order.php'))+';')
 for owner,expected in [('alice',['ours']),('bob',['theirs']),('guest',[])]:
  raw=subprocess.check_output([php,str(wrapper),owner],env={**os.environ,'SHOP_PRIVATE_DIR':d}).decode()
  data=json.loads(raw)
  assert [o['number'] for o in data['orders']]==expected,raw
  assert 'SECRET' not in raw and 'owner' not in raw and 'requestId' not in raw,raw
 assert json.loads((p/'orders.json').read_text())==rows
print('PASS: customer orders owner isolation, anonymous empty history, private field redaction, no mutation')
