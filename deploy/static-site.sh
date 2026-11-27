#!/usr/bin/env bash
# Publish a verified Astro archive without changing the shared docs service or Nginx configuration.
set -Eeuo pipefail
umask 022
revision="${1:-}"
archive="${2:-}"
expected_archive_sha256="${3:-}"
[[ "$revision" =~ ^[0-9a-f]{40}$ ]] || { echo 'Invalid Git revision' >&2; exit 2; }
[[ "$expected_archive_sha256" =~ ^[0-9a-f]{64}$ ]] || { echo 'Invalid archive hash' >&2; exit 2; }
[[ "$archive" == "/var/www/zerowallscience-web/incoming/$revision/site.tar.gz" ]] || { echo 'Invalid archive path' >&2; exit 2; }
printf '%s  %s\n' "$expected_archive_sha256" "$archive" | sha256sum --check --status

web=/var/www/zerowallscience-web
exec 9>/opt/zerowallscience-docs/deploy.lock
flock -n 9 || { echo 'A production deployment is already running' >&2; exit 2; }
test ! -e /opt/zerowallscience-docs/maintenance
nginx -t
old_release="$(readlink "$web/current")"
[[ "$old_release" == releases/* && "$old_release" != *..* ]] || { echo 'Invalid current release' >&2; exit 2; }
release="web-$revision-$(date -u +%Y%m%dT%H%M%SZ)"
target="$web/releases/$release"
mkdir "$target"
tar -xzf "$archive" --no-same-owner -C "$target"
chmod -R a+rX "$target"
test -s "$target/index.html"
test -s "$target/en/index.html"
test -s "$target/assets/v2/wechat-personal.jpg"
test -s "$target/assets/v3/video/zerowall-promo-poster.webp"
test -s "$target/assets/v3/video/zerowall-promo.mp4"
(cd "$target" && sha256sum --check --status SHA256SUMS)
# Keep content-addressed assets usable for visitors with an already open old page.
if test -d "$web/$old_release/_astro"; then
  cp -an "$web/$old_release/_astro/." "$target/_astro/"
fi
nginx_before="$(sha256sum /etc/nginx/conf.d/zerowallscience-web.*.conf)"
switched=0
rollback() {
  if [[ "$switched" == 1 ]]; then
    ln -s "$old_release" "$web/current.web-rollback"
    mv -Tf "$web/current.web-rollback" "$web/current"
    systemctl reload nginx
    echo "Rolled back to $old_release" >&2
  fi
}
trap rollback ERR
ln -s "releases/$release" "$web/current.web-next"
mv -Tf "$web/current.web-next" "$web/current"
switched=1
# Drop cached file descriptors after switching the static directory symlink.
systemctl reload nginx
for page in / /en/; do
  # A graceful reload can briefly serve a request from the preceding worker.
  for attempt in {1..10}; do
    body="$(curl -fsS --max-time 20 --resolve zerowallscience.org:443:127.0.0.1 "https://zerowallscience.org$page")"
    [[ "$body" == *'/assets/v2/wechat-personal.jpg'* ]] && break
    sleep 1
  done
  [[ "$body" == *'id="community"'* && "$body" == *'/assets/v2/wechat-personal.jpg'* ]]
  [[ "$body" == *'id="film"'* && "$body" == *'/assets/v3/video/zerowall-promo.mp4'* ]]
  [[ "$body" != *'film-caption'* && "$body" != *'ppt-sample-link'* ]]
done
assert_health_json() {
  python3 -c 'import json,sys; p=json.load(sys.stdin); assert p.get("status")=="ok" and p.get("service")=="nowen-note", "Unexpected docs health response"'
}
curl -fsS --max-time 20 http://127.0.0.1:13001/api/health | assert_health_json
# A static fallback can return 200 for broken API/docs routes. Verify response content
# through both the strict-TLS origin and the real public DNS/edge path.
for scope in origin public; do
  resolve_args=()
  if [[ "$scope" == origin ]]; then
    resolve_args=(--resolve zerowallscience.org:443:127.0.0.1)
  fi
  curl -fsS --max-time 20 "${resolve_args[@]}" https://zerowallscience.org/api/health | assert_health_json
  home="$(curl -fsS --max-time 20 "${resolve_args[@]}" https://zerowallscience.org/)"
  [[ "$home" == *'/assets/v2/wechat-personal.jpg'* ]]
  for route in /docs/ /admin/; do
    response="$(curl -fsS --max-time 20 "${resolve_args[@]}" "https://zerowallscience.org$route")"
    [[ "$response" == *'<html'* && "$response" != "$home" ]]
  done
  english="$(curl -fsS --max-time 20 "${resolve_args[@]}" https://zerowallscience.org/en/)"
  [[ "$english" == *'<html lang="en">'* && "$english" == *'/assets/v2/wechat-personal.jpg'* ]]
done
[[ "$nginx_before" == "$(sha256sum /etc/nginx/conf.d/zerowallscience-web.*.conf)" ]]
trap - ERR
printf '{"revision":"%s","release":"releases/%s","previousRelease":"%s","nginxChanged":false,"docsRestarted":false}\n' "$revision" "$release" "$old_release"
