"""Local-only SMTP/TLS fixture. No real mail or external services."""
import os, socket, ssl, subprocess, tempfile, threading
from pathlib import Path
PHP=os.environ.get('PHP_BIN','php')
with tempfile.TemporaryDirectory(prefix='mega-smtp-') as d:
    key=f'{d}/key.pem'; cert=f'{d}/cert.pem'
    subprocess.run(['openssl','req','-x509','-newkey','rsa:2048','-nodes','-keyout',key,'-out',cert,'-days','1','-subj','/CN=localhost','-addext','subjectAltName=DNS:localhost'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,check=True)
    def run(mode,behavior='ok',trusted=True):
        server=socket.socket();server.bind(('127.0.0.1',0));server.listen(1);server.settimeout(10);port=server.getsockname()[1];captured=[];errors=[]
        def serve():
            conn=None
            try:
                conn,_=server.accept();conn.settimeout(6)
                ctx=ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER);ctx.load_cert_chain(cert,key)
                if mode=='ssl':conn=ctx.wrap_socket(conn,server_side=True)
                f=conn.makefile('rwb',buffering=0)
                def send(x):f.write((x+'\r\n').encode())
                def line():return f.readline().decode().rstrip('\r\n')
                send('220 local test SMTP');assert line().startswith('EHLO ');send('250-localhost');send('250 STARTTLS')
                if mode=='tls':
                    assert line()=='STARTTLS';send('220 ready');f.close();conn=ctx.wrap_socket(conn,server_side=True);f=conn.makefile('rwb',buffering=0)
                    assert line().startswith('EHLO ');send('250 localhost')
                assert line()=='AUTH LOGIN';send('334 VXNlcm5hbWU6');assert line()=='c2hvcEBleGFtcGxlLnRlc3Q=';send('334 UGFzc3dvcmQ6');assert line()=='dGVzdC1wYXNzd29yZA=='
                if behavior=='authfail':send('535 auth denied');return
                send('235 authenticated');assert line()=='MAIL FROM:<shop@example.test>';send('250 ok');assert line()=='RCPT TO:<orders@example.test>'
                if behavior=='reject':send('550 denied');return
                send('250 ok');assert line()=='DATA';send('354 go')
                while True:
                    row=line()
                    if row=='.':break
                    captured.append(row)
                if behavior=='drop':return
                send('250 queued');line()
            except ssl.SSLError:
                if trusted:errors.append('Unexpected TLS error')
            except Exception as e:errors.append(repr(e))
            finally:
                if conn:conn.close()
                server.close()
        t=threading.Thread(target=serve);t.start()
        args=[PHP]
        if trusted:args+=['-d',f'openssl.cafile={cert}']
        r=subprocess.run(args+['tests/smtp-client.php',str(port),mode],text=True,capture_output=True,timeout=15)
        t.join(10);assert not t.is_alive();assert not errors,errors;assert r.returncode==0,r.stderr
        if behavior=='ok' and trusted:
            assert r.stdout=='ACCEPTED',r.stdout
            assert any('multipart/alternative' in x for x in captured)
            assert not any('test-password' in x for x in captured)
        elif behavior=='drop':assert r.stdout.startswith('UNCERTAIN:'),r.stdout
        else:assert r.stdout.startswith('FAILED:'),r.stdout
        print('PASS SMTP',mode,behavior,'trusted' if trusted else 'untrusted certificate rejected')
    run('ssl');run('tls');run('tls','reject');run('ssl','authfail');run('tls','drop');run('ssl',trusted=False)
