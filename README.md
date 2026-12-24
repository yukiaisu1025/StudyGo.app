# Study Go の Linux アプリ

このブランチには、Study Go の Linux 版だけを置いています。アプリのソースコードと作り方は、main ブランチの `desktop/` にあります。

| 使っている Linux | 64bit の PC | 64bit の ARM | 32bit の ARM |
|---|---|---|---|
| どの Linux でも（インストールしないで開ける） | `StudyGo-1.5.0-linux-x64.AppImage` | `…-arm64.AppImage` | `…-armv7l.AppImage` |
| Ubuntu・Debian・Linux Mint・Raspberry Pi OS など | `StudyGo-1.5.0-linux-x64.deb` | `…-arm64.deb` | `…-armv7l.deb` |
| Fedora・openSUSE・RHEL など | `StudyGo-1.5.0-linux-x64.rpm` | `…-arm64.rpm` | — |
| Arch・そのほか（install.sh つき） | `StudyGo-1.5.0-linux-x64.tar.xz` | `…-arm64.tar.xz` | `…-armv7l.tar.xz` |

Ubuntu 18.04・Debian 10・RHEL 8 くらいから新しい Linux で動きます。32bit の Intel の Linux と Alpine Linux では動かないので、ブラウザ版を使ってください：https://yukiaisu1025.github.io/StudyGo.app/

## 入れかた

- **AppImage**：ファイルを右クリック →「プロパティ」で「プログラムとして実行できる」をオンにして開きます。
- **deb**：`sudo apt install ./ファイル名`
- **rpm**：`sudo dnf install ./ファイル名`（openSUSE は `sudo zypper install --allow-unsigned-rpm ./ファイル名`）
- **tar.xz**：ひらいて、中の `studygo` を開きます。`./install.sh` でアプリの一覧に入ります。`./install.sh --remove` で消せます。

## 知っておいてほしいこと

- ファイルの確認用（SHA-256）は `SHA256SUMS.txt` にあります。
- リスニングなどの読み上げは、Linux に入っている声を使います。声がないときは、英文を画面に出します。
- 記録はそのパソコンの中に保存され、新しい版を入れても消えません。
- 1.5.0（v1 Finished）が、はじめての Linux 版です。Ubuntu・Fedora・AlmaLinux・Arch で、入れて動くことを確かめました。openSUSE はまだ試していません。
