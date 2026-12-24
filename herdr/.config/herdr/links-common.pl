# links.pl(목록)과 link-hints.pl(화면 라벨)이 함께 쓰는 함수.
use strict; use warnings; use utf8; use JSON::PP; use Encode ();

my $herdr = $ENV{HERDR_BIN_PATH} || 'herdr';
my $char = qr/[A-Za-z0-9\-._~:\/?#@!\$&()*+,;=%\[\]]/;
# 도메인. 한글 이름표(한글.example.com)도 읽되, 뒤에 붙은 조사(example.com이)는 넣지 않으려고 이름표마다 한글이나 영문 하나로만 본다
my $name = qr/(?:[A-Za-z0-9](?:[A-Za-z0-9\-]*[A-Za-z0-9])?|\p{Hangul}(?:[\p{Hangul}0-9\-]*[\p{Hangul}0-9])?)/;
my $after = qr/(?:(?::\d+)?(?:[\/?#]$char*)?)/;
# https:// 없이 적힌 주소. 파일 이름이나 코드(a.py, logger.info)와 헷갈리지 않게 아는 최상위 도메인만 받고,
# 코드에도 흔한 것(this.app, Mail.app)은 한글 이름이거나 세 마디 이상이거나 경로가 있을 때만 받는다
my $bare = qr/(?<![A-Za-z0-9.\-_\/\\@~%\$])(?!(?:com|org|net)\.)(?:
    (?:$name\.)+(?:com|net|org|kr|io|ai|gg|xyz|biz|edu|gov|jp|uk|de|eu)
  | (?:(?=\p{Hangul})$name\.|$name\.$name\.)(?:$name\.)*(?:app|dev|me|co|so|site|shop|store|online|cloud|tech|info|page|link|blog)
  | $name\.(?:app|dev|me|co|so|site|shop|store|online|cloud|tech|info|page|link|blog)(?=\/)
)(?![A-Za-z0-9_\-@]|\.[A-Za-z0-9])$after/x;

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

# 줄마다 URL을 찾아 { line, col(칸), raw(그 줄에 보이는 만큼), url(이어 붙인 것), spans([줄, 시작, 끝] 목록) }을 돌려준다
sub find_urls {
  my ($width, @lines) = @_;
  s/\s+$// for @lines;
  my @found;
  for my $n (0 .. $#lines) {
    while ($lines[$n] =~ /(https?:\/\/(?:(?:$name\.)*\p{Hangul}[\p{Hangul}0-9\-]*\.(?:$name\.)*(?:[A-Za-z]{2,}|\p{Hangul}+)$after|$char+)|$bare)/g) {
      my ($raw, $start, $end) = ($1, $-[1], $+[1]);
      my $scheme = $raw =~ m{^https?://} ? '' : 'https://';
      my ($full, $at) = ($raw, $n);
      my @spans = ([$n, $start, $end]);
      # 터미널이나 Claude Code가 줄 끝에서 끊은 URL은 다음 줄과 이어 붙인다
      # (경로 없이 도메인만 있으면 다음 줄은 본문이므로 잇지 않는다)
      while ($width && ($scheme eq '' || $raw =~ /\//) && $end == length($lines[$at]) && cells($lines[$at]) >= $width - 6 && $at < $#lines
             && $lines[$at + 1] =~ /^\s*($char+)/ && $1 !~ /^https?:/) {
        $full .= $1; $end = $+[1]; $at++;
        push @spans, [$at, $-[1], $end];
      }
      my $url = $scheme . clean($full);
      next if $url !~ m{^https?://[^/]};
      push @found, { line => $n, col => cells(substr($lines[$n], 0, $start)), raw => $scheme . clean($raw), url => $url, spans => \@spans };
    }
  }
  return @found;
}

# 여는 것이 뜻 있는 파일이면 참. 실행 바이너리는 뺀다
sub is_file { my $f = Encode::encode_utf8(shift); return -f $f && !(-x $f && -B $f) }
sub is_dir { return -d Encode::encode_utf8(shift) }

# git 저장소의 파일을 이름별로 모아 둔다. 경로 일부만 나온 파일(views.py:42)을 찾는 데 쓴다
my %project;
sub project_files {
  my $cwd = shift;
  return $project{$cwd} //= do {
    my $git = sub {
      open(my $fh, '-|', 'sh', '-c', 'exec git -C "$0" "$@" 2>/dev/null', Encode::encode_utf8($cwd), @_) or return '';
      local $/; my $out = <$fh> // ''; utf8::decode($out); $out;
    };
    chomp(my $top = $git->('rev-parse', '--show-toplevel'));
    my (%names, %seen);
    if ($top ne '') {
      for my $f (split /\0/, $git->('ls-files', '-zco', '--exclude-standard', '--full-name', ':/')) {
        push @{ $names{ $f =~ s{.*/}{}sr } }, $f unless $seen{$f}++;
      }
    }
    { top => $top, names => \%names };
  };
}

# 화면에 적힌 경로를 실제 파일이나 폴더의 절대 경로로 바꾼다. 없으면 undef
sub resolve_file {
  my ($path, $cwd) = @_;
  return if $path !~ m{[/.]} || $path !~ m{[^/.~]}; # /, ./, ../, ~/ 만 있는 것은 뺀다
  my $slash = $path =~ s{/+$}{};
  $path =~ s{^~(?=/)}{$ENV{HOME}};
  if ($path =~ m{^/}) { return is_dir($path) || !$slash && is_file($path) ? $path =~ s{^/+}{/}r : undef }
  return if !defined $cwd;
  $path =~ s{^(?:\./)+}{};
  for my $p ($path, $path =~ m{^[ab]/(.+)}s) { return "$cwd/$p" if is_dir("$cwd/$p") || !$slash && is_file("$cwd/$p") } # a/, b/는 git diff의 접두사
  $path =~ s{^\.\.\./}{}; # git diff --stat이 줄인 앞부분
  my $project = project_files($cwd);
  return "$project->{top}/$path" if $project->{top} ne '' && is_dir("$project->{top}/$path"); # 폴더는 저장소 맨 위 기준까지만 찾는다
  return if $slash;
  for my $p ($path, $path =~ m{^[ab]/(.+)}s) {
    my @same = grep { $_ eq $p || substr($_, -length($p) - 1) eq "/$p" } @{ $project->{names}{ $p =~ s{.*/}{}sr } || [] };
    return "$project->{top}/$same[0]" if @same == 1 && is_file("$project->{top}/$same[0]");
  }
  return;
}

# 줄마다 실제로 있는 파일과 폴더의 경로를 찾아 { line, col(칸), path(절대 경로), at(줄 번호), atcol } 목록을 돌려준다.
# $urls는 find_urls의 결과다. URL 안의 경로는 파일로 보지 않는다. 공백이 든 경로는 찾지 않는다
my $word = qr/[^\s"'`<>|\x{2500}-\x{257F}]/;
sub find_paths {
  my ($width, $cwd, $urls, @lines) = @_;
  s/\s+$// for @lines;
  my (@found, %used);
  push @{ $used{ $_->[0] } }, $_ for map { @{ $_->{spans} } } @$urls;
  for my $n (0 .. $#lines) {
    while ($lines[$n] =~ /($word+)/g) {
      my ($text, $start) = ($1, $-[1]);
      my @spans = ([$n, $start, $+[1]]);
      my @joints = (my $len = length $text);
      # 줄 끝에서 끊긴 경로는 다음 줄과 이어 붙인 것부터 찾는다
      while ($width && @spans < 5 && $spans[-1][2] == length($lines[ $spans[-1][0] ]) && $spans[-1][0] < $#lines
             && cells($lines[ $spans[-1][0] ]) >= $width - 6 && $lines[ $spans[-1][0] + 1 ] =~ /^\s*($word+)/) {
        $text .= $1; push @spans, [$spans[-1][0] + 1, $-[1], $+[1]]; push @joints, length $text;
      }
      my @starts = (0); push @starts, $+[0] while $text =~ /[(\[{=:,]/g;
      my %ends = map { $_ => 1 } @joints;
      $ends{ $-[0] } = 1 while $text =~ /[(\[{}\]):,;#]|(?<=[\x21-\x7E])[^\x21-\x7E]/g;
      my @ends = sort { $b <=> $a } keys %ends;
      my $done = 0;
      for my $s (@starts) {
        last if $s >= $len;
        next if $s < $done || grep { $start + $s >= $_->[1] && $start + $s < $_->[2] } @{ $used{$n} || [] };
        for my $e (@ends) {
          last if $e <= $s;
          my $rest = substr($text, $e);
          next if $rest =~ /^\x{2026}/; # …로 잘린 경로
          my $name = substr($text, $s, $e - $s) =~ s/[.,;:!?]+$//r;
          my $path = resolve_file($name, $cwd) // next;
          my $dir = is_dir($path);
          next if $dir && $rest =~ /^[(\[{]/; # src/{a,b}.py의 src/
          # 이 경로가 차지한 자리는 다시 찾지 않는다
          my $from = 0;
          my $tail = '';
          for my $span (@spans) {
            my $size = $span->[2] - $span->[1];
            if ($e > $from) {
              my $stop = $e - $from < $size ? $span->[1] + $e - $from : $span->[2];
              push @{ $used{ $span->[0] } }, [$span->[0], $span->[1], $stop];
              $tail = substr($lines[ $span->[0] ], $stop);
            }
            $from += $size;
          }
          # a.py:42:7 · a.ts(42,7) · a.py#L42 · Python 오류의 "a.py", line 42
          my ($at, $atcol) = $rest =~ /^:(\d+)(?::(\d+))?/ ? ($1, $2) : $rest =~ /^\((\d+)(?:,(\d+))?\)/ ? ($1, $2)
                           : $rest =~ /^#L(\d+)/ ? ($1) : $tail =~ /^["'], line (\d+)/ ? ($1) : ();
          ($at, $atcol) = () if $dir;
          push @found, { line => $n, col => cells(substr($lines[$n], 0, $start + $s)), path => $path, at => $at, atcol => $atcol };
          $done = $e;
          last;
        }
      }
    }
  }
  return @found;
}

1;
