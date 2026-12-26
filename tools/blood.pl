#!/usr/bin/perl
# blood, with a turn: tools/blood.pl --db .db test. Takes what blood takes, and waits while other compiles hold the memory it needs.
# Measured on this program, at the peak: a first test run 13 to 18 GB, even for one file and whatever BLOOD_JOBS says, a build 5.5, a check 3.
# So a machine with 24 GB has room for one test run, or for two builds and a check. With more at once it swaps, and all of them take longer.
# The memory is a row of files, one for each GB, and a turn is a lock on as many of them. The kernel lets go of a lock when the compile ends, also after
# SIGKILL, so nothing is ever left to clean up. COMPILE_TURN_GB sets how much there is to share, 0 turns this off.
# These names must not begin with BLOOD_: the compiler takes such a variable into the key of its cache, and would compile everything again.
use strict; use warnings; use Fcntl qw(:flock);
my %need = (check => 3, lint => 3, build => 6, run => 6, bench => 6, profile => 6, test => 18);
my ($verb, $skip) = ('', 0);
for (@ARGV) { if ($skip) { $skip = 0; next } if (/^--(db|store-branch|color|self-profile-trace)$/) { $skip = 1; next } next if /^-/; $verb = $_; last }
my $need = grep({ /^(-h|--help|--list)$/ } @ARGV) ? 0 : $need{$verb} // 0;
$ENV{PATH} = "$ENV{HOME}/.blood/bin:$ENV{PATH}" unless grep { -x "$_/blood" } split /:/, $ENV{PATH};
# workspace.blood names the version of Blood this program is written for (`toolchain:`, Blood's own pin), and nothing else does. A newer blood refuses
# an older pin instead of changing to it, so this does it. BLOOD_TOOLCHAIN=<version> tries another one.
sub pinned { my $at = '.'; for (1 .. 40) { if (open my $f, '<', "$at/workspace.blood") { local $/; return <$f> =~ /\btoolchain:\s*"([^"]+)"/ ? $1 : '' } $at .= '/..' } '' }
my $want = $ENV{BLOOD_TOOLCHAIN} || pinned();
if ($want =~ /^\d+\.\d+\.\d+$/) {
    my $own = "$ENV{HOME}/.blood/toolchains/v$want";
    my $right = sub { (`blood --version 2>/dev/null` // '') =~ /^blood \Q$want\E\s/ };
    # A blood outside ~/.blood that comes first on the PATH was put there on purpose, so it stays when it is of the right version.
    my ($first) = grep { -x "$_/blood" } split /:/, $ENV{PATH};
    if (-x "$own/blood") { $ENV{PATH} = "$own:$ENV{PATH}" if ($first // '') =~ m{^(?:\Q$ENV{HOME}\E/\.blood/|$)} || !$right->() }
    elsif (!$right->()) { print STDERR "This program needs Blood $want, which is not installed. Install it with ./tools/blood-install.sh, which leaves other versions alone.\n"; exit 2 }
    $ENV{BLOOD_TOOLCHAIN} = $want;
}
sub go { exec('nice', '-n', '10', 'blood', @ARGV) or die "nice: $!\n" }
sub ram { my $n = `sysctl -n hw.memsize 2>/dev/null`; return $n / 2**30 if $n; open my $f, '<', '/proc/meminfo' or return 8; <$f> =~ /(\d+)/; $1 / 2**20 }
my $room = $ENV{COMPILE_TURN_GB} // ''; $room = int($room =~ /^\d+(\.\d+)?$/ ? $room : ram() * 0.75);
go() if !$need || $room < 1 || $ENV{COMPILE_TURN};
# A compile that fills the disk fails at its very end, and everything else on the machine with it.
my $free = (`df -Pk . 2>/dev/null`)[-1] // ''; $free = ($free =~ /\s\d+\s+\d+\s+(\d+)\s+\d+%/ ? $1 : 2**40) / 2**20;
die sprintf("Only %.1f GB of disk are free, and a compile can write 2. Make room first.\n", $free) if $free < 3;
$need = $room if $need > $room;
my $dir = ($ENV{XDG_CACHE_HOME} || "$ENV{HOME}/.cache") . '/blood-code/turns';
system('mkdir', '-p', $dir);
my $gate;
sub file { open my $f, '>>', "$dir/$_[0]" or do { warn "No turns: $dir/$_[0]: $!\n"; close $gate if $gate; go() }; $f }
my $told; sub waits { $told ||= print STDERR "waiting for a turn: other compiles hold the memory $verb needs ($need of $room GB)\n" }
# Whoever is next stands at the gate until all of its memory is there, so a large one is not passed by small ones for ever.
$gate = file('gate'); flock($gate, LOCK_EX | LOCK_NB) or do { waits(); flock($gate, LOCK_EX) };
# The locks on the memory stay open in blood, the one on the gate does not: it was opened before this.
$^F = 4096;
my @have;
while (1) {
    for my $n (1 .. $room) { next if $have[$n]; last if $need <= grep { $_ } @have; my $f = file($n); $have[$n] = $f if flock($f, LOCK_EX | LOCK_NB) }
    last if $need <= grep { $_ } @have;
    waits(); select(undef, undef, undef, 0.3);
}
close $gate; $ENV{COMPILE_TURN} = 1;
go();
