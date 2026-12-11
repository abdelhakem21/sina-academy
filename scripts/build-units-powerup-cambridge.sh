#!/usr/bin/env bash
# Build the three-tab unit pages for Power Up 2 and Cambridge Primary Path 1.
# Arabic unit titles live here because they are not in the level JSON.
# Usage: bash scripts/build-units-powerup-cambridge.sh [first-unit] [last-unit]

cd "$(dirname "$0").."
declare -A AR_PU=( [1]="يوم في المزرعة" [2]="أسبوعي" [3]="وقت الاحتفال" [4]="العائلة في البيت" [5]="عالم الحيوان" [6]="طقسنا" [7]="لنطبخ!" [8]="حول المدينة" [9]="تغيير كبير" )
declare -A AR_CPP=( [1]="ما هي الأسرة؟" [2]="كيف تكون المدرسة؟" [3]="ما هي الكائنات الحية؟" [4]="ما هو الصديق؟" [5]="كيف نستمتع؟" [6]="كيف نساعد؟" [7]="لماذا نحتاج النباتات والحيوانات؟" [8]="ما هو الخيال؟" [9]="لماذا نحتاج الملابس؟" )
for n in $(seq ${1:-1} ${2:-9}); do
  python3 scripts/build-unit-tabs.py --data data/power-up/level-2.json --unit $n --out primary-2/power-up/unit-$n --level-href ../index.html --course "Power Up" --stage "Primary 2" --img assets/od/pu2/u$n --book-slug power-up-2 --games-href ../games/unit-$n.html --title-ar "${AR_PU[$n]}" | tail -1
  python3 scripts/build-unit-tabs.py --data data/cambridge-primary-path/level-1.json --unit $n --out primary-1/cambridge-primary-path/unit-$n --level-href ../index.html --course "Cambridge Primary Path" --stage "Primary 1" --img assets/od/cpp1/u$n --book-slug cambridge-primary-path-1 --games-href ../games/unit-$n.html --title-ar "${AR_CPP[$n]}" | tail -1
done
