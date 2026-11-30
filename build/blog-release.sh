#!/bin/sh
# Daily blog release (Zack, 2026-11-29: "set up an automated script that posts one new blog post every day").
# Posts are written ahead in hub/blog/posts/ with a future `date:`; hub/tools/blog.mjs keeps a post off the site until its
# date (Chicago time). launchd runs this every morning (~/Library/LaunchAgents/com.learnretro.blog-release.plist).
# It rebuilds the blog and, only when a post came due, publishes the blog pages and sitemap alone (--site hub-staged),
# so nothing else that is in progress in hub/ (the Edison and Goat builds, the game engine) goes out with it.
# Log: build/blog-release.log. Run it by hand the same way: sh build/blog-release.sh
cd "$(dirname "$0")/.." || exit 1
export PATH="/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin"
LOG=build/blog-release.log
exec >>"$LOG" 2>&1
echo "== $(date '+%Y-%m-%d %H:%M %Z')"

# Never ship someone else's staged work: stop if anything is already staged in hub/.
if [ -n "$(git -C hub diff --cached --name-only)" ]; then
  echo "Stopped: hub/ already has staged changes. Nothing released."; exit 1
fi

node hub/tools/blog.mjs || { echo "Stopped: the blog build failed. Nothing released."; exit 1; }

# A post is new when its page is not in the hub repo yet.
NEW=$(git -C hub ls-files --others --exclude-standard -- 'blog/*/index.html' | sed 's#blog/\(.*\)/index.html#\1#')
if [ -z "$NEW" ]; then echo "No post due today."; exit 0; fi

for s in $NEW; do git -C hub add "blog/$s" "blog/posts/$s.md"; done
git -C hub add blog/index.html blog/feed.xml sitemap.xml
TITLES=$(for s in $NEW; do sed -n 's/^title: //p' "hub/blog/posts/$s.md"; done | paste -sd ';' -)
echo "Releasing: $TITLES"
git -C hub diff --cached --stat
sh build/publish.sh --site hub-staged "Blog: $TITLES" || { echo "Stopped: publish failed."; exit 1; }

# Check each post is live and indexable: the page answers 200, has its canonical and no noindex, and the live sitemap
# lists it (Pages can take a minute or two).
for s in $NEW; do
  url="https://learnretro.com/blog/$s/"; ok=no
  for i in 1 2 3 4 5 6 7 8 9 10 11 12; do
    page=$(curl -s "$url?x=$i$$"); map=$(curl -s "https://learnretro.com/sitemap.xml?x=$i$$")
    if echo "$page" | grep -q "rel=\"canonical\" href=\"$url\"" && ! echo "$page" | grep -qi noindex && echo "$map" | grep -q "<loc>$url</loc>"; then ok=yes; break; fi
    sleep 20
  done
  echo "Live and indexable blog/$s/: $ok"
done
