#!/usr/bin/perl
# 지금 herdr pane에 나온 URL을 최신순으로 뽑아 fzf로 고르고 연다 (prefix+f).
# Enter 열기(받는 앱이 있으면 앱, 없으면 브라우저) · Ctrl+O 항상 브라우저 · Tab 여러 개 선택 · Ctrl+Y 복사 · Esc 닫기.  --list를 주면 목록만 출력한다.
use strict; use warnings; use utf8; use JSON::PP;
binmode STDOUT, ':utf8';
my $pane = $ENV{HERDR_ACTIVE_PANE_ID} or die "HERDR_ACTIVE_PANE_ID가 없습니다\n";
my $herdr = $ENV{HERDR_BIN_PATH} || 'herdr';

sub run { open(my $fh, '-|', $herdr, @_) or die "herdr: $!\n"; local $/; my $out = <$fh>; return $out // '' }

# 터미널에서 차지하는 칸 수 (한글 등은 2칸)
sub cells { my $s = shift; my $wide = () = $s =~ /[\p{East_Asian_Width=Wide}\p{East_Asian_Width=Fullwidth}]/g; return length($s) + $wide }

# 문장부호와 짝이 안 맞는 닫는 괄호를 떼어낸다
sub clean {
  my $url = shift; my ($depth, $i) = (0, 0);
  for my $c (split //, $url) {
    $depth++ if $c =~ /[(\[]/;
    last if $c =~ /[)\]]/ && --$depth < 0;
    $i++;
  }
  $url = substr($url, 0, $i);
  $url =~ s/[.,;:!?*(\[]+$//;
  return $url;
}

my $layout = eval { decode_json(run('pane', 'layout', '--pane', $pane)) };
my ($rect) = map { $_->{rect} } grep { $_->{pane_id} eq $pane } @{ $layout->{result}{layout}{panes} || [] };
my $width = $rect ? $rect->{width} : 0;

my $text = run('pane', 'read', $pane, '--source', 'recent-unwrapped', '--lines', '1000');
utf8::decode($text);
my @lines = map { s/\s+$//r } split /\n/, $text;
my $char = qr/[A-Za-z0-9\-._~:\/?#@!\$&()*+,;=%\[\]]/;

my @found;
for my $n (0 .. $#lines) {
  while ($lines[$n] =~ /(https?:\/\/$char+)/g) {
    my ($raw, $end) = ($1, pos $lines[$n]);
    my ($full, $at) = ($raw, $n);
    # Claude Code는 긴 줄을 직접 끊으므로, 줄 끝까지 찬 URL은 다음 줄과 이어 붙인다
    while ($width && $end == length($lines[$at]) && cells($lines[$at]) >= $width - 6 && $at < $#lines
           && $lines[$at + 1] =~ /^\s*($char+)/ && $1 !~ /^https?:/) {
      $full .= $1; $end = $+[1]; $at++;
    }
    # 잘못 이어 붙였을 때를 위해 원래 URL도 바로 아래에 남긴다
    push @found, clean($raw) if $full ne $raw;
    push @found, clean($full);
  }
}
my %seen;
my @urls = grep { m{^https?://[^/]} && !$seen{$_}++ } reverse @found;

if (@ARGV && $ARGV[0] eq '--list') { print "$_\n" for @urls; exit }
if (!@urls) { print "\n  이 pane에 링크가 없습니다. Enter를 누르면 닫힙니다."; $| = 1; print ''; <STDIN>; exit }

use File::Temp 'tempfile';
my ($tmp, $path) = tempfile(UNLINK => 1);
print $tmp "$_\n" for @urls; close $tmp;
open(STDIN, '<', $path) or die $!;
$ENV{FZF_DEFAULT_OPTS} = '--ignore-case --wrap'; # 전역 설정의 파일 미리보기·file 헤더는 URL에서 오류를 낸다
open(my $fzf, '-|', 'fzf', '--multi', '--no-sort', '--layout=reverse', '--height=100%', '--prompt=link> ',
  '--header=Enter 열기 · Ctrl+O 브라우저 · Tab 여러 개 · Ctrl+Y 복사 · Esc 닫기', '--expect=ctrl-o',
  '--bind=ctrl-y:execute-silent(perl -pe "chomp if eof" {+f} | pbcopy)+abort') or die "fzf: $!\n";
chomp(my ($key, @picked) = <$fzf>); # 첫 줄은 누른 키 (Enter면 빈 줄)
my $opener = ($key // '') eq 'ctrl-o' ? 'open' : "$ENV{HOME}/.config/herdr/open-link";
system($opener, @picked) if @picked;
