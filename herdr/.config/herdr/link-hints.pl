#!/usr/bin/perl
# 화면에 보이는 링크와 파일·폴더 경로에 라벨을 붙이고, 라벨 글자를 누르면 연다 (prefix+f).
# 라벨 열기(링크는 open-link, 파일과 폴더는 VS Code) · Space 뒤 라벨은 nvim으로 열기 · Shift+라벨 주소나 경로 복사 · Esc 닫기.
# 같은 링크와 같은 파일(줄 번호까지)에는 같은 라벨이 붙는다.
# herdr의 type = "pane" 명령으로 실행한다. 이 pane이 탭 전체를 덮으므로 원래 화면을 제자리에 다시 그린다.
use strict; use warnings; use utf8; use FindBin;
require "$FindBin::Bin/links-common.pl";
binmode STDOUT, ':utf8'; $| = 1;

my $active = $ENV{HERDR_ACTIVE_PANE_ID} or die "HERDR_ACTIVE_PANE_ID가 없습니다\n";
my $self = $ENV{HERDR_PANE_ID} // '';
my $SGR = qr/\e\[[0-9;:]*m/;
my $LABEL = "\e[0;1;38;5;16;48;5;220m";
my $NVIM = "\e[0;1;38;5;16;48;5;114m"; # Space를 눌러 nvim으로 여는 중일 때
my $saved = qx(stty -g); chomp $saved;
my ($rows, $cols) = split ' ', qx(stty size);
system('stty', 'raw', '-echo');
END { if ($saved) { my $code = $?; system('stty', $saved); print "\e[?7h\e[?25h\e[0m"; $? = $code } }

# --- 화면 배치: 이 pane은 활성 pane을 나눈 자리로 보고되므로 둘을 합치면 원래 크기다
my $layout = run_json('pane', 'layout', '--pane', $active)->{layout} || {};
my $area = $layout->{area} || { x => 0, y => 0, width => $cols, height => $rows };
my %rect = map { $_->{pane_id} => $_->{rect} } @{ $layout->{panes} || [] };
my @list = @{ run_json('pane', 'list')->{panes} || [] };
my %view = map { $_->{pane_id} => $_->{scroll}{viewport_rows} } @list;
my %cwd = map { $_->{pane_id} => $_->{foreground_cwd} // $_->{cwd} } @list;
if (my $mine = delete $rect{$self}) {
  my $r = $rect{$active};
  if ($mine->{y} == $r->{y}) { $r->{width} += $mine->{width} } else { $r->{height} += $mine->{height} }
}
my $border = ($area->{height} - $rows) >= 2 ? 1 : 0; # 이 pane의 테두리

my @panes;
for my $id ($active, grep { $_ ne $active } sort keys %rect) {
  my $r = $rect{$id} or next;
  my $ansi = run('pane', 'read', $id, '--source', 'visible', '--ansi');
  utf8::decode($ansi);
  $ansi =~ s/\r//g;
  my @ansi = split /\n/, $ansi;
  my @plain = map { s/$SGR//gr =~ s/\e\][^\a\e]*(?:\a|\e\\)//gr } @ansi;
  my $inset = defined $view{$id} && $r->{height} - $view{$id} >= 2 ? 1 : 0; # 나눠진 pane에는 테두리가 있다
  my %p = (ansi => \@ansi, plain => \@plain, cwd => $cwd{$id}, x => $r->{x} - $area->{x} + $inset, y => $r->{y} - $area->{y} + $inset,
           width => $r->{width} - 2 * $inset, height => $r->{height} - 2 * $inset);
  # 확대(prefix+z)한 pane은 나눠진 자리보다 넓다. 그 pane만 전체 화면에 그린다
  if ($id eq $active && keys %rect > 1 && grep { cells(s/\s+$//r) > $p{width} } @plain) {
    @p{qw(x y width height)} = ($border, $border, $area->{width} - 2 * $border, $area->{height} - 2 * $border);
    @panes = (\%p); last;
  }
  push @panes, \%p;
}

# --- 링크, 파일과 라벨
my (@hits, %target, @ids); # id는 URL이나 "경로:줄:칸"
for my $p (@panes) {
  my @urls = find_urls($p->{width}, @{ $p->{plain} });
  my @found = sort { $a->{line} <=> $b->{line} || $a->{col} <=> $b->{col} } @urls, find_paths($p->{width}, $p->{cwd}, \@urls, @{ $p->{plain} });
  $_->{id} = $_->{url} // join(':', grep { defined } @$_{qw(path at atcol)}) for @found;
  for my $f (reverse @found) { push @ids, $f->{id} unless $target{ $f->{id} }; $target{ $f->{id} } //= $f } # 아래쪽(최근)부터 누르기 쉬운 키
  push @hits, map { { id => $_->{id}, row => $p->{y} + $_->{line} - $border, col => $p->{x} + $_->{col} - $border } } @found;
}
# 테두리에 가려지는 첫 줄이나 끝 줄에 링크가 있으면 화면을 한 줄 밀어 보이게 한다
my $shift = (grep { $_->{row} < 0 } @hits) ? 1 : (grep { $_->{row} >= $rows } @hits) ? -1 : 0;
$_->{row} += $shift for @hits;
$_->{y} += $shift for @panes;
my @keys = split //, 'asdfghjklqwertyuiopzxcvbnm';
# 한 글자로 모자라면 뒤쪽 키 몇 개만 두 글자 라벨의 첫 글자로 쓴다. 아래쪽 것은 계속 한 글자로 연다
my $pairs = @ids <= @keys ? 0 : int((@ids - 2) / (@keys - 1));
$pairs = @keys if $pairs > @keys;
my @labels = (@keys[0 .. $#keys - $pairs], map { my $first = $_; map { $first . $_ } @keys } @keys[@keys - $pairs .. $#keys]);
$#ids = $#labels if @ids > @labels;
my %label = map { $ids[$_] => $labels[$_] } 0 .. $#ids;
my %id = reverse %label;
my $nvim = 0; # Space를 누르면 파일만 남기고 nvim으로 연다
sub usable { my $id = shift; return !$nvim || defined $target{$id}{path} }

# --- 그리기: 색은 그대로 두고 왼쪽 $skip칸을 버린 뒤 $width칸까지만 남긴다
sub slice {
  my ($line, $skip, $width) = @_;
  my ($out, $at) = ('', 0);
  while ($line =~ /\G(?:($SGR)|\e\][^\a\e]*(?:\a|\e\\)|(.))/gs) {
    if (defined $1) { $out .= $1; next }
    next if !defined $2;
    my $w = cells($2);
    last if $at + $w > $skip + $width;
    $out .= $at >= $skip ? $2 : $at + $w > $skip ? ' ' : '';
    $at += $w;
  }
  return $out;
}
sub clamp { my ($v, $max) = @_; return $v < 0 ? 0 : $v > $max ? $max : $v }
sub draw {
  my $typed = shift;
  my $out = "\e[?7l\e[?25l\e[0m\e[2J";
  for my $p (@panes) {
    my ($x, $y) = ($p->{x} - $border, $p->{y} - $border);
    my $skip = $x < 0 ? -$x : 0;
    my $left = $x + $skip;
    my $width = $p->{width} - $skip;
    $width = $cols - $left if $width > $cols - $left;
    for my $n (0 .. $#{ $p->{ansi} }) {
      my $row = $y + $n;
      next if $row < 0 || $row >= $rows || $n >= $p->{height};
      $out .= sprintf("\e[%d;%dH\e[0m%s", $row + 1, $left + 1, slice($p->{ansi}[$n], $skip, $width));
    }
  }
  for my $h (@hits) {
    my $label = $label{ $h->{id} } // next;
    next if index($label, $typed) != 0 || !usable($h->{id});
    # 그래도 가려진 링크는 가장 가까운 칸에 라벨을 둔다
    $out .= sprintf("\e[%d;%dH%s%s\e[0m", clamp($h->{row}, $rows - 1) + 1, clamp($h->{col}, $cols - length $label) + 1, $nvim ? $NVIM : $LABEL, $label);
  }
  $out .= sprintf("\e[%d;1H%s 화면에 링크나 파일, 폴더가 없습니다. 아무 키나 누르면 닫힙니다. \e[0m", $rows, $LABEL) if !@hits;
  $out .= sprintf("\e[%d;1H%s nvim으로 열 파일이나 폴더를 고르세요. Space를 다시 누르면 VS Code로 엽니다. \e[0m", $rows, $NVIM) if $nvim;
  print $out;
}

# --- 키 입력
my %jamo; # 한글 입력 상태에서 눌러도 같은 자리의 영문 키로 읽는다
@jamo{ split //, 'ㅁㄴㅇㄹㅎㅗㅓㅏㅣㅂㅈㄷㄱㅅㅛㅕㅑㅐㅔㅋㅌㅊㅍㅠㅜㅡ' } = @keys;
@jamo{ split //, 'ㅃㅉㄸㄲㅆㅒㅖ' } = split //, 'QWERTOP';
sub read_key {
  sysread(STDIN, my $c, 1) or return;
  my $o = ord $c;
  for (1 .. ($o >= 0xF0 ? 3 : $o >= 0xE0 ? 2 : $o >= 0xC0 ? 1 : 0)) { sysread(STDIN, my $more, 1) or last; $c .= $more }
  utf8::decode($c);
  return $jamo{$c} // $c;
}
sub act {
  my ($t, $copy) = @_;
  if ($copy) { open(my $pb, '|-:utf8', 'pbcopy') or return; print $pb $t->{path} // $t->{url}; close $pb; return }
  if (defined $t->{path}) {
    my $path = Encode::encode_utf8($t->{path});
    if ($nvim) {
      system('stty', $saved); print "\e[?7h\e[?25h\e[0m\e[2J\e[H";
      exec 'nvim', ($t->{at} ? sprintf('+call cursor(%d,%d)', $t->{at}, $t->{atcol} || 1) : ()), '--', $path;
    }
    system('code', is_dir($t->{path}) ? $path : ('--goto', join(':', $path, grep { defined } @$t{qw(at atcol)})));
    return;
  }
  # 떼어내면 pane이 닫힐 때 herdr가 함께 끝낼 수 있어 열릴 때까지 기다린다 (보통 0.1초)
  system("$FindBin::Bin/open-link", Encode::encode_utf8($t->{url}));
}

my $typed = '';
draw($typed);
while (defined(my $key = read_key())) {
  last if !@hits || $key =~ /[\e\x03]/;
  if ($key =~ /[\x7f\x08]/) { $typed = ''; draw($typed); next }
  if ($key eq ' ') { $nvim = !$nvim if $nvim || grep { defined $_->{path} } values %target; draw($typed = ''); next }
  next if $key !~ /^[A-Za-z]$/;
  my $next = $typed . lc $key;
  if ($id{$next} && usable($id{$next})) { act($target{ $id{$next} }, $key =~ /[A-Z]/); last }
  next if !grep { index($_, $next) == 0 && usable($id{$_}) } keys %id; # 없는 라벨은 무시한다
  draw($typed = $next);
}
