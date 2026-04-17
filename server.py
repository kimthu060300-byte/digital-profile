#!/usr/bin/env python3
from http.server import HTTPServer, SimpleHTTPRequestHandler
import json
import urllib.request
import urllib.parse
from datetime import datetime
import sys
import os

# Telegram Bot Configuration
TELEGRAM_TOKEN = '8788580773:AAG0DrC5mV7Sp2tmKcMQTaZjrNLrNvwveYI'
TELEGRAM_CHAT_ID = '5542198336'
TELEGRAM_API_URL = f'https://api.telegram.org/bot{TELEGRAM_TOKEN}/sendMessage'

class MessageHandler(SimpleHTTPRequestHandler):
    def do_GET(self):
        """Phục vụ file tĩnh (HTML, CSS, JS)"""
        if self.path == '/':
            self.path = '/index.html'
        return super().do_GET()
    
    def do_POST(self):
        """Xử lý POST request"""
        if self.path == '/send-message':
            content_length = int(self.headers.get('Content-Length', 0))
            body = self.rfile.read(content_length)
            
            try:
                data = json.loads(body.decode('utf-8'))
                name = data.get('name', 'Không rõ')
                message = data.get('message', '')
                
                # Tạo tin nhắn cho Telegram (không dùng emoji để tránh lỗi encoding)
                text = f"""Tin nhắn mới từ Digital Profile

Tên: {name}
Lời nhắn: {message}

Thời gian: {datetime.now().strftime('%d/%m/%Y %H:%M:%S')}"""
                
                # Gửi tới Telegram
                payload = json.dumps({
                    'chat_id': TELEGRAM_CHAT_ID,
                    'text': text,
                    'parse_mode': 'HTML'
                }).encode('utf-8')
                
                print(f"📤 Payload: {payload.decode('utf-8')}")
                
                req = urllib.request.Request(
                    TELEGRAM_API_URL,
                    data=payload,
                    headers={'Content-Type': 'application/json'}
                )
                print(f"📍 API URL: {TELEGRAM_API_URL}")
                try:
                    with urllib.request.urlopen(req, timeout=5) as response:
                        result = json.loads(response.read().decode('utf-8'))
                        
                    if result.get('ok'):
                        response_data = {'success': True, 'message': 'Tin nhắn đã gửi thành công!'}
                        print(f"✅ Tin nhắn từ {name} đã gửi tới Telegram")
                    else:
                        response_data = {'success': False, 'error': result.get('description', 'Lỗi không xác định')}
                        print(f"❌ Lỗi: {result.get('description')}")
                except Exception as e:
                    response_data = {'success': False, 'error': str(e)}
                    print(f"❌ Lỗi kết nối Telegram: {str(e)}")
                
                # Trả response về client
                self.send_response(200)
                self.send_header('Content-Type', 'application/json')
                self.send_header('Access-Control-Allow-Origin', '*')
                self.end_headers()
                self.wfile.write(json.dumps(response_data).encode('utf-8'))
                
            except json.JSONDecodeError:
                self.send_response(400)
                self.send_header('Content-Type', 'application/json')
                self.send_header('Access-Control-Allow-Origin', '*')
                self.end_headers()
                self.wfile.write(json.dumps({'success': False, 'error': 'Dữ liệu không hợp lệ'}).encode('utf-8'))
        else:
            self.send_response(404)
            self.end_headers()
    
    def do_OPTIONS(self):
        """Xử lý CORS preflight request"""
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()
    
    def log_message(self, format, *args):
        """Tùy chỉnh log message"""
        if 'send-message' in args[0]:
            print(f"📨 Nhận request: {args[0]}")

def run_server(port=8000):
    """Chạy server"""
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    server_address = ('', port)
    httpd = HTTPServer(server_address, MessageHandler)
    print(f"\n🚀 Python Server started at http://localhost:{port}")
    print(f"📝 Open: http://localhost:{port}/index.html")
    print(f"🛑 To stop server, press Ctrl+C\n")
    
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\n\n⛔ Server stopped!")
        sys.exit(0)

if __name__ == '__main__':
    run_server(8000)
