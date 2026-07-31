"""
REST API backend server for Athena / Friday AI Desktop Voice Assistant.
Serves HTTP endpoints on port 5000 for web/React frontend integration.
"""

import json
import sys
import os
import psutil
from http.server import HTTPServer, BaseHTTPRequestHandler

# Ensure project directory is in python path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from core.router import route_command, parse_command
from ai.llm import get_installed_models


class AthenaRequestHandler(BaseHTTPRequestHandler):
    def log_message(self, format, *args):
        # Suppress verbose standard HTTP request logs to keep output clean
        pass

    def _send_cors_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Authorization")

    def do_OPTIONS(self):
        self.send_response(200)
        self._send_cors_headers()
        self.end_headers()

    def do_GET(self):
        if self.path == "/api/status":
            self.send_response(200)
            self._send_cors_headers()
            self.send_header("Content-Type", "application/json")
            self.end_headers()

            # Gather real system metrics using psutil
            cpu = round(psutil.cpu_percent(interval=0.1))
            ram = psutil.virtual_memory()
            battery = psutil.sensors_battery()

            battery_percent = round(battery.percent) if battery else 100
            charging = battery.power_plugged if battery else True
            ram_used = round((ram.total - ram.available) / (1024 ** 3), 1)
            ram_total = round(ram.total / (1024 ** 3), 1)

            response_data = {
                "status": "online",
                "name": "Athena/Friday Backend",
                "metrics": {
                    "cpu": cpu,
                    "ram": round(ram.percent),
                    "ramUsed": ram_used,
                    "ramTotal": ram_total,
                    "battery": battery_percent,
                    "charging": charging,
                    "cores": psutil.cpu_count(logical=True)
                }
            }
            self.wfile.write(json.dumps(response_data).encode("utf-8"))

        elif self.path == "/api/models":
            self.send_response(200)
            self._send_cors_headers()
            self.send_header("Content-Type", "application/json")
            self.end_headers()

            installed = get_installed_models()
            response_data = {
                "models": installed,
                "active": installed[0] if installed else "mistral:latest"
            }
            self.wfile.write(json.dumps(response_data).encode("utf-8"))

        else:
            self.send_response(404)
            self._send_cors_headers()
            self.end_headers()

    def do_POST(self):
        if self.path == "/api/command":
            content_length = int(self.headers.get("Content-Length", 0))
            body = self.rfile.read(content_length)
            model_name = None
            try:
                data = json.loads(body.decode("utf-8"))
                command_text = data.get("command", "")
                model_name = data.get("model", None)
            except Exception:
                command_text = ""

            if not command_text:
                reply = "I didn't receive any command."
            else:
                try:
                    command_name, extra_data = parse_command(command_text)
                    reply = route_command(command_name, extra_data, model_name=model_name)
                    if reply == "__EXIT__":
                        reply = "Going back to sleep. Say hello Friday when you need me."
                except Exception as err:
                    reply = f"Error processing command: {err}"

            self.send_response(200)
            self._send_cors_headers()
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps({"response": reply}).encode("utf-8"))
        else:
            self.send_response(404)
            self._send_cors_headers()
            self.end_headers()


def run_server(port=5000):
    server_address = ("", port)
    httpd = HTTPServer(server_address, AthenaRequestHandler)
    print(f"[Athena Backend] Serving HTTP API on http://localhost:{port}")
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\n[Athena Backend] Server stopped.")


if __name__ == "__main__":
    run_server()
