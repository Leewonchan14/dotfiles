-- scrollback.sh가 읽은 herdr 스크롤백을 색을 살려 보여주고, 보고 있던 위치로 옮긴다.
local dir = vim.env.HERDR_SCROLLBACK_DIR
local expected = tonumber(vim.env.HERDR_SCROLL_TOP) or 0 -- 0 = 맨 아래

local function read(name)
  local ok, lines = pcall(vim.fn.readfile, dir .. "/" .. name)
  return ok and lines or {}
end

-- 1000줄을 넘으면 pane read가 끝의 빈 줄을 빼고 세므로 계산값보다 아래에 있을 수 있다.
-- 보고 있던 화면과 가장 많이 일치하는 위치를 고른다.
local function find_top()
  local recent, visible = read("recent.txt"), read("visible.txt")
  local best, best_score = expected, 0
  for top = expected, expected + vim.o.lines + 10 do
    local score = 0
    for i, line in ipairs(visible) do
      if line ~= "" and recent[top + i - 1] == line then
        score = score + 1
      end
    end
    if score > best_score then
      best, best_score = top, score
    end
  end
  return best
end

vim.wo.number = false
vim.wo.relativenumber = false
vim.wo.statuscolumn = ""
vim.wo.signcolumn = "no"
vim.opt.listchars = { space = " " }

local buf = vim.api.nvim_get_current_buf()
local rows = vim.api.nvim_buf_get_lines(buf, 0, -1, false)
while #rows > 0 and vim.trim(rows[#rows]) == "" do
  rows[#rows] = nil
end
vim.api.nvim_buf_set_lines(buf, 0, -1, false, {})
local chan = vim.api.nvim_open_term(buf, {})

local function send(first, last)
  if first <= last then
    vim.api.nvim_chan_send(chan, table.concat(rows, "\r\n", first, last))
  end
end

-- 이 pane은 테두리만큼 좁아 긴 줄이 더 접힌다. 빈 줄에 표식을 잠깐 써서 실제 줄 번호를 얻는다.
local function cursor_line()
  local mark, found = "@@herdr-scroll-mark@@", nil
  vim.api.nvim_chan_send(chan, "\27" .. "7\27[0m" .. mark)
  vim.wait(1000, function()
    local count = vim.api.nvim_buf_line_count(buf)
    local from = math.max(0, count - vim.o.lines - 10)
    for i, line in ipairs(vim.api.nvim_buf_get_lines(buf, from, count, false)) do
      if vim.startswith(line, mark) then
        found = from + i
      end
    end
    return found ~= nil
  end, 5)
  vim.api.nvim_chan_send(chan, "\r\27[2K\27" .. "8")
  return found
end

vim.keymap.set("n", "q", "<cmd>q<cr>", { silent = true, buffer = buf })
vim.api.nvim_create_autocmd("TermEnter", { buffer = buf, command = "stopinsert" })

if expected > 0 then
  local top = math.min(find_top(), math.max(#rows, 1))
  send(1, top - 1)
  if top > 1 then
    vim.api.nvim_chan_send(chan, "\r\n")
  end
  local line = cursor_line() or top
  send(top, #rows)
  local want = math.min(line + vim.o.lines, line + #rows - top)
  vim.wait(500, function()
    return vim.api.nvim_buf_line_count(buf) >= want
  end, 5)
  local lnum = math.min(line + vim.wo.scrolloff, vim.api.nvim_buf_line_count(buf))
  vim.fn.winrestview({ topline = line, lnum = lnum, col = 0 })
else
  send(1, #rows)
  vim.api.nvim_chan_send(chan, "\r\n")
  local line = cursor_line()
  if line then
    vim.api.nvim_win_set_cursor(0, { math.max(line - 1, 1), 0 })
    vim.cmd("normal! zb")
  end
end
