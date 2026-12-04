#!/bin/sh
# lane.sh — lifecycle for one isolated herdr-app validation lane.
# A lane = a private Xvfb display (:100+N) + a private app home.
# Usage:
#   lane.sh acquire                 -> echoes lane number (1..10); blocks until free
#   lane.sh seed <home>             -> creates a ready app home (themes, layout, welcome pre-skipped)
#   lane.sh start <lane> <home>     -> starts Xvfb + app; returns when the socket answers
#   lane.sh stop <lane>             -> stops that lane's Xvfb + app (by pid files)
#   lane.sh release <lane>         -> frees the lane for others
set -eu
ROOT=/home/bits/herdr-shadcn
LOCKDIR=/tmp/hs-lanes
mkdir -p "$LOCKDIR"

acquire() {
  i=1
  waited=0
  while [ $waited -lt 2700 ]; do
    i=1
    while [ $i -le 10 ]; do
      if mkdir "$LOCKDIR/lane$i.lock" 2>/dev/null; then
        pidf="$LOCKDIR/lane$i.lock/pid"
        if [ -f "$pidf" ] && ! kill -0 "$(cat "$pidf")" 2>/dev/null; then
          rm -rf "$LOCKDIR/lane$i.lock"; i=$((i+1)); continue
        fi
        echo $i; return
      fi
      i=$((i+1))
    done
    sleep 20; waited=$((waited+20))
  done
  echo "no free lane after 45m" >&2; exit 1
}

seed() {
  home=$1
  rm -rf "$home"; mkdir -p "$home/themes" "$home/layouts" "$home/mods"
  cp "$ROOT"/themes/shadcn-light.json "$ROOT"/themes/shadcn-dark.json "$home/themes/"
  printf '{"frame.welcomed":"finished"}' > "$home/shared.json"
  cat > "$home/settings.json" <<EOF
{"zoom":1.0,"sounds":{"enabled":false},"appearance":"dark"}
EOF
  python3 - "$home" <<'EOF'
import json, sys
l = json.load(open('/home/bits/herdr-shadcn/layouts-template.json'))
l['cloned_from'] = {'name': 'main', 'version': '0.1.20'}
json.dump(l, open(sys.argv[1] + '/layouts/validate.json', 'w'), indent=2)
EOF
  printf '{"layout":"validate","frame.welcomed":"finished"}' > "$home/shared.json"
}

start() {
  lane=$1; home=$2
  dsp=$((100+lane))
  Xvfb :$dsp -screen 0 1600x1000x24 >"$LOCKDIR/lane$lane.xvfb.log" 2>&1 &
  xpid=$!
  echo "$xpid" > "$LOCKDIR/lane$lane.lock/pid"
  sleep 1.5
  DISPLAY=:$dsp HERDR_APP_HOME="$home" herdr-app >"$LOCKDIR/lane$lane.app.log" 2>&1 &
  echo $! >> "$LOCKDIR/lane$lane.lock/pid"
  n=0
  while [ $n -lt 40 ]; do
    if DISPLAY=:$dsp HERDR_APP_HOME="$home" herdr-app status >/dev/null 2>&1; then return 0; fi
    sleep 0.5; n=$((n+1))
  done
  echo "app did not come up (see $LOCKDIR/lane$lane.app.log)" >&2; exit 1
}

stop() {
  lane=$1
  pidf="$LOCKDIR/lane$lane.lock/pid"
  if [ -f "$pidf" ]; then
    while read -r p; do kill "$p" 2>/dev/null || true; done < "$pidf"
    sleep 1
    while read -r p; do kill -9 "$p" 2>/dev/null || true; done < "$pidf" || true
  fi
}

release() {
  lane=$1
  rm -rf "$LOCKDIR/lane$lane.lock"
}

case "$1" in
  acquire) acquire ;;
  seed) seed "$2" ;;
  start) start "$2" "$3" ;;
  stop) stop "$2" ;;
  release) release "$2" ;;
  *) echo "usage: lane.sh acquire|seed <home>|start <lane> <home>|stop <lane>|release <lane>" >&2; exit 2 ;;
esac
