"""Serve a dedicated archive-download preview. Run from any directory."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

class DownloadHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def do_GET(self):
        if self.path in ('/', '/index.html'):
            self.path = '/download.html'
        super().do_GET()

    def end_headers(self):
        if self.path.split('?')[0].endswith('.zip'):
            self.send_header('Content-Disposition', 'attachment; filename="web-design-atlas.zip"')
        super().end_headers()

if __name__ == '__main__':
    ThreadingHTTPServer(('0.0.0.0', 4200), DownloadHandler).serve_forever()
