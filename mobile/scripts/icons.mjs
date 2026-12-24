// Copia a la app los iconos de la marca. Uso, desde la carpeta raíz del proyecto: node mobile/scripts/icons.mjs
import { copyFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const from = path.join(root, "marca/logos/iconos");
const icons = {
  "ios/christigo-ios-claro-1024.png": "mobile/assets/icon.png",
  "ios/christigo-ios-oscuro-1024.png": "mobile/assets/icon-dark.png",
  "ios/christigo-ios-tintado-1024.png": "mobile/assets/icon-tinted.png",
  "android/christigo-android-frente-1024.png": "mobile/assets/android-icon-foreground.png",
  "android/christigo-android-monocromo-1024.png": "mobile/assets/android-icon-monochrome.png",
  "arranque/christigo-arranque-claro-1024.png": "mobile/assets/splash-icon.png",
  "arranque/christigo-arranque-oscuro-1024.png": "mobile/assets/splash-icon-dark.png",
  "aviso/christigo-aviso-96.png": "mobile/assets/notification-icon.png",
  "favicon/christigo-favicon-64.png": "mobile/assets/favicon.png",
  "favicon/christigo-favicon.svg": "public/icon.svg",
};
for (const [source, target] of Object.entries(icons)) copyFileSync(path.join(from, source), path.join(root, target));
