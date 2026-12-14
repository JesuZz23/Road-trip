// Arma las dos apps en dist/:
//   dist/ella/  -> la app de ella: las paradas van cifradas con su código (AES-GCM + PBKDF2).
//   dist/el/    -> la app de él: inicio, mapa, itinerario y la lista de códigos.
// Uso: node build.mjs   (lee paradas.json; ese archivo NUNCA se publica)
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, rmSync } from "node:fs";
import { webcrypto as crypto, createHash } from "node:crypto";

const aqui = new URL(".", import.meta.url).pathname;
const raiz = aqui + "../";
const fuente = JSON.parse(readFileSync(aqui + "paradas.json", "utf8"));
const ITER = 60000;
const b64 = u => Buffer.from(u).toString("base64");
const normaliza = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z0-9]/g, "").toUpperCase();

// Revisiones: códigos únicos, días válidos.
const vistos = new Set();
for (const p of fuente.paradas) {
  const c = normaliza(p.codigo);
  if (!c) throw new Error(`Parada sin código: ${p.lugar}`);
  if (vistos.has(c)) throw new Error(`Código repetido: ${c}`);
  vistos.add(c);
  if (!fuente.dias.some(d => d.id === p.dia)) throw new Error(`Día desconocido "${p.dia}" en ${p.lugar}`);
}

async function cifra(codigo, obj) {
  const sal = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(normaliza(codigo)), "PBKDF2", false, ["deriveKey"]);
  const k = await crypto.subtle.deriveKey({ name: "PBKDF2", salt: sal, iterations: ITER, hash: "SHA-256" },
    base, { name: "AES-GCM", length: 256 }, false, ["encrypt"]);
  const datos = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, k, new TextEncoder().encode(JSON.stringify(obj)));
  return { sal: b64(sal), iv: b64(iv), datos: b64(new Uint8Array(datos)) };
}

const paradas = [];
for (const p of fuente.paradas) {
  paradas.push({ dia: p.dia, pista: p.pista, escena: p.escena || "", llegada: p.llegada || "pie", letras: normaliza(p.codigo).length, ...(await cifra(p.codigo, { lugar: p.lugar, texto: p.texto, mensaje: p.mensaje || "" })) });
}
if (fuente.dias.length !== 5) throw new Error("El mapa está hecho para 5 días exactamente");

// Códigos de rescate: SOS + 4 letras, estables mientras no cambien los códigos.
// Rescate k (k = 1..N) deja abiertas las paradas 0..k-1 y lleva el viaje a la parada k.
const LETRAS = "ABCDEFGHJKLMNPRSTUVWXYZ";
const todos = fuente.paradas.map(p => normaliza(p.codigo));
const rescates = [], codigosRescate = [];
for (let k = 1; k <= todos.length; k++) {
  const h = createHash("sha256").update(todos.join("|") + "#" + k).digest();
  const cod = "SOS" + Array.from(h.subarray(0, 4), b => LETRAS[b % LETRAS.length]).join("");
  codigosRescate.push(cod);
  rescates.push(await cifra(cod, { hasta: k, codigos: todos.slice(0, k) }));
}
if (new Set(codigosRescate).size !== codigosRescate.length) throw new Error("Códigos de rescate repetidos; cambia algún código");

// Códigos para abrir un día antes de su hora (6 letras, estables). En la app de ella solo va su huella SHA-256 con sal.
const codigosDia = fuente.dias.map((d, k) => {
  if (!d.abre) return "";
  if (isNaN(new Date(d.abre))) throw new Error(`Fecha "abre" inválida en ${d.nombre}`);
  // Código fijo en paradas.json: así no cambia aunque se cambien las pistas o códigos de las paradas.
  if (d.codigo) { const c = normaliza(d.codigo); if (!/^[A-Z]{6}$/.test(c)) throw new Error(`Código de día inválido en ${d.nombre}: ${d.codigo}`); return c; }
  const h = createHash("sha256").update(todos.join("|") + "#dia" + k).digest();
  return Array.from(h.subarray(0, 6), b => LETRAS[b % LETRAS.length]).join("");
});
const diasPublicos = fuente.dias.map((d, k) => {
  if (!d.abre) return { id: d.id, nombre: d.nombre };
  const sal = b64(crypto.getRandomValues(new Uint8Array(12)));
  return { id: d.id, nombre: d.nombre, abre: d.abre, sal, huella: createHash("sha256").update(sal + codigosDia[k]).digest("base64") };
});

