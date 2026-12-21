#!/bin/sh
# herdr 스크롤백을 nvim에서 열되, 보고 있던 화면 위치를 유지한다. 위치 맞추기는 scrollback.lua가 한다.
max=1000 # herdr pane read가 한 번에 돌려주는 최대 줄 수
here=$(cd "$(dirname "$0")" && pwd)
dir=$(mktemp -d) || exit 1
trap 'rm -rf "$dir"' EXIT

read_pane() { "$HERDR_BIN_PATH" pane read "$HERDR_ACTIVE_PANE_ID" "$@"; }

# 0 = 맨 아래, 양수 = 화면 첫 줄 번호, -1 = 읽을 수 있는 범위보다 위
top=$("$HERDR_BIN_PATH" pane get "$HERDR_ACTIVE_PANE_ID" | jq -r --argjson max "$max" '
  .result.pane.scroll
  | if . == null or .offset_from_bottom == 0 then 0
    else (.max_offset_from_bottom - .offset_from_bottom + 1
      - ([0, .max_offset_from_bottom + .viewport_rows - $max] | max))
      | if . < 1 then -1 else . end
    end')

if [ "$top" = "-1" ]; then
  # 1000줄보다 위라면 보고 있던 화면만 연다
  top=1
  read_pane --source visible --ansi > "$dir/scrollback"
else
  read_pane --source recent --lines "$max" --ansi > "$dir/scrollback"
  if [ "$top" != "0" ]; then
    read_pane --source recent --lines "$max" > "$dir/recent.txt"
    read_pane --source visible > "$dir/visible.txt"
  fi
fi

HERDR_SCROLLBACK_DIR="$dir" HERDR_SCROLL_TOP="$top" nvim "$dir/scrollback" -c "luafile $here/scrollback.lua"
