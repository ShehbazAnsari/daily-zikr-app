cd /home/claude/reels6
for n in $(echo $1 | tr , ' '); do
 python3 -c "import comp9;comp9.video('$n')" && ffmpeg -y -loglevel error -i $n.v9.mp4 -i fin/$n.mp4 -map 0:v -map 1:a -c copy -movflags +faststart fin9/$n.tmp.mp4 && mv fin9/$n.tmp.mp4 fin9/$n.mp4 && rm $n.v9.mp4 && echo "done $n $(date +%T)"
done
echo ALLDONE
