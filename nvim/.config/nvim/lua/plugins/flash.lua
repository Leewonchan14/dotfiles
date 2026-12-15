-- <leader>fl: 화면에 보이는 링크와 실제로 있는 파일 경로에 라벨을 붙이고, 고른 것을 연다
-- 링크는 브라우저로, 파일은 nvim에서 연다 (src/main.lua:42:15 처럼 줄·열이 있으면 그 위치로 이동)
local URL = [=[https?:\/\/[^[:space:]<>"'`{}|\\^\[\]]+]=]
-- 마크다운 링크는 URL이 숨겨질 수 있어 [글자] 쪽에 라벨을 붙인다
local LINK = [=[\v\c\[\zs[^\[\]]+\]\(]=] .. URL .. [=[|(\]\()@<!]=] .. URL

---@class LinkTarget
---@field url? string
---@field path? string
---@field line? number
---@field col? number

-- 문장 끝 부호와 짝이 없는 닫는 괄호는 뺀다
local function trim_url(url)
  while true do
    local _, open = url:gsub("%(", "")
    local _, close = url:gsub("%)", "")
    if url:find("[.,;:!?*]$") or (url:sub(-1) == ")" and close > open) then
      url = url:sub(1, -2)
    else
      return url
    end
  end
end

---@param text string LINK에 일치한 글자
local function url_of(text)
  local url = vim.fn.matchstr(text, [=[\v\c^[^\[\]]*\]\(\zs]=] .. URL)
  return trim_url(url ~= "" and url or text)
end

-- 상대 경로의 기준 폴더: 현재 파일의 폴더, 그다음 작업 폴더
local function base_dirs(win)
  local buf = vim.api.nvim_win_get_buf(win)
  local name = vim.api.nvim_buf_get_name(buf)
  local dirs = { vim.fn.getcwd(win) }
  if vim.bo[buf].buftype == "" and name ~= "" then
    table.insert(dirs, 1, vim.fs.dirname(name))
  end
  return dirs
end

---@return string? path 실제로 있는 파일일 때만
local function find_file(path, dirs)
  if path == "" then
    return
  end
  local tries = {}
  if path:sub(1, 2) == "~/" then
    tries[1] = vim.uv.os_homedir() .. path:sub(2)
  elseif path:sub(1, 1) == "/" then
    tries[1] = path
  else
    for _, dir in ipairs(dirs) do
      tries[#tries + 1] = dir .. "/" .. path
    end
  end
  for _, try in ipairs(tries) do
    local stat = vim.uv.fs_stat(try)
    if stat and stat.type == "file" then
      return vim.fs.normalize(try)
    end
  end
end

---@return LinkTarget?, number? length 라벨을 붙일 글자 길이
local function file_of(text, dirs)
  local function try(path, line, col)
    local found = find_file(path, dirs)
    if found then
      return { path = found, line = tonumber(line), col = tonumber(col) }, #path
    end
  end
  local target, len = try(text)
  if target then
    return target, len
  end
  local path, line, col = text:match("^(.-):(%d+):?(%d*)")
  if path then
    return try(path, line, col)
  end
  -- "main.lua." 이나 "main.lua를" 처럼 뒤에 붙은 부호와 한글을 뺀다
  local trimmed = text:gsub("[\128-\255]+$", ""):gsub("[.,:;!?]+$", "")
  if trimmed ~= text then
    return try(trimmed)
  end
end

---@param add fun(first: number, last: number, target: LinkTarget) 1부터 세는 바이트 위치
local function scan_line(line, dirs, add)
  local used = {} ---@type number[][]
  local function is_free(first, last)
    for _, range in ipairs(used) do
      if first <= range[2] and last >= range[1] then
        return false
      end
    end
    return true
  end
  local function take(first, last, target)
    used[#used + 1] = { first, last }
    if target then
      add(first, last, target)
    end
  end

  local from = 0
  while true do
    local text, s, e = unpack(vim.fn.matchstrpos(line, LINK, from))
    if s < 0 then
      break
    end
    take(s + 1, e, { url = url_of(text) })
    from = e
  end

  -- 마크다운 파일 링크: [글자](docs/a.md#제목)
  for s, text, dest, e in line:gmatch("()%[([^%[%]]+)%]%(([^()%s]+)%)()") do
    if is_free(s, e - 1) then
      local target = file_of((dest:gsub("#.*$", "")), dirs)
      if target then
        used[#used + 1] = { s, e - 1 }
        add(s + 1, s + #text, target)
      end
    end
  end

  local function scan_token(s, text)
    if not is_free(s, s + #text - 1) then
      return false
    end
    local target, len = file_of(text, dirs)
    if target then
      take(s, s + len - 1, target)
    end
    return target ~= nil
  end

  for s, word in line:gmatch("()([^%s\"'`]+)") do
    -- app/[id]/page.tsx 같은 경로를 위해 통째로 먼저 보고, 없으면 괄호 등에서 나눈다
    if not scan_token(s, word) then
      for offset, part in word:gmatch("()([^%[%](){}<>,;=|*@]+)") do
        if part ~= word then
          scan_token(s + offset - 1, part)
        end
      end
    end
  end
end

---@type fun(win: number, state: Flash.State, opts: {from: Pos, to: Pos}): Flash.Match[]
local function matcher(win, _, opts)
  local matches = {}
  local dirs = base_dirs(win)
  local lines = vim.api.nvim_buf_get_lines(vim.api.nvim_win_get_buf(win), opts.from[1] - 1, opts.to[1] - 1, false)
  for i, line in ipairs(lines) do
    local row = opts.from[1] + i - 1
    scan_line(line, dirs, function(first, last, target)
      matches[#matches + 1] = { win = win, pos = { row, first - 1 }, end_pos = { row, last - 1 }, target = target }
    end)
  end
  return matches
end

-- 터미널이나 파일 트리에서 골랐으면 일반 편집 창에 연다
local function edit_window(win)
  local function usable(w)
    return vim.bo[vim.api.nvim_win_get_buf(w)].buftype == ""
      and vim.api.nvim_win_get_config(w).relative == ""
      and not vim.wo[w].winfixbuf
  end
  if usable(win) then
    return win
  end
  for _, w in ipairs(vim.api.nvim_tabpage_list_wins(0)) do
    if usable(w) then
      return w
    end
  end
  vim.cmd("botright vnew")
  return vim.api.nvim_get_current_win()
end

---@param target LinkTarget
local function open_target(target, win)
  if target.url then
    local _, err = vim.ui.open(target.url)
    if err then
      vim.notify(err, vim.log.levels.ERROR)
    end
    return
  end
  vim.api.nvim_set_current_win(edit_window(win))
  vim.cmd("normal! m'")
  local buf = vim.fn.bufadd(target.path)
  vim.bo[buf].buflisted = true
  vim.api.nvim_win_set_buf(0, buf)
  if target.line then
    local line = math.max(1, math.min(target.line, vim.api.nvim_buf_line_count(buf)))
    vim.api.nvim_win_set_cursor(0, { line, math.max(0, (target.col or 1) - 1) })
    vim.cmd("normal! zvzz")
  end
end

local function open_link()
  local state = require("flash.state").new({
    matcher = matcher,
    search = { max_length = 0, multi_window = true },
    label = { before = { 0, 0 }, after = false },
    action = function(match)
      open_target(match.target, match.win)
    end,
  })
  if #state.results == 0 then
    state:hide()
    vim.notify("화면에 링크나 파일 경로가 없습니다")
    return
  end
  -- flash 기본 루프는 라벨이 아닌 키를 누르면 가까운 링크를 열어버려서 키를 직접 받는다
  vim.cmd.redraw()
  local char = state:get_char()
  state:hide()
  if char then
    state:jump(char)
  end
end

return {
  {
    "folke/flash.nvim",
    keys = {
      { "<leader>fl", open_link, desc = "Open Link/File (Flash)" },
    },
  },
}
