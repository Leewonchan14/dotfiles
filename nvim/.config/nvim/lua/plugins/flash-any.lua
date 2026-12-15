-- 한글을 두벌식 키로 검색한다 (영문 입력 상태에서 s → gksrmf → 한글)
return {
  {
    "folke/flash.nvim",
    keys = { -- LazyVim 기본 s, r을 끄고 flash-any가 대신 쓴다
      { "s", mode = { "n", "x", "o" }, false },
      { "r", mode = "o", false },
    },
  },
  {
    "dirichy/flash-any.nvim",
    branch = "main",
    version = false,
    build = "lua/flash-any/compiler.lua",
    dependencies = { "folke/flash.nvim", "dirichy/flash-any-korean.nvim" },
    opts = {
      -- prefix: 음절 일부·초성도 찾음 / initial: 초성 또는 음절 전체 / full_code: 음절 전체
      sources = { { name = "korean", matcher = "prefix" } },
    },
    keys = {
      { "s", mode = { "n", "x", "o" }, function() require("flash-any").jump() end, desc = "Flash" },
      { "r", mode = "o", function() require("flash-any").remote() end, desc = "Remote Flash" },
    },
  },
}
