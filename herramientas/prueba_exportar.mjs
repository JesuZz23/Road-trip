// Genera la imagen de "Guardar imagen" (sin fotos: corazones) y la guarda en un PNG. Uso: node prueba_exportar.mjs salida.png
import { chromium } from "playwright-core";
import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
const DIST = "/home/yisus/Documents/proyectos/mapa/app/dist/ella", PUERTO = 8795, salida = process.argv[2] || "exportar.png";
const srv = spawn("python3", ["-m", "http.server", String(PUERTO), "--bind", "127.0.0.1", "--directory", DIST], { stdio: "ignore" });
await new Promise(r => setTimeout(r, 700));
const nav = await chromium.launch({ executablePath: "/usr/bin/google-chrome", headless: true });
const ctx = await nav.newContext({ viewport: { width: 402, height: 874 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: "block" });
await ctx.addInitScript(() => { const r = {}, p = {}; for (let i = 0; i < 40; i++) r[i] = true; for (let d = 0; d < 10; d++) p[d] = true;
  localStorage.setItem("nuestroviaje-estado", JSON.stringify({ dia: 4, abiertas: {}, fotos: {}, rescatadas: r, piezas: p, diasAbiertos: { 1: 1, 2: 1, 3: 1, 4: 1 }, fin: true, visto: true }));
  sessionStorage.setItem("visto-titulo", "1"); });
const pag = await ctx.newPage(); const errores = []; pag.on("pageerror", e => errores.push(e.stack || e.message));
await pag.goto(`http://127.0.0.1:${PUERTO}/`); await pag.waitForTimeout(1200); if (await pag.$("#splash")) { await pag.click("#splash"); await pag.waitForTimeout(1500); }
const url = await pag.evaluate(() => new Promise(ok => { window.compartirArchivos = async ([f]) => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(f); }; exportar(); }));
writeFileSync(salida, Buffer.from(url.split(",")[1], "base64")); console.log("guardada", salida, "errores:", errores);
await nav.close(); srv.kill();
