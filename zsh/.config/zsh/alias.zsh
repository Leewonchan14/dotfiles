# alias cp="pbcopy"
alias copy="pbcopy"
alias vi=nvim
alias vim='vi'
alias oc="opencode"

# Bitwarden: unlock, export BW_SESSION, then run the local API (localhost:8087)
alias bwserve='export BW_SESSION="$(bw unlock --raw)" && bw status && bw serve'
