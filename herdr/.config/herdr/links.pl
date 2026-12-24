#!/usr/bin/perl
# 지금 herdr pane에 나온 URL을 최신순으로 뽑아 fzf로 고르고 연다 (prefix+shift+f). 화면에 보이는 링크는 link-hints.pl(prefix+f)로 연다.
# Enter 열기(받는 앱이 있으면 앱, 없으면 브라우저) · Ctrl+O 항상 브라우저 · Tab 여러 개 선택 · Ctrl+Y 복사 · Esc 닫기.  --list를 주면 목록만 출력한다.
use strict; use warnings; use utf8; use FindBin;
require "$FindBin::Bin/links-common.pl";
binmode STDOUT, ':utf8';
my $pane = $ENV{HERDR_ACTIVE_PANE_ID} or die "HERDR_ACTIVE_PANE_ID가 없습니다\n";

my ($rect) = map { $_->{rect} } grep { $_->{pane_id} eq $pane } @{ run_json('pane', 'layout', '--pane', $pane)->{layout}{panes} || [] };
my $text = run('pane', 'read', $pane, '--source', 'recent-unwrapped', '--lines', '1000');
utf8::decode($text);
# 잘못 이어 붙였을 때를 위해 원래 URL도 바로 아래에 남긴다
my @found = map { $_->{raw} ne $_->{url} ? ($_->{raw}, $_->{url}) : $_->{url} } find_urls($rect ? $rect->{width} : 0, split /\n/, $text);
my %seen;
my @urls = grep { m{^https?://[^/]} && !$seen{$_}++ } reverse @found;

if (@ARGV && $ARGV[0] eq '--list') { print "$_\n" for @urls; exit }
if (!@urls) { print "\n  이 pane에 링크가 없습니다. Enter를 누르면 닫힙니다."; $| = 1; print ''; <STDIN>; exit }

use File::Temp 'tempfile';
my ($tmp, $path) = tempfile(UNLINK => 1);
binmode $tmp, ':utf8'; print $tmp "$_\n" for @urls; close $tmp;
open(STDIN, '<', $path) or die $!;
$ENV{FZF_DEFAULT_OPTS} = '--ignore-case --wrap'; # 전역 설정의 파일 미리보기·file 헤더는 URL에서 오류를 낸다
open(my $fzf, '-|', 'fzf', '--multi', '--no-sort', '--layout=reverse', '--height=100%', '--prompt=link> ',
  '--header=Enter 열기 · Ctrl+O 브라우저 · Tab 여러 개 · Ctrl+Y 복사 · Esc 닫기', '--expect=ctrl-o',
  '--bind=ctrl-y:execute-silent(perl -pe "chomp if eof" {+f} | pbcopy)+abort') or die "fzf: $!\n";
chomp(my ($key, @picked) = <$fzf>); # 첫 줄은 누른 키 (Enter면 빈 줄)
my $opener = ($key // '') eq 'ctrl-o' ? 'open' : "$ENV{HOME}/.config/herdr/open-link";
system($opener, @picked) if @picked;
