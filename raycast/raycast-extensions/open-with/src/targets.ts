import { existsSync } from "node:fs";
import { homedir } from "node:os";
import { isAbsolute } from "node:path";
import { fileURLToPath } from "node:url";

export type Target = { kind: "url"; value: string } | { kind: "path"; value: string; position?: string };

function fromFileUrl(value: string): string {
  if (!value.startsWith("file://")) return value;
  try {
    return fileURLToPath(value);
  } catch {
    return value;
  }
}

/** 클립보드 항목을 열 수 있는 대상으로 바꾼다. 열 수 없으면 undefined. */
export function parseTarget(content: { text?: string; file?: string }): Target | undefined {
  // Finder 등에서 파일 자체를 복사한 경우
  if (content.file) {
    const path = fromFileUrl(content.file);
    if (existsSync(path)) return { kind: "path", value: path };
  }

  // 텍스트로 복사한 경우: 첫 줄만 보고 앞뒤 공백과 따옴표를 뗀다
  const line = (content.text ?? "").trim().split(/\r?\n/)[0].replace(/^[\s"'`]+|[\s"'`]+$/g, "");
  if (/^https?:\/\/\S+$/i.test(line)) return { kind: "url", value: line };

  const path = fromFileUrl(line).replace(/^~(?=\/|$)/, homedir());
  if (!isAbsolute(path)) return undefined;
  if (existsSync(path)) return { kind: "path", value: path };

  // path:line 또는 path:line:column
  const match = path.match(/^(.+?):(\d+(?::\d+)?):?$/);
  if (match && existsSync(match[1])) return { kind: "path", value: match[1], position: match[2] };
  return undefined;
}
