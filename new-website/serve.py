"""Preview the website on this computer.

Run:   python3 serve.py
Open:  http://localhost:8000        Stop: Ctrl + C
(Not needed on real web hosting.)
"""
import functools
import http.server
import os
import sys

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
FOLDER = os.path.dirname(os.path.abspath(__file__))


class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")  # always show the newest files
        super().end_headers()


class Server(http.server.ThreadingHTTPServer):
    request_queue_size = 128  # the standard server drops files when a page asks for many


if __name__ == "__main__":
    server = Server(("127.0.0.1", PORT), functools.partial(Handler, directory=FOLDER))
    print(f"Open http://localhost:{PORT}  (Ctrl + C to stop)")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
