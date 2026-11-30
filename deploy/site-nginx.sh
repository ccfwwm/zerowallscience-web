#!/bin/bash
# Installed by the administrator as /usr/local/sbin/zerowallscience-web-nginx.
set -euo pipefail
export PATH=/usr/sbin:/usr/bin:/sbin:/bin
umask 077
[[ $# == 2 && $2 =~ ^[0-9a-f]{64}$ ]] || exit 2
conf=/etc/nginx/conf.d/zerowallscience-web.https.conf
state=/var/lib/zerowallscience-web-nginx
url=https://raw.githubusercontent.com/ccfwwm/zerowallscience-web/refs/heads/main/deploy/nginx/zerowallscience-web.https.conf
install -d -m 700 "$state"
exec 9>"$state/lock"
flock 9
candidate=$(mktemp "${conf}.XXXXXX")
trap 'rm -f -- "$candidate"' EXIT
case "$1" in
  apply)
    # Only main can supply Nginx directives. Never install a CI-writable file as root.
    curl --disable --fail --silent --show-error --max-time 30 --retry 2 "$url?sha256=$2" > "$candidate"
    ;;
  rollback)
    cat "$state/previous.conf" > "$candidate"
    ;;
  *) exit 2 ;;
esac
printf '%s  %s\n' "$2" "$candidate" | sha256sum -c --status || { echo 'Nginx configuration digest mismatch' >&2; exit 1; }
cmp -s "$candidate" "$conf" && exit 0
nginx -t
cp -p "$conf" "$state/before-change.conf"
if [[ $1 == apply ]]; then
  cp -p "$conf" "$state/previous.conf"
fi
chmod 644 "$candidate"
mv -Tf "$candidate" "$conf"
if nginx -t && systemctl reload nginx; then
  exit 0
fi
install -m 644 "$state/before-change.conf" "$candidate"
mv -Tf "$candidate" "$conf"
nginx -t && systemctl reload nginx
exit 1
