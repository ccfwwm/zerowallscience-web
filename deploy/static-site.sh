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
for page in /platform/ /en/platform/ /showcase/ /en/showcase/ /docs/ /docs/install/ /docs/cloud-account/ /docs/update/ /docs/release-notes/; do
  test -s "$target${page}index.html"
done
test -s "$target/assets/v2/wechat-personal.jpg"
test -s "$target/assets/portal/hero.webp"
for file in tour.jpg tour.mp4 overview.mp4 science.mp4 science-mobile.mp4 zh.vtt en.vtt mul.vtt; do
  test -s "$target/media/workbench-v3/$file"
done
(cd "$target" && sha256sum --check --status SHA256SUMS)
film_url="$(grep -oE '/media/research-[0-9a-f]{16}/science\.mp4' "$target/index.html")"
[[ "$film_url" =~ ^/media/research-[0-9a-f]{16}/science\.mp4$ ]] || { echo 'Expected one versioned film' >&2; exit 1; }
film_path="${film_url%/*}"
cmp -s "$target/media/workbench-v3/overview.mp4" "$target$film_path/science-mobile.mp4"
for page in "$target/index.html" "$target/en/index.html"; do
  body="$(cat "$page")"
  for file in tour.webp tour.mp4 science.mp4 science-mobile.mp4 zh.vtt en.vtt mul.vtt; do
    test -s "$target$film_path/$file"
    [[ "$body" == *"$film_path/$file"* ]] || { echo "Missing $file on $page" >&2; exit 1; }
  done
  [[ "$body" == *'id="community"'* && "$body" == *'data-contact'* && "$body" != *'overview.mp4'* && "$body" == *'/assets/v2/wechat-personal.jpg'* ]]
  [[ "$body" == *'id="cellgemma"'* && "$body" == *'id="research"'* && "$body" == *'id="film"'* && "$body" == *'data-preview'* ]]
done
grep -Fq '<html lang="en">' "$target/en/index.html"
# Keep content-addressed assets usable for visitors with an already open old page.
if test -d "$web/$old_release/_astro"; then
  cp -an "$web/$old_release/_astro/." "$target/_astro/"
fi
nginx_changed=0
switched=0
rollback() {
  trap - ERR
  if [[ "$switched" == 1 ]]; then
    ln -s "$old_release" "$web/current.web-rollback"
    mv -Tf "$web/current.web-rollback" "$web/current"
    echo "Rolled back to $old_release" >&2
  fi
  if [[ "$nginx_changed" == 1 ]]; then
    sudo -n /usr/local/sbin/zerowallscience-web-nginx rollback "$previous_config_sha"
  fi
}
trap rollback ERR
if [[ -n "$candidate_nginx" ]] && ! cmp -s "$candidate_nginx" "$nginx_config"; then
  previous_config_sha=$(sha256sum "$nginx_config" | cut -d ' ' -f1)
  config_sha=$(sha256sum "$candidate_nginx" | cut -d ' ' -f1)
  sudo -n /usr/local/sbin/zerowallscience-web-nginx apply "$config_sha"
  nginx_changed=1
fi
ln -s "releases/$release" "$web/current.web-next"
mv -Tf "$web/current.web-next" "$web/current"
switched=1
for scope in origin public; do
  resolve_args=()
  if [[ "$scope" == origin ]]; then
    resolve_args=(--resolve zerowallscience.org:443:127.0.0.1)
  fi
  for page in / /en/ /platform/ /en/platform/ /showcase/ /en/showcase/ /docs/ /docs/install/ /docs/cloud-account/ /docs/update/ /docs/release-notes/; do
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
  for missing in /docs/unknown-manual-path/ /admin/ /api/health /media/workbench-v3/missing.mp4; do
    [[ "$(curl -sS --max-time 20 "${resolve_args[@]}" -o /dev/null -w '%{http_code}' "https://zerowallscience.org$missing")" == 404 ]]
  done
  film="https://zerowallscience.org$film_path"
  [[ "$(curl -fsS --max-time 20 "${resolve_args[@]}" -o /dev/null -w '%{content_type}' "$film/tour.webp")" == image/webp* ]]
  for cut in tour science science-mobile; do
    [[ "$(curl -fsS --max-time 20 "${resolve_args[@]}" --range 0-31 -o /dev/null -w '%{http_code} %{content_type}' "$film/$cut.mp4")" == '206 video/mp4'* ]]
  done
  for captions in zh en mul; do
    [[ "$(curl -fsS --max-time 20 "${resolve_args[@]}" -o /dev/null -w '%{content_type}' "$film/$captions.vtt")" == text/vtt* ]]
  done
  manual_assets="$(grep -hoE '/assets/docs/(install|cloud-account)-[0-9]+-[0-9.]+-detail\.webp' "$target"/docs/{install,cloud-account}/index.html | sort -u)"
  for asset in /docs/samples/shapes.png $manual_assets; do
    curl -fsS --max-time 20 "${resolve_args[@]}" "https://zerowallscience.org$asset" | cmp -s "$target$asset" -
  done
done
trap - ERR
printf '{"revision":"%s","release":"releases/%s","previousRelease":"%s","nginxChanged":%s}\n' "$revision" "$release" "$old_release" "$([[ "$nginx_changed" == 1 ]] && echo true || echo false)"
