import functools
import http.server
import io
import os
import re

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "dist")


class Site(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def send_head(self):
        # Browsers request byte ranges when starting or seeking a media file.
        path = self.translate_path(self.path)
        if not path.endswith((".mp3", ".webm")) or not os.path.isfile(path):
            return super().send_head()
        size = os.path.getsize(path)
        start, end = 0, size - 1
        requested = re.fullmatch(r"bytes=(\d{0,16})-(\d{0,16})", self.headers.get("Range", ""))
        if requested and any(requested.groups()):
            first, last = requested.groups()
            if first:
                start = int(first)
                if last:
                    end = min(end, int(last))
            else:
                start = max(0, size - int(last))
            if start > end:
                self.send_response(416)
                self.send_header("Content-Range", f"bytes */{size}")
                self.send_header("Content-Length", "0")
                self.end_headers()
                return None
            self.send_response(206)
            self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
        else:
            self.send_response(200)
        self.send_header("Content-Type", self.guess_type(path))
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Content-Length", str(end - start + 1))
        self.end_headers()
        if self.command == "HEAD":
            return None
        with open(path, "rb") as track:
            track.seek(start)
            return io.BytesIO(track.read(end - start + 1))

    def send_error(self, code, message=None, explain=None):
        page = os.path.join(ROOT, "404.html")
        if code != 404 or not os.path.exists(page):
            return super().send_error(code, message, explain)
        with open(page, "rb") as f:
            body = f.read()
        self.send_response(404)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)


handler = functools.partial(Site, directory=ROOT)
http.server.ThreadingHTTPServer(("127.0.0.1", 3003), handler).serve_forever()
