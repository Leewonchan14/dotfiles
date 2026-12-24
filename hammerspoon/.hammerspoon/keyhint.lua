-- ─────────────────────────────────────────────
-- 키 안내: Karabiner 모드 키를 누르고 있으면 쓸 수 있는 키를 화면에 띄운다
--   오른쪽 Command : 여기서 직접 감지한다
--   Space / D      : karabiner.json의 shell_command가 /space/on, /mouse/off처럼 알려 준다
-- Karabiner 규칙을 바꾸면 아래 modes 표도 같이 고친다.
-- ─────────────────────────────────────────────
local M = {}

local PORT = 27183
local GRACE = 0.3   -- 오른쪽 Command: Karabiner가 잠깐 떼었다 누르는 동안 기다리는 시간(초)
local MAX_SHOW = 30 -- 끄라는 신호를 놓쳤을 때 스스로 닫는 시간(초)

-- delay: 누른 뒤 안내가 뜰 때까지의 시간(초)
-- line: 아래 가운데에 한 줄로, keys: 오른쪽 아래에 작은 키 배열(8칸씩 3줄, false는 빈칸)로 그린다
local modes = {
  rcmd = {
    title = "오른쪽 ⌘", delay = 0.5,
    line = {
      { "HJKL", "←↓↑→" }, { "Y", "Home" }, { "U", "PgDn" }, { "I", "PgUp" }, { "O", "End" },
      { "N ;", "지우기" },
    },
  },
  space = {
    delay = 0, -- 기다리는 시간은 karabiner.json의 to_if_held_down(0.2초)이 정한다
    keys = {
      { "W", "-" }, { "E", "{" }, { "R", "}" }, { "T", "&" }, false, { "U", "7" }, { "I", "8" }, { "O", "9" },
      { "S", "=" }, { "D", "(" }, { "F", ")" }, { "G", "|" }, false, { "J", "4" }, { "K", "5" }, { "L", "6" },
      { "X", "_" }, { "C", "[" }, { "V", "]" }, { "B", "*" }, { "N", "0" }, { "M", "1" }, { ",", "2" }, { ".", "3" },
    },
  },
  mouse = {
    title = "D 마우스", delay = 0.5,
    line = {
      { "HJKL", "이동" }, { "Space", "좌클릭" }, { "N", "우클릭" }, { "B", "휠클릭" },
      { "S+HJKL", "스크롤" }, { "F", "빠르게" }, { "Shift", "느리게" },
      { "U", "중앙" }, { "I O P", "모니터 1 2 3" },
      { "X+HJKL", "가장자리" }, { "C+UIJK", "모서리" },
    },
  },
}

-- ── 그리기 ──────────────────────────────────
local KEY_W, KEY_H, GAP, PAD, COLS = 38, 36, 4, 10, 8

local function white(alpha) return { white = 1, alpha = alpha } end
local ACCENT = { red = 0.98, green = 0.75, blue = 0.32, alpha = 1 }

local function newPanel(width, height, radius)
  local c = hs.canvas.new({ x = 0, y = 0, w = width, h = height })
  c:level(hs.canvas.windowLevels.overlay)
  c:behavior({ "canJoinAllSpaces", "stationary", "fullScreenAuxiliary" })
  c:appendElements({
    type = "rectangle", action = "fill", fillColor = { white = 0.1, alpha = 0.94 },
    roundedRectRadii = { xRadius = radius, yRadius = radius },
  })
  return c
end

local function buildLine(mode)
  local function styled(text, color)
    return hs.styledtext.new(text, { font = { name = ".AppleSystemUIFont", size = 14 }, color = color })
  end
  local text = styled(mode.title, ACCENT)
  for _, item in ipairs(mode.line) do
    text = text .. styled("    " .. item[1], white(0.55)) .. styled(" " .. item[2], white(1))
  end
  local size = hs.drawing.getTextDrawingSize(text)
  local w, h = math.ceil(size.w) + 4, math.ceil(size.h)
  local c = newPanel(w + 36, h + 20, 10)
  c:appendElements({ type = "text", text = text, frame = { x = 18, y = 10, w = w, h = h } })
  return c
end

local function buildKeys(mode)
  local rows = #mode.keys / COLS
  local c = newPanel(PAD * 2 + COLS * (KEY_W + GAP) - GAP, PAD * 2 + rows * (KEY_H + GAP) - GAP, 10)
  for i, key in ipairs(mode.keys) do
    if key then
      local x = PAD + (i - 1) % COLS * (KEY_W + GAP)
      local y = PAD + (i - 1) // COLS * (KEY_H + GAP)
      c:appendElements({
        type = "rectangle", action = "fill", fillColor = white(0.12),
        roundedRectRadii = { xRadius = 5, yRadius = 5 },
        frame = { x = x, y = y, w = KEY_W, h = KEY_H },
      }, {
        type = "text", text = key[1], textSize = 10, textColor = white(0.6),
        frame = { x = x + 5, y = y + 2, w = 14, h = 14 },
      }, {
        type = "text", text = key[2], textSize = 18, textColor = white(1), textAlignment = "center",
        frame = { x = x + 8, y = y + 9, w = KEY_W - 8, h = 25 },
      })
    end
  end
  return c
