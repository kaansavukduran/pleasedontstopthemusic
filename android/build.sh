#!/usr/bin/env bash
# Package ../web without a remote build service or a dependency download.
set -eu
cd "$(dirname "$0")"
SDK="${ANDROID_SDK_ROOT:-${ANDROID_HOME:-}}"
TOOLS="$SDK/build-tools/35.0.0"
PLATFORM="$SDK/platforms/android-35/android.jar"
WEB="${WEB_DIR:-../web}"
VERSION="${PDM_VERSION:-$(cat ../VERSION)}"
CODE="${PDM_VERSION_CODE:-11}"
TYPE="${1:-debug}"
[[ $VERSION =~ ^[0-9]+\.[0-9]+\.[0-9]+$ && $CODE =~ ^[1-9][0-9]*$ ]] || { echo "Sürüm bilgileri geçersiz." >&2; exit 1; }
[[ -f "$PLATFORM" && -x "$TOOLS/aapt2" ]] || { echo "ANDROID_SDK_ROOT altında Android SDK 35 ve Build Tools 35.0.0 gerekli." >&2; exit 1; }
[[ -s "$WEB/index.html" ]] || { echo "Eksik dosya $WEB/index.html" >&2; exit 1; }
PACKAGE=com.kaansavukduran.pleasedontstopthemusic
case "$TYPE" in
    debug)
        PACKAGE=$PACKAGE.dev
        KEY=.debug/debug.keystore
        ALIAS=androiddebugkey
        export PDM_STORE_PASS=android PDM_KEY_PASS=android
        if [[ ! -f $KEY ]]; then
            mkdir -p .debug
            (umask 077; keytool -genkeypair -keystore "$KEY" -alias "$ALIAS" \
              -storepass:env PDM_STORE_PASS -keypass:env PDM_KEY_PASS \
              -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Android Debug,O=Android,C=US")
        fi ;;
    release)
        KEY="${PDM_KEYSTORE:?Yayın için mevcut imzalama anahtarının tam yolunu belirtin}"
        ALIAS="${PDM_ALIAS:?Eksik anahtar takma adı}"
        : "${PDM_STORE_PASS:?Eksik depo parolası}" "${PDM_KEY_PASS:?Eksik anahtar parolası}" ;;
    *) echo "Kullanım: ./build.sh [debug|release]" >&2; exit 1 ;;
esac

mkdir -p build out
WORK=$(mktemp -d build/apk.XXXXXXXX)
trap 'python3 -c "import shutil, sys; shutil.rmtree(sys.argv[1])" "$WORK"' EXIT
mkdir "$WORK/classes" "$WORK/dex"
OUT="out/pleasedontstopthemusic-$VERSION-$TYPE.apk"

"$TOOLS/aapt2" compile --dir res -o "$WORK/resources.zip"
"$TOOLS/aapt2" link -I "$PLATFORM" --manifest AndroidManifest.xml \
    --rename-manifest-package "$PACKAGE" --version-name "$VERSION" --version-code "$CODE" \
    -o "$WORK/content.apk" "$WORK/resources.zip"
java -m jdk.compiler/com.sun.tools.javac.Main -encoding UTF-8 -source 8 -target 8 \
   -Xlint:-options -bootclasspath "$TOOLS/core-lambda-stubs.jar:$PLATFORM" -d "$WORK/classes" src/*.java
"$TOOLS/d8" --min-api 26 --lib "$PLATFORM" --output "$WORK/dex" "$WORK"/classes/*/*/*/*.class
python3 - "$WEB" "$WORK" <<'PY'
from pathlib import Path
from sys import argv
from zipfile import ZipFile, ZIP_DEFLATED, ZIP_STORED
web, work = map(Path, argv[1:])
with ZipFile(work/'content.apk', 'a', ZIP_DEFLATED) as apk:
    apk.write(work/'dex/classes.dex', 'classes.dex', ZIP_STORED)
    apk.write('downloads.js', 'assets/downloads.js')
    for file in sorted(web.rglob('*')):
        if file.is_symlink():
            raise ValueError(f'Web dizininde simgesel bağ var: {file}')
        if not file.is_file() or file.suffix == '.cjs' or any(segment.startswith('.') for segment in file.relative_to(web).parts):
            continue
        media = file.suffix in ('.mp3','.wav','.ogg','.woff','.woff2','.webp')
        apk.write(file, 'assets/web/'+file.relative_to(web).as_posix(), ZIP_STORED if media else ZIP_DEFLATED)
PY
"$TOOLS/zipalign" -f 4 "$WORK/content.apk" "$WORK/aligned.apk"
"$TOOLS/apksigner" sign --ks "$KEY" --ks-key-alias "$ALIAS" --ks-pass env:PDM_STORE_PASS \
    --key-pass env:PDM_KEY_PASS --v4-signing-enabled false --out "$WORK/signed.apk" "$WORK/aligned.apk"
"$TOOLS/apksigner" verify --verbose "$WORK/signed.apk"
"$TOOLS/zipalign" -c 4 "$WORK/signed.apk"
"$TOOLS/aapt2" dump badging "$WORK/signed.apk" > "$WORK/badging.txt"
grep -q "package: name='$PACKAGE' versionCode='$CODE' versionName='$VERSION'" "$WORK/badging.txt"
if grep -q '^uses-permission:' "$WORK/badging.txt"; then echo 'APK izin istememeli.' >&2; exit 1; fi
grep -E '^(package:|minSdkVersion:|targetSdkVersion:|launchable-activity:)' "$WORK/badging.txt"
mv "$WORK/signed.apk" "$OUT"
sha256sum "$OUT"
