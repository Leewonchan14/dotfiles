import { Application, getApplications, LocalStorage, open } from "@raycast/api";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { Target } from "./targets";

const VSCODE = "com.microsoft.VSCode";
const GENOFFICE = "com.genoffice.app";
const EGO_LITE = "com.citrolabs.ego.lite";

const STORAGE_KEY = "apps";
const DEFAULT_APPS = [VSCODE, GENOFFICE, EGO_LITE];
/** URL 을 열 수 없는 앱: URL 항목에서는 숨긴다 */
const FILES_ONLY = new Set([VSCODE, GENOFFICE]);

export const appId = (app: Application) => app.bundleId ?? app.path;

export async function loadAppIds(): Promise<string[]> {
  const saved = await LocalStorage.getItem<string>(STORAGE_KEY);
  return saved ? JSON.parse(saved) : DEFAULT_APPS;
}

export async function saveAppIds(ids: string[]) {
  await LocalStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
}

export async function loadInstalledApps(): Promise<Application[]> {
  const byId = new Map((await getApplications()).map((app) => [appId(app), app]));
  return [...byId.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export const canOpen = (app: Application, target: Target) => target.kind === "path" || !FILES_ONLY.has(appId(app));

/** app 이 없으면 macOS open 명령어처럼 기본 앱으로 연다 */
export async function openTarget(target: Target, app?: Application) {
  if (app?.bundleId === VSCODE && target.kind === "path" && target.position) {
    // 앱 안의 code 를 직접 쓴다. /usr/local/bin/code 는 Cursor 일 수 있다.
    const code = app.path + "/Contents/Resources/app/bin/code";
    await promisify(execFile)(code, ["-g", target.value + ":" + target.position]);
    return;
  }
  await open(target.value, app);
}
