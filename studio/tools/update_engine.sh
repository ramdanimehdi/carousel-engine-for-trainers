#!/bin/sh
# تحديث ملفات المحرر في مجلد عملك من أحدث نسخة مثبتة من الإضافة.
#
# الاستعمال من مجلد عملك (الذي فيه studio/ وreference/):
#   sh studio/tools/update_engine.sh --dry-run        يعرض ما سيتغير فقط
#   sh studio/tools/update_engine.sh                  ينسخ ملفات المحرر
#   sh studio/tools/update_engine.sh --from <مجلد>    المصدر مجلد آخر (نسخة git من المستودع مثلاً)
#
# يستبدل ملفات المحرر فقط: cfs-studio.html وtemplates.js وstyle-copy.js وpackage.json،
# وmotion/*.js (إلا my-scenes.js) وmotion/vendor وmotion/lab وmotion/fonts وmotion/previews،
# وtools/* وstyles/previews وreference/*.md التي تأتي مع الإضافة.
# لا يلمس ملفاتك أبداً: brand.js وbrand-photos.js وday.js وday-images.js وkeywords-log.md
# وuser-styles.js وstyles/*.json وmotion/my-scenes.js وarchive/ وmedia/.
# كل ملف يُستبدل تُحفظ نسخته القديمة في studio/archive/engine-backup-<التاريخ>/.
# قسم «تعديلات مجالي» في reference/method.md يُنقل إلى النسخة الجديدة كما هو.

set -u

DRY=0
SRC=""
while [ $# -gt 0 ]; do
  case "$1" in
    --dry-run|-n) DRY=1 ;;
    --from) shift; SRC="${1:-}" ;;
    -h|--help) sed -n '2,17p' "$0"; exit 0 ;;
    *) echo "خيار غير معروف: $1 (انظر --help)" >&2; exit 2 ;;
  esac
  shift
done

# مجلد العمل: المجلد الذي فيه studio/tools/ هذا
HERE=$(cd "$(dirname "$0")" && pwd)
WORK=$(cd "$HERE/../.." && pwd)
if [ ! -f "$WORK/studio/cfs-studio.html" ]; then
  echo "❌ لم أجد studio/cfs-studio.html في $WORK" >&2
  exit 1
fi

# المصدر: --from، أو المتغير CAROUSEL_ENGINE_SRC، أو أحدث نسخة مثبتة من الإضافة
if [ -z "$SRC" ]; then SRC="${CAROUSEL_ENGINE_SRC:-}"; fi
if [ -z "$SRC" ]; then
  SRC=$(ls -d "$HOME"/.claude/plugins/cache/*/carousel-engine-for-trainers/*/ 2>/dev/null | sort -V | tail -1)
fi
SRC=${SRC%/}
if [ -z "$SRC" ] || [ ! -f "$SRC/studio/cfs-studio.html" ]; then
  echo "❌ لم أجد نسخة مثبتة من الإضافة. ثبّتها أولاً، أو حدّد المصدر: --from <مجلد>" >&2
  exit 1
fi
SRC=$(cd "$SRC" && pwd)
if [ "$SRC" = "$WORK" ]; then
  echo "❌ المصدر هو مجلد العمل نفسه. شغّل الأداة من نسخة studio داخل مجلد عملك." >&2
  exit 1
fi

STAMP=$(date +%Y%m%d-%H%M%S)
BACKUP="$WORK/studio/archive/engine-backup-$STAMP"
TMP=$(mktemp -d 2>/dev/null || mktemp -d -t cfsupd)
trap 'rm -rf "$TMP"' EXIT INT TERM
: > "$TMP/new"; : > "$TMP/changed"; : > "$TMP/same"

