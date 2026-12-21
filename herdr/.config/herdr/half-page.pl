#!/usr/bin/perl
# herdr pane을 반 화면 스크롤한다. 사용법: half-page.pl up|down
use strict; use warnings; use Fcntl ':flock'; use IO::Socket::UNIX; use JSON::PP;
my $dir = shift // 'up';
my $pane = $ENV{HERDR_ACTIVE_PANE_ID} or exit 1;
open(my $lock, '<', $0) or exit 1; flock($lock, LOCK_EX); # 연달아 눌러도 한 번씩 차례로 처리
sub call {
  my ($method, $params) = @_;
  my $s = IO::Socket::UNIX->new(Peer => $ENV{HERDR_SOCKET_PATH}) or exit 1;
  print $s encode_json({ id => 'half-page', method => $method, params => $params }), "\n";
  $s->flush; my $line = <$s>; return decode_json($line);
}
my $scroll = call('pane.get', { pane_id => $pane })->{result}{pane}{scroll};
if (!$scroll || !$scroll->{max_offset_from_bottom}) { # nvim처럼 스크롤백이 없는 화면에는 원래 키를 보낸다
  call('pane.send_text', { pane_id => $pane, text => $dir eq 'up' ? "\e[5~" : "\e[6~" });
  exit;
}
my $half = int($scroll->{viewport_rows} / 2) || 1;
my $to = $scroll->{offset_from_bottom} + ($dir eq 'up' ? $half : -$half);
call('pane.scroll', { pane_id => $pane, offset_from_bottom => $to < 0 ? 0 : $to });
