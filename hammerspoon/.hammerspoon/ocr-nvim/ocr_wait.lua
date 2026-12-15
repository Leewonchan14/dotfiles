-- OCR이 끝나기 전에 먼저 뜬 nvim에서 결과를 기다렸다가 연다.
-- 사용법: nvim -c "lua dofile('.../ocr_wait.lua')('응답 파일 경로')"
-- 응답 파일은 Hammerspoon이 쓰는 JSON: {status = "ok"|"empty"|"error", path, message}

local INTERVAL_MS, TIMEOUT_MS = 15, 30000

return function(reply_path)
  local buf = vim.api.nvim_get_current_buf()
  vim.bo[buf].buftype = "nofile"
  vim.bo[buf].swapfile = false

  local function show(text)
    if vim.api.nvim_buf_is_valid(buf) then
      vim.api.nvim_buf_set_lines(buf, 0, -1, false, { text })
    end
  end

  local function finish(reply)
    if reply.status == "empty" then
      return show("⚠️ 인식된 글자가 없습니다")
    elseif reply.status ~= "ok" then
      return show("❌ OCR 실패: " .. (reply.message or "알 수 없는 오류"))
    end
    local win = vim.fn.win_findbuf(buf)[1]
    if not win then return end -- 기다리는 동안 사용자가 버퍼를 닫았다
    vim.api.nvim_win_call(win, function()
      vim.cmd.edit(vim.fn.fnameescape(reply.path))
    end)
    if vim.api.nvim_buf_is_valid(buf) then
      vim.api.nvim_buf_delete(buf, { force = true })
    end
  end

  show("🔎 OCR 중…")
  local timer, waited = vim.uv.new_timer(), 0
  timer:start(0, INTERVAL_MS, vim.schedule_wrap(function()
    if timer:is_closing() then return end
    waited = waited + INTERVAL_MS
    local f = io.open(reply_path)
    if f then
      local text = f:read("*a")
      f:close()
      os.remove(reply_path)
      timer:close()
      local ok, reply = pcall(vim.json.decode, text)
      finish(ok and reply or { status = "error", message = text })
    elseif waited >= TIMEOUT_MS then
      timer:close()
      finish({ status = "error", message = "응답이 없습니다" })
    end
  end))
end