# هل الملف من ملفات المحرر؟ (المسار نسبي إلى جذر الإضافة)
is_engine() {
  case "$1" in
    */node_modules/*|*/.DS_Store|*/__pycache__/*|*.pyc) return 1 ;;
    studio/motion/my-scenes.js) return 1 ;;
    studio/cfs-studio.html|studio/templates.js|studio/style-copy.js|studio/package.json) return 0 ;;
    studio/motion/vendor/*|studio/motion/lab/*|studio/motion/fonts/*|studio/motion/previews/*) return 0 ;;
    studio/motion/*.js) return 0 ;;
    studio/tools/*) return 0 ;;
    studio/styles/previews/*) return 0 ;;
    reference/*.md) return 0 ;;
  esac
  return 1
}

# قسم «تعديلات مجالي» الذي يضيفه سكيل الإعداد في آخر reference/method.md
KEEP_DOMAIN=""
if grep -q '^## تعديلات مجالي' "$WORK/reference/method.md" 2>/dev/null; then
  awk 'f||/^## تعديلات مجالي/{f=1;print}' "$WORK/reference/method.md" > "$TMP/domain"
  KEEP_DOMAIN=1
fi

(cd "$SRC" && find studio reference -type f 2>/dev/null) | sort > "$TMP/all"
while IFS= read -r f; do
  is_engine "$f" || continue
  CMPF="$SRC/$f"
  if [ "$f" = "reference/method.md" ] && [ -n "$KEEP_DOMAIN" ]; then
    { cat "$SRC/$f"; printf '\n'; cat "$TMP/domain"; } > "$TMP/method.expected"
    CMPF="$TMP/method.expected"
  fi
  if [ ! -e "$WORK/$f" ]; then
    echo "$f" >> "$TMP/new"
  elif cmp -s "$CMPF" "$WORK/$f"; then
    echo "$f" >> "$TMP/same"
  else
    echo "$f" >> "$TMP/changed"
  fi
done < "$TMP/all"

N_NEW=$(wc -l < "$TMP/new" | tr -d ' ')
N_CHG=$(wc -l < "$TMP/changed" | tr -d ' ')
N_SAME=$(wc -l < "$TMP/same" | tr -d ' ')

echo "المصدر: $SRC"
echo "مجلد العمل: $WORK"
echo "ملفات جديدة: $N_NEW | ملفات تتغير: $N_CHG | بلا تغيير: $N_SAME"
if [ "$N_NEW" -gt 0 ]; then echo "— جديد:"; sed 's/^/   + /' "$TMP/new"; fi
if [ "$N_CHG" -gt 0 ]; then echo "— يتغير:"; sed 's/^/   ~ /' "$TMP/changed"; fi

if [ "$DRY" -eq 1 ]; then
  echo "(تجربة فقط: لم يُنسخ شيء)"
  exit 0
fi
if [ "$N_NEW" -eq 0 ] && [ "$N_CHG" -eq 0 ]; then
  echo "✅ ملفات المحرر محدّثة أصلاً"
  exit 0
fi

# نسخة احتياطية لكل ملف سيُستبدل، ثم النسخ
while IFS= read -r f; do
  mkdir -p "$BACKUP/$(dirname "$f")"
  cp -p "$WORK/$f" "$BACKUP/$f"
done < "$TMP/changed"

cat "$TMP/new" "$TMP/changed" | while IFS= read -r f; do
  mkdir -p "$WORK/$(dirname "$f")"
  cp "$SRC/$f" "$WORK/$f"
done

if [ -n "$KEEP_DOMAIN" ] && ! grep -q '^## تعديلات مجالي' "$WORK/reference/method.md"; then
  printf '\n' >> "$WORK/reference/method.md"
  cat "$TMP/domain" >> "$WORK/reference/method.md"
  echo "↺ نُقل قسم «تعديلات مجالي» إلى reference/method.md الجديد"
fi

if [ "$N_CHG" -gt 0 ]; then echo "🗂 النسخ القديمة في: $BACKUP"; fi
echo "✅ حُدّثت ملفات المحرر. ملفاتك (brand.js وday.js وستايلاتك ومشاهدك) لم تُلمس."
echo "   افحص: cd studio && node tools/check.js"
