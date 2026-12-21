# links.pl(목록)과 link-hints.pl(화면 라벨)이 함께 쓰는 함수.
use strict; use warnings; use utf8; use JSON::PP;

my $herdr = $ENV{HERDR_BIN_PATH} || 'herdr';
my $char = qr/[A-Za-z0-9\-._~:\/?#@!\$&()*+,;=%\[\]]/;

sub run { open(my $fh, '-|', $herdr, @_) or die "herdr: $!\n"; local $/; my $out = <$fh>; return $out // '' }
sub run_json { return eval { decode_json(run(@_))->{result} } || {} }

# 터미널에서 차지하는 칸 수 (한글 등은 2칸)
sub cells {
  my $s = shift;
  my $wide = () = $s =~ /[\p{East_Asian_Width=Wide}\p{East_Asian_Width=Fullwidth}]/g;
  my $zero = () = $s =~ /[\p{Mn}\p{Me}\x{200B}-\x{200D}]/g;
  return length($s) + $wide - $zero;
}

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

# 줄마다 URL을 찾아 { line, col(칸), raw(그 줄에 보이는 만큼), url(이어 붙인 것) } 목록을 돌려준다
sub find_urls {
  my ($width, @lines) = @_;
  s/\s+$// for @lines;
  my @found;
  for my $n (0 .. $#lines) {
    while ($lines[$n] =~ /(https?:\/\/$char+)/g) {
      my ($raw, $start, $end) = ($1, $-[1], $+[1]);
      my ($full, $at) = ($raw, $n);
      # 터미널이나 Claude Code가 줄 끝에서 끊은 URL은 다음 줄과 이어 붙인다
      while ($width && $end == length($lines[$at]) && cells($lines[$at]) >= $width - 6 && $at < $#lines
             && $lines[$at + 1] =~ /^\s*($char+)/ && $1 !~ /^https?:/) {
        $full .= $1; $end = $+[1]; $at++;
      }
      my $url = clean($full);
      next if $url !~ m{^https?://[^/]};
      push @found, { line => $n, col => cells(substr($lines[$n], 0, $start)), raw => clean($raw), url => $url };
    }
  }
  return @found;
}

1;
