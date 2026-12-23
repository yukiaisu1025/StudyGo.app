#!/bin/sh
# Study Go をこのパソコンの自分のアカウントに入れる（管理者のパスワードはいらない）。消すとき： ./install.sh --remove
set -e
src=$(dirname "$(readlink -f "$0")")
data=${XDG_DATA_HOME:-$HOME/.local/share}
app=$data/studygo; bin=$HOME/.local/bin
rm -rf "$app"; rm -f "$bin/studygo" "$data/applications/studygo.desktop"
for n in 48 128 256 512; do rm -f "$data/icons/hicolor/${n}x$n/apps/studygo.png"; done
if [ "$1" = --remove ]; then echo "Study Go を消しました（勉強の記録は残っています）。"; exit 0; fi
mkdir -p "$app" "$bin" "$data/applications"
cp -R "$src/." "$app/"
for n in 48 128 256 512; do mkdir -p "$data/icons/hicolor/${n}x$n/apps"; cp "$src/icons/icon-$n.png" "$data/icons/hicolor/${n}x$n/apps/studygo.png"; done
ln -s "$app/studygo" "$bin/studygo"
sed "s|^Exec=.*|Exec=\"$app/studygo\" %U|" "$src/studygo.desktop" > "$data/applications/studygo.desktop"
command -v update-desktop-database >/dev/null 2>&1 && update-desktop-database "$data/applications" >/dev/null 2>&1 || true
echo "Study Go を入れました。アプリの一覧から「Study Go」を開いてください。"
