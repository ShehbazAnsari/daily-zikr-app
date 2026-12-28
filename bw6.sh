# bw6.sh <next 0|1> <preview date or -> <out folder>
set -e
cd /home/claude/daily-zikr-app && rm -rf dist-web
[ "$1" = 1 ] && export EXPO_PUBLIC_NEXT=1; [ "$2" != - ] && export EXPO_PUBLIC_PREVIEW_DATE=$2
EXPO_OFFLINE=1 npx expo export -c --platform web --output-dir dist-web >/tmp/wb6.log 2>&1 || { tail -30 /tmp/wb6.log; exit 1; }
mkdir $3; cp -r dist-web/. $3/; cd $3; mv _expo expo-static
sed -i 's#src="/_expo/#src="expo-static/#; s#href="/_expo/#href="expo-static/#g; s#href="/favicon#href="favicon#' index.html
for f in expo-static/static/js/web/*.js; do sed -i 's#"/assets/#"assets/#g' $f; done
echo $3 $(find . -path "*assets/next/*" | wc -l)
