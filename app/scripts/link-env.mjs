// Next.js reads .env from the app folder. Link the repo-root .env there for local dev and builds.
// On Vercel there is no root .env; env vars come from the project settings instead.
import { existsSync, lstatSync, symlinkSync } from "node:fs";

const target = "../.env";
if (existsSync(target) && !existsSync(".env") && !lstatExists(".env")) symlinkSync(target, ".env");

function lstatExists(path) {
  try {
    lstatSync(path);
    return true;
  } catch {
    return false;
  }
}
