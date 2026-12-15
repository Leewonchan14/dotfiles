-- Autocmds are automatically loaded on the VeryLazy event
-- Default autocmds that are always set: https://github.com/LazyVim/LazyVim/blob/main/lua/lazyvim/config/autocmds.lua
--
-- Add any additional autocmds here
-- with `vim.api.nvim_create_autocmd`
--
-- Or remove existing autocmds by their group name (which is prefixed with `lazyvim_` for the defaults)
-- e.g. vim.api.nvim_del_augroup_by_name("lazyvim_wrap_spell")

local prose = vim.api.nvim_create_augroup("user_prose", { clear = true })

-- .txt, 터미널 스크롤백: 맞춤법 검사 끄기
vim.api.nvim_create_autocmd("FileType", {
  group = prose,
  pattern = "text",
  callback = function()
    vim.opt_local.spell = false
  end,
})

-- markdown: 한글은 건너뛰고 영어만 검사
vim.api.nvim_create_autocmd("FileType", {
  group = prose,
  pattern = { "markdown", "markdown.mdx" },
  callback = function()
    vim.opt_local.spelllang = { "en", "cjk" }
  end,
})
