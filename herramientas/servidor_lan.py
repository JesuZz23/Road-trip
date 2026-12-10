# Servidor HTTPS local para probar las apps en el celular (misma wifi).
# https://<ip>:8443/ella/  y  /el/ ; el certificado de la CA se baja por http://<ip>:8080/ca.crt
import http.server, ssl, threading, os, functools
AQUI = os.path.dirname(os.path.abspath(__file__))
DIST = os.path.join(AQUI, "..", "app", "dist")
CERTS = os.path.join(AQUI, "certs")

class SinCache(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

class SoloCA(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        datos = open(os.path.join(CERTS, "ca.crt"), "rb").read()
        self.send_response(200)
        self.send_header("Content-Type", "application/x-x509-ca-cert")
        self.send_header("Content-Disposition", "attachment; filename=viaje-ca.crt")
        self.send_header("Content-Length", str(len(datos)))
        self.end_headers()
        self.wfile.write(datos)

SinCache.extensions_map[".webmanifest"] = "application/manifest+json"
https = http.server.ThreadingHTTPServer(("0.0.0.0", 8443), functools.partial(SinCache, directory=DIST))
ctx = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
ctx.load_cert_chain(os.path.join(CERTS, "server.crt"), os.path.join(CERTS, "server.key"))
https.socket = ctx.wrap_socket(https.socket, server_side=True)
http_ca = http.server.ThreadingHTTPServer(("0.0.0.0", 8080), SoloCA)
threading.Thread(target=http_ca.serve_forever, daemon=True).start()
print("listo: https://192.168.1.14:8443/ella/  |  CA: http://192.168.1.14:8080/ca.crt", flush=True)
https.serve_forever()