const publico = { titulo: fuente.titulo, fechas: fuente.fechas, bienvenidaTitulo: fuente.bienvenidaTitulo, bienvenida: fuente.bienvenida,
  recompensa: fuente.recompensa, dias: diasPublicos, iteraciones: ITER, paradas, rescates };

// Versión para que el service worker renueve la caché en cada build.
const version = new Date().toISOString().replace(/\D/g, "").slice(0, 14);
const sw = archivos => `const CACHE = "v${version}";
const ARCHIVOS = ${JSON.stringify(archivos)};
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const mismo = new URL(e.request.url).origin === location.origin;
  // Propios: red primero (para ver cambios), caché si no hay señal. Externos (teselas, Leaflet): caché si ya se vieron.
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok && (mismo || r.type === "cors" || r.type === "opaque")) { const copia = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copia)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: mismo }).then(r => r || (mismo ? caches.match("./") : Response.error()))));
});
`;
const manifest = (nombre, corto, color) => JSON.stringify({
  name: nombre, short_name: corto, start_url: "./", scope: "./", display: "standalone",
  background_color: color, theme_color: color,
  icons: [{ src: "icon-180.png", sizes: "180x180", type: "image/png" }, { src: "icon-512.png", sizes: "512x512", type: "image/png" }],
}, null, 2);

rmSync(aqui + "dist", { recursive: true, force: true });

// ---- Ella ----
const dE = aqui + "dist/ella/";
mkdirSync(dE, { recursive: true });
const plantilla = readFileSync(aqui + "ella.html", "utf8");
if (!plantilla.includes("/*__DATOS__*/null")) throw new Error("ella.html no tiene el marcador /*__DATOS__*/null");
writeFileSync(dE + "index.html", plantilla.replace("/*__DATOS__*/null", JSON.stringify(publico)));
writeFileSync(dE + "manifest.webmanifest", manifest(fuente.titulo, fuente.titulo, "#f6efe6"));
writeFileSync(dE + "sw.js", sw(["./", "index.html", "manifest.webmanifest", "icon-180.png", "icon-512.png"]));
for (const f of ["icon-180.png", "icon-512.png"]) copyFileSync(aqui + "iconos/ella-" + f, dE + f);
// Avisos del día en calendario (los arma calendario/hacer.py); el menú de ella tiene "Activar avisos".
try { copyFileSync(aqui + "../calendario/avisos.ics", dE + "avisos.ics"); } catch {}

// ---- Él ----
const dL = aqui + "dist/el/";
mkdirSync(dL, { recursive: true });
const codigos = readFileSync(aqui + "codigos.html", "utf8").replace("/*__PARADAS__*/null",
  JSON.stringify({ dias: fuente.dias.map((d, k) => ({ ...d, codigoDia: codigosDia[k] })), rescates: codigosRescate, paradas: fuente.paradas.map(p => ({ dia: p.dia, codigo: normaliza(p.codigo), lugar: p.lugar, pista: p.pista, acertijo: p.acertijo || "", conMensaje: !!p.mensaje })) }));
copyFileSync(aqui + "inicio.html", dL + "index.html");
// mapa e itinerario: los mismos archivos de siempre, con el manifest y un enlace de regreso al inicio.
const extra = `<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icon-180.png">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Viaje">`;
const volver = `<a href="./" style="position:fixed;z-index:9999;left:calc(10px + env(safe-area-inset-left));bottom:calc(14px + env(safe-area-inset-bottom));background:#2b1d1f;color:#fff;font:600 14px -apple-system,system-ui,sans-serif;padding:10px 14px;border-radius:999px;text-decoration:none;box-shadow:0 4px 14px rgba(0,0,0,.25)">← Inicio</a>`;
writeFileSync(dL + "codigos.html", codigos.replace(/<\/body>(?![\s\S]*<\/body>)/, volver + "\n</body>"));
for (const f of ["mapa.html", "itinerario.html"]) {
  let s = readFileSync(raiz + f, "utf8");
  s = s.replace("</head>", extra + "\n</head>").replace(/<\/body>(?![\s\S]*<\/body>)/, volver + "\n</body>");
  writeFileSync(dL + f, s);
}
writeFileSync(dL + "manifest.webmanifest", manifest("Viaje", "Viaje", "#1e3a5f"));
writeFileSync(dL + "sw.js", sw(["./", "index.html", "mapa.html", "itinerario.html", "codigos.html", "manifest.webmanifest", "icon-180.png", "icon-512.png"]));
for (const f of ["icon-180.png", "icon-512.png"]) copyFileSync(aqui + "iconos/el-" + f, dL + f);

console.log(`Listo (v${version}): ${paradas.length} paradas cifradas en dist/ella, app de él en dist/el`);
