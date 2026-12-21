#!/bin/zsh

# 시간 측정 방법 (아래 사이에 두기)
# zmodload zsh/zprof
# zprof

# Kiro CLI pre block. Keep at the top of this file.
[[ -f "${HOME}/Library/Application Support/kiro-cli/shell/zshrc.pre.zsh" ]] && builtin source "${HOME}/Library/Application Support/kiro-cli/shell/zshrc.pre.zsh"

# export PAGER='nvim -R'
export PAGER='less -R'
export MANPAGER='nvim +Man!'

ZSH_CONF_DIR="$HOME/.config/zsh"

ZSH_CONF_LIST=(
  brew.zsh
  oh-my-zsh.zsh
  conda.zsh
  libpq.zsh
  tmux.zsh
  fzf.zsh
  docker.zsh
  zoxide.zsh
  # ===
  alias.zsh
  mise.zsh
  ollama.zsh
  bun.zsh
  cmux.zsh
)

for conf in $ZSH_CONF_LIST; do
  source "$ZSH_CONF_DIR/$conf"
done

export EDITOR="nvim"

# MFA session for AWS without an extra profile: aws-mfa <6-digit code>
# (ported from ai-workstation ~/.bashrc; zsh/macOS version)
# Long-term IAM keys (AKIA...) stay in the default profile. The session keys are
# exported as AWS_* env vars (which take precedence over the profile) and saved
# to AWS_MFA_SESSION_FILE so new shells pick them up.
AWS_MFA_SESSION_FILE="$HOME/.aws/mfa-session.env"
[[ -r "$AWS_MFA_SESSION_FILE" ]] && source "$AWS_MFA_SESSION_FILE"
aws-mfa() {
    if [[ ! "$1" =~ ^[0-9]{6}$ ]]; then
        echo "사용법: aws-mfa <MFA 6자리 코드>"
        echo "  예)   aws-mfa 123456"
        echo "  인증 앱(Google Authenticator 등)의 wonchan MFA 코드를 입력하세요."
        echo "  성공하면 36시간 유효한 세션 키가 이 셸과 새 셸에 적용됩니다."
        return 1
    fi
    local creds ak sk st exp serial
    # The MFA device ARN holds the account ID, so it stays out of this public repo.
    serial=$(cat "$HOME/.aws/mfa-serial") || return 1
    creds=$(env -u AWS_ACCESS_KEY_ID -u AWS_SECRET_ACCESS_KEY -u AWS_SESSION_TOKEN -u AWS_PROFILE \
      aws sts get-session-token \
      --profile default \
      --serial-number "$serial" \
      --token-code "$1" \
      --duration-seconds 129600 \
      --query 'Credentials.[AccessKeyId,SecretAccessKey,SessionToken,Expiration]' \
      --output text) || return 1
    read -r ak sk st exp <<< "$creds"
    (umask 077; cat > "$AWS_MFA_SESSION_FILE" <<EOS
export AWS_ACCESS_KEY_ID='$ak'
export AWS_SECRET_ACCESS_KEY='$sk'
export AWS_SESSION_TOKEN='$st'
EOS
    )
    source "$AWS_MFA_SESSION_FILE"
    echo "MFA 세션 적용 완료 (만료: $exp)"
}

# Store long-term IAM keys (AKIA...) in the default profile, used by aws-mfa.
# Prompts for the keys so they never land in shell history.
aws-set-key() {
    local ak sk cred_file="${AWS_SHARED_CREDENTIALS_FILE:-$HOME/.aws/credentials}"
    read -r "ak?Access key ID (AKIA...): "
    if [[ ! "$ak" =~ ^AKIA[A-Z0-9]{16}$ ]]; then
        echo "장기 키는 AKIA로 시작하는 20자입니다 (ASIA...는 임시 키라 사용할 수 없습니다)."
        return 1
    fi
    read -rs "sk?Secret access key: "; echo
    if [[ ${#sk} -ne 40 ]]; then
        echo "시크릿 키는 40자입니다 (입력 길이: ${#sk})."
        return 1
    fi
    aws configure set aws_access_key_id     "$ak" --profile default
    aws configure set aws_secret_access_key "$sk" --profile default
    aws configure set region us-east-1            --profile default
    # A leftover session token would be sent along with the long-term keys.
    sed -i '' '/^\[default\]/,/^\[/{/^aws_session_token/d;}' "$cred_file"
    env -u AWS_ACCESS_KEY_ID -u AWS_SECRET_ACCESS_KEY -u AWS_SESSION_TOKEN -u AWS_PROFILE \
      aws sts get-caller-identity --profile default --query Arn --output text \
      && echo "장기 키 저장 완료. 이제 aws-mfa <MFA코드> 를 실행하세요."
}

# Kiro CLI post block. Keep at the bottom of this file.
[[ -f "${HOME}/Library/Application Support/kiro-cli/shell/zshrc.post.zsh" ]] && builtin source "${HOME}/Library/Application Support/kiro-cli/shell/zshrc.post.zsh"


export PATH="$HOME/.local/bin:$PATH"