end

-- ── 켜고 끄기 ───────────────────────────────
local canvases, lastOff = {}, {}
local current, visible, rcmdDown = nil, false, false
local showTimer, hideTimer, limitTimer = nil, nil, nil

local function stop(timer)
  if timer then timer:stop() end
end

local function hide()
  stop(showTimer); stop(hideTimer); stop(limitTimer)
  showTimer, hideTimer, limitTimer = nil, nil, nil
  if M.navTap then M.navTap:stop() end
  if visible then canvases[current]:hide() end
  current, visible = nil, false
end

local function show()
  local name = current
  if not name then return end
  if not canvases[name] then
    local mode = modes[name]
    canvases[name] = mode.line and buildLine(mode) or buildKeys(mode)
  end
  local c = canvases[name]
  local screen = name == "mouse" and hs.mouse.getCurrentScreen() or hs.screen.mainScreen()
  local area, size = screen:frame(), c:size()
  local y = area.y + area.h - size.h - 40
  -- 마우스 모드에서는 커서가 있는 쪽을 가리지 않는다
  if name == "mouse" and hs.mouse.absolutePosition().y > area.y + area.h / 2 then
    y = area.y + 40
  end
  local x = area.x + (area.w - size.w) / 2
  if modes[name].keys then
    x, y = area.x + area.w - size.w - 16, area.y + area.h - size.h - 16
  end
  c:topLeft({ x = x, y = y })
  -- fade를 쓰지 않는다: 켜고 끄기가 겹치면 중간 투명도가 저장돼 창이 계속 투명해진다
  c:show()
  visible = true
  if name == "rcmd" then
    M.navTap:start()
  else
    limitTimer = hs.timer.doAfter(MAX_SHOW, hide)
  end
end

local function activate(name)
  if current == name then
    stop(hideTimer)
    hideTimer = nil
    return
  end
  hide()
  current = name
  showTimer = hs.timer.doAfter(modes[name].delay, show)
end

local function deactivate(name)
  if current == name then hide() end
end

-- ── 오른쪽 Command ──────────────────────────
-- ⌘+J가 ↓로 바뀌는 동안 Karabiner는 ⌘를 뗀 것으로 보낸다.
-- 그래서 바로 닫지 않고, 바뀐 키가 눌려 있는 동안에는 열어 둔다.
local function hideSoon()
  stop(hideTimer)
  hideTimer = hs.timer.doAfter(GRACE, function() deactivate("rcmd") end)
end

local navKeys = {}
for _, name in ipairs({ "left", "right", "up", "down", "home", "end", "pageup", "pagedown", "delete" }) do
  navKeys[hs.keycodes.map[name]] = true
end

local types = hs.eventtap.event.types
M.navTap = hs.eventtap.new({ types.keyDown, types.keyUp }, function(e)
  if current == "rcmd" and navKeys[e:getKeyCode()] then
    if e:getType() == types.keyDown then
      stop(hideTimer)
      hideTimer = nil
    elseif not rcmdDown then
      hideSoon()
    end
  end
  return false
end)

M.flagsTap = hs.eventtap.new({ types.flagsChanged }, function(e)
  -- 0x10: 오른쪽 Command가 눌려 있다는 표시
  local down = math.floor(e:rawFlags() / 0x10) % 2 == 1
  if down ~= rcmdDown then
    rcmdDown = down
    if down then
      if not current or current == "rcmd" then activate("rcmd") end
    elseif current == "rcmd" then
      if visible then hideSoon() else hide() end
    end
  end
  return false
end):start()

-- ── Karabiner가 보내는 신호 ─────────────────
M.server = hs.httpserver.new(false, false)
M.server:setInterface("localhost")
M.server:setPort(PORT)
M.server:setCallback(function(_, path)
  local name, state = path:match("^/(%a+)/(%a+)$")
  if name ~= "space" and name ~= "mouse" then return "", 404, {} end
  local now = hs.timer.secondsSinceEpoch()
  if state == "off" then
    lastOff[name] = now
    deactivate(name)
  elseif state == "on" and now - (lastOff[name] or 0) > 0.05 then
    -- 아주 짧게 누르면 off가 on보다 먼저 올 수 있어 직후의 on은 버린다
    activate(name)
  end
  return "", 200, {}
end)
M.server:start()

return M
