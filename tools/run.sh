#!/bin/bash
# Her video için tek Gemini çağrısı; biten atlanır.
B=$(cd "$(dirname "$0")/.." && pwd); cd "$B/yt"
P=$(sed 's/__F__/p.txt/' ../tools/prompt.txt); export P
one(){ local vid=$1 d=batch/$1; [ -s txt/$vid.txt ] || return; [ -s $d/o.json ] && grep -q '"claims"' $d/o.json && return
 mkdir -p $d; cp txt/$vid.txt $d/p.txt; cd $d; local k; for k in 1 2; do timeout 300 agy -p "$P" --model gemini-3.8-flash-medium --print-timeout 290s > o.json 2>e.txt; grep -q '"claims"' o.json && grep -q -- "$vid" o.json && break; done; echo "$vid $(grep -c '"claim"' o.json)"; }
export -f one
cut -f1 sel.tsv | xargs -P 6 -I{} bash -c 'one "$1"' _ {}
