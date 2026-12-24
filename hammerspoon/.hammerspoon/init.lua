-- ─────────────────────────────────────────────
-- Hammerspoon 설정
-- ─────────────────────────────────────────────

-- ─────────────────────────────────────────────
-- 핫키: Cmd + Option + V
-- 클립보드 이미지를 temp 디렉토리에 저장하고 절대경로 복사
-- ─────────────────────────────────────────────
hs.hotkey.bind({"cmd", "alt"}, "v", function()
  local img = hs.pasteboard.readImage()
  if not img then
    hs.alert.show("⚠️ 클립보드에 이미지가 없습니다")
    return
  end

  -- 파일명 생성: clipboard-YYYYMMDD-HHMMSS.png
  local filename = os.date("clipboard-%Y%m%d-%H%M%S") .. ".png"

  -- ~/Downloads 에 저장 (Pi analyze_image 호환)
  local clipDir = os.getenv("HOME") .. "/Downloads/pi-clipboard"
  os.execute("mkdir -p " .. clipDir)
  local path = clipDir .. "/" .. filename
  img:saveToFile(path)

  -- 클립보드에 절대 경로 복사
  hs.pasteboard.setContents(path)

  hs.alert.show("✅ " .. path)
end)

-- ─────────────────────────────────────────────
-- 핫키: Shift + Option + E
-- 포커스된 창을 OCR하고 Ghostty 새 창의 nvim으로 열기
-- 빠르게 열기 위해 OCR 서버를 미리 띄워 두고, 캡처와 동시에 nvim을 띄운다.
-- 먼저 뜬 nvim(ocr_wait.lua)은 응답 파일이 생기면 결과를 연다.
-- ─────────────────────────────────────────────
local ocrDir = hs.configdir .. "/ocr-nvim"
local ocrServer, ocrBuffer = nil, ""
local ocrReplyPath = nil -- 처리 중인 요청의 응답 파일. nil이면 쉬는 중
local ocrTimeout, ocrCapture, ocrOpen = nil, nil, nil

-- nvim에 응답을 넘긴다. 쓰는 도중에 읽히지 않도록 다 쓴 뒤 이름을 바꾼다
local function ocrFinish(line)
  if not ocrReplyPath then return end
  if ocrTimeout then ocrTimeout:stop() end
  local path = ocrReplyPath
  ocrReplyPath, ocrTimeout = nil, nil
  local f = io.open(path .. ".tmp", "w")
  if not f then
    hs.alert.show("❌ OCR 결과를 전달하지 못했습니다")
    return
  end
  f:write(line)
  f:close()
  os.rename(path .. ".tmp", path)
end

local function ocrFail(message)
  print("ocr-nvim 오류: " .. message)
  ocrFinish(hs.json.encode({ status = "error", message = message }))
end

local function ocrStartServer()
  if ocrServer and ocrServer:isRunning() then return true end
  ocrBuffer = ""
  local task
  task = hs.task.new(os.getenv("HOME") .. "/.local/bin/uv", function(code)
    if ocrServer ~= task then return end
    ocrServer = nil
    print("ocr-nvim 서버 종료: " .. tostring(code))
    ocrFail("OCR 서버가 종료되었습니다")
  end, function(_, out, err)
    if err and err ~= "" then print("ocr-nvim: " .. err) end
    ocrBuffer = ocrBuffer .. (out or "")
    while true do
      local line, rest = ocrBuffer:match("^([^\n]*)\n(.*)$")
      if not line then break end
      ocrBuffer = rest
      ocrFinish(line)
    end
    return true
  end, {
    "run", "--quiet", "--python", "3.12", "--script",
    ocrDir .. "/ocr_layout.py", "--serve",
  })
  if not task or not task:start() then return false end
  ocrServer = task
  return true
end

hs.hotkey.bind({"shift", "alt"}, "e", function()
  if ocrReplyPath then return end

  -- 화면 기록 권한이 없으면 창 내용이 찍히지 않는다
  if not hs.screenRecordingState(true) then
    hs.alert.show("⚠️ Hammerspoon에 화면 기록 권한을 허용한 뒤 다시 실행하세요")
    return
  end
  -- 포커스된 창을 알아내려면 손쉬운 사용 권한이 필요하다
  if not hs.accessibilityState(true) then
    hs.alert.show("⚠️ Hammerspoon에 손쉬운 사용 권한을 허용하세요")
    return
  end
  local win = hs.window.focusedWindow()
  local id = win and win:id()
  if not id then
    hs.alert.show("⚠️ 포커스된 창이 없습니다")
    return
  end
  if not ocrStartServer() then
    hs.alert.show("❌ OCR 서버를 실행할 수 없습니다")
    return
  end

  local base = hs.fs.temporaryDirectory() .. "/ocr-nvim-" .. hs.host.uuid()
  local shot = base .. ".tiff" -- PNG보다 저장이 빠르다
  ocrReplyPath = base .. ".json"

  ocrCapture = hs.task.new("/usr/sbin/screencapture", function()
    if not hs.fs.attributes(shot) then
      ocrFail("창을 캡처하지 못했습니다")
    elseif not ocrServer then
      os.remove(shot)
      ocrFail("OCR 서버가 종료되었습니다. 다시 실행해 주세요")
    else
      -- 응답이 없으면 서버를 끝낸다. 실패는 서버 종료 콜백이 알린다
      ocrTimeout = hs.timer.doAfter(20, function()
        os.remove(shot)
        if ocrServer then ocrServer:terminate() end
      end)
      ocrServer:setInput(shot .. "\n")
    end
  end, { "-x", "-o", "-t", "tiff", "-l" .. id, shot })
  if not ocrCapture or not ocrCapture:start() then
    ocrReplyPath = nil
    hs.alert.show("❌ 창을 캡처하지 못했습니다")
    return
  end

  ocrOpen = hs.task.new("/usr/bin/open", function(code)
    if code ~= 0 then hs.alert.show("❌ Ghostty를 열지 못했습니다") end
  end, {
    "-na", "Ghostty.app", "--args", "--window-save-state=never",
    "-e", "/opt/homebrew/bin/nvim",
    "-c", string.format("lua dofile('%s/ocr_wait.lua')('%s')", ocrDir, ocrReplyPath),
  })
  if not ocrOpen or not ocrOpen:start() then
    hs.alert.show("❌ Ghostty를 열지 못했습니다")
  end
end)

ocrStartServer()

-- Hammerspoon을 끄거나 설정을 다시 읽을 때 서버도 끝낸다
hs.shutdownCallback = function()
  if ocrServer then ocrServer:terminate() end
end

-- ─────────────────────────────────────────────
-- Karabiner 모드 키를 누르고 있으면 키 배열 안내를 띄운다 (keyhint.lua)
-- ─────────────────────────────────────────────
require("keyhint")

-- ─────────────────────────────────────────────
-- 로딩 완료 알림
-- ─────────────────────────────────────────────
hs.alert.show("🍯 Hammerspoon loaded!\nCmd+Option+V → 이미지 붙여넣기\nShift+Option+E → 창 OCR → nvim")
