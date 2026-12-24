// 웹 주소를 등록한 앱(Notion, Slack 등)이 있으면 그 앱으로, 없으면 기본 브라우저로 연다.
// 앱은 macOS가 고르므로 앱별 규칙이 없다. 사용법: open-link [-v] URL...
import AppKit

var args = Array(CommandLine.arguments.dropFirst())
let verbose = args.first == "-v"
if verbose { args.removeFirst() }

var failed = false
let group = DispatchGroup()

func fail(_ message: String) {
  failed = true
  FileHandle.standardError.write(Data("open-link: \(message)\n".utf8))
}

// 이 도구는 백그라운드 프로세스라 직접 열면 창이 앞으로 나오지 않는다. open 명령은 앞으로 가져온다.
func runOpen(_ arguments: [String]) {
  let process = Process()
  process.executableURL = URL(fileURLWithPath: "/usr/bin/open")
  process.arguments = arguments
  do { try process.run() } catch { return fail(error.localizedDescription) }
  process.waitUntilExit()
  if process.terminationStatus != 0 { failed = true }
}

for arg in args {
  guard let url = URL(string: arg), url.scheme == "http" || url.scheme == "https" else {
    fail("웹 주소가 아닙니다: \(arg)")
    continue
  }
  group.enter()
  let appOnly = NSWorkspace.OpenConfiguration()
  appOnly.requiresUniversalLinks = true
  appOnly.promptsUserIfNeeded = false // 받는 앱이 없을 때 "응용 프로그램이 없습니다" 알림을 띄우지 않는다
  NSWorkspace.shared.open(url, configuration: appOnly) { app, error in
    DispatchQueue.main.async {
      if error == nil {
        if let id = app?.bundleIdentifier { runOpen(["-b", id]) }
      } else {
        runOpen([url.absoluteString]) // 한글 도메인은 xn-- 형태로 바꿔 넘긴다
      }
      if verbose { print("\(error == nil ? app?.bundleIdentifier ?? "?" : "browser")\t\(arg)") }
      group.leave()
    }
  }
}
group.notify(queue: .main) { exit(failed ? 1 : 0) }
DispatchQueue.main.asyncAfter(deadline: .now() + 15) { exit(1) }
dispatchMain()
