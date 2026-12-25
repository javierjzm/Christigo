// node render.mjs            -> ../anuncio-40s.mp4 y ../portada.jpg
// Con otro nombre o lema, sin tocar index.html:
// node render.mjs '{"nombre":"Otro","lema":"Otro lema.","logo":""}'
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { writeFileSync, rmSync } from "node:fs";
const aqui = dirname(fileURLToPath(import.meta.url)), salida = join(aqui, "..", "anuncio-40s.mp4");
const corre = (orden, datos) => { const r = spawnSync(orden, datos, { cwd: aqui, stdio: "inherit", shell: process.platform === "win32" && orden === "npx" }); if (r.status) process.exit(r.status); };
const extra = [];
if (process.argv[2]) { writeFileSync(join(aqui, "variables.tmp.json"), process.argv[2]); extra.push("--variables-file", "variables.tmp.json"); }
corre("npx", ["--yes", "hyperframes@0.10.69", "render", "-o", "crudo.tmp.mp4", "--fps", "30", "--quality", "high", "--video-frame-format", "png", ...extra]);
// Sonido a -14 LUFS con techo de -1,5 dB e imagen sin recomprimir.
corre("ffmpeg", ["-v", "error", "-y", "-i", "crudo.tmp.mp4", "-map", "0:v", "-map", "0:a", "-c:v", "copy", "-af", "volume=3.4dB,alimiter=limit=0.8:attack=3:release=60:level=false", "-ar", "48000", "-c:a", "aac", "-b:a", "256k", "-t", "40", "-movflags", "+faststart", salida]);
corre("ffmpeg", ["-v", "error", "-y", "-ss", "36", "-i", salida, "-frames:v", "1", "-vf", "scale=in_color_matrix=bt709:in_range=tv:out_color_matrix=bt601:out_range=pc,format=yuvj444p", "-q:v", "2", join(aqui, "..", "portada.jpg")]);
rmSync(join(aqui, "crudo.tmp.mp4"), { force: true }); rmSync(join(aqui, "variables.tmp.json"), { force: true });
