"""Local web interface for Friday.

Run `python3 web_server.py`, then open http://127.0.0.1:8000.
The server deliberately listens only on this computer.
"""

import json
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from core.router import process_command


WEB_DIR = Path(__file__).parent / "website"


class FridayWebHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(WEB_DIR), **kwargs)

    def do_GET(self):
        if self.path == "/api/status":
            self._send_json({"online": True, "name": "Friday"})
            return
        super().do_GET()

    def do_POST(self):
        if self.path != "/api/chat":
            self.send_error(HTTPStatus.NOT_FOUND, "Unknown endpoint")
            return

        try:
            content_length = int(self.headers.get("Content-Length", 0))
            payload = json.loads(self.rfile.read(content_length))
            message = str(payload.get("message", "")).strip()
            if not message:
                raise ValueError("Please enter a message for Friday.")

            replies = []

            def collect(speaker, text):
                if speaker == "Friday":
                    replies.append(str(text))

            process_command(message, message_callback=collect)
            reply = replies[-1] if replies else "I completed that request."
            self._send_json({"reply": reply})
        except (ValueError, json.JSONDecodeError) as error:
            self._send_json({"error": str(error)}, HTTPStatus.BAD_REQUEST)
        except Exception as error:  # Send a useful message without taking the server down.
            self._send_json({"error": f"Friday could not complete that request: {error}"}, HTTPStatus.INTERNAL_SERVER_ERROR)

    def _send_json(self, data, status=HTTPStatus.OK):
        encoded = json.dumps(data).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(encoded)))
        self.end_headers()
        self.wfile.write(encoded)

    def log_message(self, format, *args):
        print(f"[Friday Web] {format % args}")


if __name__ == "__main__":
    server = ThreadingHTTPServer(("127.0.0.1", 8000), FridayWebHandler)
    print("Friday is available at http://127.0.0.1:8000")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nFriday web server stopped.")
    finally:
        server.server_close()
