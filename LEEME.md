# RoadTrip: cómo ponerlo en el servidor

La app ya viene lista en **`app/dist/`**: son archivos estáticos (HTML, JS, imágenes).
No hace falta Node, ni base de datos, ni compilar nada en el servidor.

```
app/dist/
├── ella/   → el juego (RoadTrip)
└── el/     → la app de acompañamiento (Viaje)
```

## Requisitos

- Cualquier servidor web de archivos estáticos (Caddy, nginx, Apache…).
- **HTTPS obligatorio.** Sin HTTPS el iPhone no permite el cifrado con el que se abren los
  candados ni instalar la app en la pantalla de inicio. Un certificado de Let's Encrypt sirve
  (Caddy lo saca solo).

## Instalar

```bash
git clone https://github.com/JesuZz23/Road-trip.git
```

Y apuntar el servidor web a la carpeta `Road-trip/app/dist`. Así quedan:

- `https://TU-DOMINIO/ella/`: el juego
- `https://TU-DOMINIO/el/`: la app de él

### Ejemplo con Caddy

```
TU-DOMINIO {
    root * /ruta/a/Road-trip/app/dist
    file_server
    @frescos path *.html */ */sw.js */manifest.webmanifest
    header @frescos Cache-Control "no-cache"
}
```

### Ejemplo con nginx

```nginx
server {
    server_name TU-DOMINIO;
    root /ruta/a/Road-trip/app/dist;
    location ~* (\.html|/|sw\.js|\.webmanifest)$ { add_header Cache-Control "no-cache"; }
    # + la configuración de HTTPS (certbot --nginx la agrega sola)
}
```

El `no-cache` en los HTML y en `sw.js` hace que los cambios nuevos lleguen al celular apenas
se recarga, sin quedarse con una versión vieja guardada.

## Actualizar

Cada vez que haya cambios nuevos en GitHub:

```bash
cd /ruta/a/Road-trip && git pull
```

No hay que reiniciar nada.
