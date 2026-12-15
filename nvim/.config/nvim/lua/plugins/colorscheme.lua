return {
  {
    "Mofiqul/vscode.nvim",
    lazy = false,
    priority = 1000,
    opts = {
      group_overrides = {
        FlashBackdrop = { fg = "#808080" }, -- 나머지 글자: 회색
        FlashMatch = { fg = "#ffffff", bg = "#264f78" }, -- 검색된 글자: 남색
        FlashCurrent = { fg = "#ffffff", bg = "#0e639c" }, -- 현재 대상: 밝은 파랑
        FlashLabel = { fg = "#000000", bg = "#ffd700", bold = true }, -- 누를 글자: 노랑
      },
    },
  },
  {
    "LazyVim/LazyVim",
    opts = { colorscheme = "vscode" },
  },
}
