#!/usr/bin/env bash
# Publish a verified Astro archive to the static website.
set -Eeuo pipefail
umask 022
revision="${1:-}"
archive="${2:-}"
expected_archive_sha256="${3:-}"
[[ "$revision" =~ ^[0-9a-f]{40}$ ]] || { echo 'Invalid Git revision' >&2; exit 2; }
[[ "$expected_archive_sha256" =~ ^[0-9a-f]{64}$ ]] || { echo 'Invalid archive hash' >&2; exit 2; }
candidate_nginx="${4:-}"
[[ "$archive" == "/var/www/zerowallscience-web/incoming/$revision/site.tar.gz" ]] || { echo 'Invalid archive path' >&2; exit 2; }
printf '%s  %s\n' "$expected_archive_sha256" "$archive" | sha256sum --check --status

web=/var/www/zerowallscience-web
exec 9>"$web/deploy.lock"
flock -n 9 || { echo 'A production deployment is already running' >&2; exit 2; }
nginx -t
nginx_config=/etc/nginx/conf.d/zerowallscience-web.https.conf
if [[ -n "$candidate_nginx" ]]; then
  [[ "$candidate_nginx" == "$web/incoming/$revision/zerowallscience-web.https.conf" ]]
  test -s "$candidate_nginx"
fi
old_release="$(readlink "$web/current")"
[[ "$old_release" == releases/* && "$old_release" != *..* ]] || { echo 'Invalid current release' >&2; exit 2; }
release="web-$revision-$(date -u +%Y%m%dT%H%M%SZ)"
target="$web/releases/$release"
mkdir "$target"
tar -xzf "$archive" --no-same-owner -C "$target"
chmod -R a+rX "$target"
test -s "$target/index.html"
test -s "$target/en/index.html"
for page in /docs/ /docs/update/ /docs/release-notes/; do
  test -s "$target${page}index.html"
done
test -s "$target/assets/v2/wechat-personal.jpg"
test -s "$target/assets/v3/video/zerowall-promo-poster.webp"
test -s "$target/assets/v3/video/zerowall-promo.mp4"
(cd "$target" && sha256sum --check --status SHA256SUMS)
for page in "$target/index.html" "$target/en/index.html"; do
  body="$(cat "$page")"
  [[ "$body" == *'id="community"'* && "$body" == *'/assets/v2/wechat-personal.jpg'* ]]
  [[ "$body" == *'id="film"'* && "$body" == *'/assets/v3/video/zerowall-promo.mp4'* ]]
  [[ "$body" != *'film-caption'* && "$body" != *'ppt-sample-link'* ]]
done
grep -Fq '<html lang="en">' "$target/en/index.html"
# Keep content-addressed assets usable for visitors with an already open old page.
if test -d "$web/$old_release/_astro"; then
  cp -an "$web/$old_release/_astro/." "$target/_astro/"
fi
nginx_backup="$target/../.$release.nginx-backup"
nginx_changed=0
switched=0
rollback() {
  if [[ "$switched" == 1 ]]; then
    ln -s "$old_release" "$web/current.web-rollback"
    mv -Tf "$web/current.web-rollback" "$web/current"
    echo "Rolled back to $old_release" >&2
  fi
  if [[ "$nginx_changed" == 1 ]]; then
    mv -Tf "$nginx_backup" "$nginx_config"
  fi
  if [[ "$switched" == 1 || "$nginx_changed" == 1 ]]; then
    nginx -t && systemctl reload nginx
  fi
}
trap rollback ERR
if [[ -n "$candidate_nginx" ]] && ! cmp -s "$candidate_nginx" "$nginx_config"; then
  cp -p "$nginx_config" "$nginx_backup"
  install -m 644 "$candidate_nginx" "$nginx_config.next"
  mv -Tf "$nginx_config.next" "$nginx_config"
  nginx_changed=1
  nginx -t
fi
ln -s "releases/$release" "$web/current.web-next"
mv -Tf "$web/current.web-next" "$web/current"
switched=1
# Drop cached file descriptors after switching the static directory symlink.
systemctl reload nginx
for scope in origin public; do
  resolve_args=()
  if [[ "$scope" == origin ]]; then
    resolve_args=(--resolve zerowallscience.org:443:127.0.0.1)
  fi
  for page in / /en/ /docs/ /docs/install/ /docs/update/ /docs/release-notes/; do
    expected="$target${page}index.html"
    # Old Nginx workers may briefly serve the previous release after a reload.
    for attempt in {1..10}; do
      if curl -fsS --max-time 20 "${resolve_args[@]}" "https://zerowallscience.org$page" | cmp -s "$expected" -; then
        break
      fi
      [[ "$attempt" -lt 10 ]]
      sleep 1
    done
  done
  [[ "$(curl -sS --max-time 20 "${resolve_args[@]}" -o /dev/null -w '%{http_code}' https://zerowallscience.org/docs)" == 308 ]]
  for missing in /docs/unknown-manual-path/ /admin/ /api/health; do
    [[ "$(curl -sS --max-time 20 "${resolve_args[@]}" -o /dev/null -w '%{http_code}' "https://zerowallscience.org$missing")" == 404 ]]
  done
  install_assets="$(grep -oE '/assets/docs/install-[0-9]+-[0-9.]+\.webp' "$target/docs/install/index.html" | sort -u)"
  for asset in /docs/samples/shapes.png $install_assets; do
    curl -fsS --max-time 20 "${resolve_args[@]}" "https://zerowallscience.org$asset" | cmp -s "$target$asset" -
  done
done
trap - ERR
printf '{"revision":"%s","release":"releases/%s","previousRelease":"%s","nginxChanged":%s}\n' "$revision" "$release" "$old_release" "$([[ "$nginx_changed" == 1 ]] && echo true || echo false)"
