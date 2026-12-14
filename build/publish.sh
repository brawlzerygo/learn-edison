#!/bin/sh
# Publish Learn Edison to GitHub Pages on the brawlzerygo GitHub account.
#
# Runs in its own GitHub sign-in (~/.config/gh-brawlzerygo), so it never uses or changes any other GitHub login on
# this Mac, and it never edits the global git settings. It stops unless the signed-in account is brawlzerygo and the
# push destination is a brawlzerygo repository. This script is the only way Claude sessions may push (Zack,
# 2026-11-17): the project settings allow running it and still block raw `gh` and `git push`.
#
# First run: signs in (in the browser), creates the public repo brawlzerygo/learn-edison, pushes the site and turns on
# GitHub Pages. Later runs: commit any changes and push them; the live site updates a minute or two later.
#
# Usage: sh build/publish.sh ["what changed"]                  the Edison site (this folder, edison.learnretro.com)
#        sh build/publish.sh --site hub ["what changed"]       the learnretro.com hub (hub/, repo learn-retro)
#        sh build/publish.sh --site preview ["what changed"]   the preview of the Edison site (preview/, repo learn-edison-preview,
#                                                               edison-preview.learnretro.com): every change goes here first
#        sh build/publish.sh --site redirect ["what changed"]  learnedison.com, redirecting (redirect/, repo learnedison-redirect)
#        sh build/publish.sh --site site-preview ["what changed"]  the whole learnretro.com preview: hub, /edison/ and /goat/
#                                                               (site-preview/, repo learn-retro-preview, preview.learnretro.com)
#        sh build/publish.sh --site goat ["what changed"]      the Goat source (goat/, repo learn-goat, no Pages)
#        sh build/publish.sh --site play-preview ["what changed"]  the duel game's preview (play-preview/, built from play/ by
#                                                               play/tools/build_site.mjs; repo learn-retro-play-preview, noindex)
#        sh build/publish.sh --site play ["what changed"]      the duel game live (play-site/, repo learn-retro-play, play.learnretro.com)
#        sh build/publish.sh --site play-source ["what changed"]  the duel game's source (play/, PRIVATE repo learn-retro-play-source,
#                                                               no Pages): its full history, tools and mock-ups, backed up
#        sh build/publish.sh --source "what changed"           one step for the source (Zack, 2026-11-26: "make committing and pushing
#                                                               source one step"): commits and pushes play/ (--site play-source), then
#                                                               this folder (learn-edison). Doesn't touch the live game or the sites.
# Since 2026-11-23 (Zack: one domain) --site hub also assembles /edison/ and /goat/ into the hub (build/assemble.mjs).
# hub/, redirect/, goat/ and site-preview/ are their own git repos inside this folder (ignored by this repo);
# same account, same checks.
set -e
SELF="$(cd "$(dirname "$0")" && pwd)/$(basename "$0")"
if [ "$1" = "--source" ]; then
  msg="${2:-Update the source}"
  echo "== play/ source"; sh "$SELF" --site play-source "$msg"
  echo "== learn-edison source"; sh "$SELF" "$msg"
  exit 0
fi
cd "$(dirname "$0")/.."
ROOTDIR="$(pwd)"
export GH_CONFIG_DIR="$HOME/.config/gh-brawlzerygo"
OWNER=brawlzerygo
REPO=learn-edison
DESC="A free, open-source site for learning Edison format Yu-Gi-Oh! (April 2010)"
if [ "$1" = "--site" ]; then
  case "$2" in
    hub) node build/prerender.mjs && python3 build/check_js.py && (cd goat && python3 build/check_js.py && node build/prerender.mjs) && node build/assemble.mjs --live || { echo "The site build failed. Not publishing."; exit 1; }
      cd hub; REPO=learn-retro; DESC="Learn Retro Yu-Gi-Oh!: free courses for retro formats" ;;
    hub-home) # The hub's home page alone: no site build, so /edison/ and /goat/ (the engine included) stay as published.
      cd hub; REPO=learn-retro; ONLY=index.html; DESC="Learn Retro Yu-Gi-Oh!: free courses for retro formats" ;;
    hub-staged) # Only what is already staged in hub/ (git add / update-index): a surgical change on top of what is live.
      cd hub; REPO=learn-retro; STAGED=1; DESC="Learn Retro Yu-Gi-Oh!: free courses for retro formats" ;;
    site-preview) [ -n "$PUSHONLY" ] || { node build/prerender.mjs && python3 build/check_js.py && (cd goat && python3 build/check_js.py && node build/prerender.mjs) && node build/assemble.mjs --preview; } || { echo "The preview build failed. Not publishing."; exit 1; }
      cd site-preview; REPO=learn-retro-preview; DESC="Preview of learnretro.com: the hub, /edison/ and /goat/ (not indexed)" ;;
    preview) node build/make-redirects.mjs || exit 1
      cd preview; REPO=learn-edison-preview; DESC="edison-preview.learnretro.com now redirects to preview.learnretro.com/edison/" ;;
    redirect) node build/make-redirects.mjs || exit 1
      cd redirect; REPO=learnedison-redirect; DESC="learnedison.com now redirects to learnretro.com/edison/" ;;
    play-preview) [ -n "$PUSHONLY" ] || node play/tools/build_site.mjs --preview || { echo "The game build failed. Not publishing."; exit 1; }
      cd play-preview; REPO=learn-retro-play-preview; DESC="Preview of play.learnretro.com, the Learn Retro duel simulator (not indexed)" ;;
    play) node play/tools/check_shots.mjs ${PUSHONLY:+play-site} || exit 1   # every What's new line has its annotated picture or a reason (game-design, Dec 5)
      [ -n "$PUSHONLY" ] || node play/tools/build_site.mjs --live || { echo "The game build failed. Not publishing."; exit 1; }
      cd play-site; REPO=learn-retro-play; DESC="Learn Retro Play: duel the computer in Edison and Goat format Yu-Gi-Oh!" ;;
    play-public) # The game's public source (AGPL-3.0, required once the YGOPro engine is live; Zack, 2026-11-30: "yes prep the repo").
      # play/tools/export_public.mjs copies play/ minus mock-ups and checks it for player names and keys; the repo is created PUBLIC.
      node play/tools/export_public.mjs || { echo "The public copy is not clean. Not publishing."; exit 1; }
      cd play-public; REPO=learn-retro-play-code; DESC="Source code of Learn Retro Play (play.learnretro.com), AGPL-3.0. Card rules by YGOPro (edo9300, Project Ignis)"; NOPAGES=1 ;;
    play-source) cd play; REPO=learn-retro-play-source; DESC="Source of Learn Retro Play (play.learnretro.com): the duel game client, tools and mock-ups"; NOPAGES=1; PRIVATE=1 ;;
    goat) cd goat; python3 build/check_js.py || { echo "Fix the JavaScript errors above. Not publishing."; exit 1; }
      REPO=learn-goat; DESC="Source of the Goat format course at learnretro.com/goat/"; NOPAGES=1 ;;
    *) echo "Unknown site: $2 (use hub, hub-home, hub-staged, site-preview, preview, redirect, goat, play-preview, play, play-source or play-public)"; exit 1 ;;
  esac
  shift 2
  [ -d .git ] || git init -q -b main
fi
# Commits are made as brawlzerygo with its no-reply address in every repo (never this Mac's own name and address).
git config user.email >/dev/null 2>&1 && [ "$(git config --local user.email)" = "brawlzerygo@users.noreply.github.com" ] || { git config --local user.email brawlzerygo@users.noreply.github.com; git config --local user.name brawlzerygo; }

# Since 2026-11-23 the Edison site is built for learnretro.com/edison/ (Zack: one domain). Until the live switch turns
# edison.learnretro.com into a redirect, publishing this repo as its own site would break it, so stop here.
# Since the live switch (2026-11-23) this repo's Pages serve only docs/: redirects from edison.learnretro.com into
# learnretro.com/edison/ (build/make-redirects.mjs). The Edison site itself goes live with --site hub.
if ! gh auth status --hostname github.com >/dev/null 2>&1; then
  echo "Sign in to GitHub as $OWNER in the browser that opens."
  echo "If asked whether to authenticate Git with your GitHub credentials, answer No."
  gh auth login --hostname github.com --git-protocol https --web
fi
user=$(gh api user --jq .login)
[ "$user" = "$OWNER" ] || { echo "Signed in to GitHub as $user, not $OWNER. Stopping without publishing."; exit 1; }

# Pushes use this sign-in for this command only.
push() { git -c credential.helper= -c 'credential.helper=!gh auth git-credential' push "$@"; }

# The remote is named "source" in the top folder (the learn-edison repo) and "origin" everywhere else (2026-11-29):
# Claude Code names a project after its folder's "origin" repo, and Zack wants the top folder to show as "Learn Retro".
REMOTE=origin
if [ "$REPO" = "learn-edison" ]; then REMOTE=source; fi
if ! git remote get-url "$REMOTE" >/dev/null 2>&1; then
  if ! gh repo view "$OWNER/$REPO" >/dev/null 2>&1; then
    gh repo create "$OWNER/$REPO" $([ -n "$PRIVATE" ] && echo --private || echo --public) \
      --description "$DESC" \
      --homepage "https://$OWNER.github.io/$REPO/"
  fi
  git remote add "$REMOTE" "https://github.com/$OWNER/$REPO.git"
fi

# Only ever push to a brawlzerygo repository.
origin=$(git remote get-url "$REMOTE")
case "$origin" in
  https://github.com/$OWNER/*) ;;
  *) echo "The push destination is $origin, not a $OWNER repository. Stopping without publishing."; exit 1 ;;
esac

# The Edison site: stop on any JavaScript syntax error, so a broken page never goes live (2026-11-22).
# The Edison site: write every page as its own HTML file first (clean URLs and SEO, 2026-11-22), so the published
# pages always match the app.
# The hub: build the blog pages and sitemap from blog/posts/ (drafts stay unpublished).
if [ "$REPO" = "learn-retro" ] && [ -z "$ONLY$STAGED" ]; then node tools/blog.mjs || { echo "The blog build failed. Not publishing."; exit 1; }; fi
if [ "$REPO" = "learn-edison" ] && [ -z "$PUSHONLY" ]; then node build/prerender.mjs && node build/make-redirects.mjs || { echo "The pre-render failed. Not publishing."; exit 1; }; fi
if [ "$REPO" = "learn-edison" ] && [ -z "$PUSHONLY" ]; then python3 build/check_js.py || { echo "Fix the JavaScript errors above. Not publishing."; exit 1; }; fi
if [ -n "$STAGED$PUSHONLY" ]; then
  :
elif [ -n "$ONLY" ]; then
  git diff --cached --quiet || { echo "Other changes are already staged here. Not publishing."; exit 1; }
  git add -- "$ONLY"
else
  git add -A
fi
[ -n "$PUSHONLY" ] || git diff --cached --quiet || git commit -q -m "${1:-Update the site}"
# the game's push stamp (Zack, 2026-12-08): open games compare it to show New version ready, even when the cache number didn't change
if [ "$REPO" = "learn-retro-play" ] || [ "$REPO" = "learn-retro-play-preview" ]; then
  B=$(date +%s); perl -0pi -e 's/\n<meta name="lr-build" content="\d+">//; s/<meta charset="utf-8">/<meta charset="utf-8">\n<meta name="lr-build" content="'"$B"'">/' index.html
  # every game file's address carries this push's stamp too (Zack, 2026-12-12: "there should not be any risk that they're on a previous
  # version"): ?v=789 becomes ?v=789&b=<stamp> in every page, script and style, so a push that keeps its cache number still loads new files
  # after Restart; before, the page came fresh but its scripts came from the browser's 10-minute copy, so the old game showed and no banner
  grep -rlE '[?]v=[0-9]+' --include='*.html' --include='*.js' --include='*.css' --include='*.webmanifest' --exclude-dir=.git --exclude-dir=vendor . | while IFS= read -r f; do perl -pi -e 's/\?v=(\d+)(?:&b=\d+)?/?v=$1&b='"$B"'/g' "$f"; done
  git add -A && git commit -q -m "Build stamp $B"
fi
# PUSHONLY=1: no build, no new commit, only push what this repo already has (with REWRITE=1 after a history scrub, 2026-11-30).
# REWRITE=1: a one-time force push after rewriting this repo's own history (Zack, 2026-11-24: scrubbing the Mac's
# name from early commits). --force-with-lease refuses if GitHub has commits this copy hasn't seen. The brawlzerygo
# checks above still apply.
if [ "$REWRITE" = "1" ]; then push --force-with-lease -u "$REMOTE" main; else push -u "$REMOTE" main; fi

# The game preview is served by Cloudflare Pages since 2026-12-13 (Zack: "yes we can move it"): GitHub Pages republished all ~360 MB on
# every push (5 to 6 minutes, and it sometimes failed); Cloudflare uploads only the files that changed. The git push above stays as the
# backup copy. Key: CLOUDFLARE_API_TOKEN in .env (Pages edit only). Project learn-retro-play-preview, address preview-play.learnretro.com.
if [ "$REPO" = "learn-retro-play-preview" ]; then
  out=$(CLOUDFLARE_API_TOKEN=$(grep '^CLOUDFLARE_API_TOKEN=' "$ROOTDIR/.env" | cut -d= -f2-) CLOUDFLARE_ACCOUNT_ID=4c4789ebe535780ad35f1d49fd31b94e \
    npx -y wrangler@4 pages deploy . --project-name learn-retro-play-preview --branch main --commit-dirty=true 2>&1); rc=$?
  echo "$out" | grep -E 'Success|Deployment complete|rror' | tail -3
  [ $rc -eq 0 ] || { echo "The Cloudflare upload failed (the git backup was pushed)."; exit 1; }
  echo "Published. The preview is live now: https://preview-play.learnretro.com/"
  exit 0
fi
# The live game moved to Cloudflare Pages too (Zack, 2026-12-13: "push now and move to cf after"): project learn-retro-play,
# address play.learnretro.com. Unlike the preview it doesn't exit here: the ship and release steps below still run.
if [ "$REPO" = "learn-retro-play" ]; then
  out=$(CLOUDFLARE_API_TOKEN=$(grep '^CLOUDFLARE_API_TOKEN=' "$ROOTDIR/.env" | cut -d= -f2-) CLOUDFLARE_ACCOUNT_ID=4c4789ebe535780ad35f1d49fd31b94e \
    npx -y wrangler@4 pages deploy . --project-name learn-retro-play --branch main --commit-dirty=true 2>&1); rc=$?
  echo "$out" | grep -E 'Success|Deployment complete|rror' | tail -3
  [ $rc -eq 0 ] || { echo "The Cloudflare upload of the live game failed (the git backup was pushed). Run the publish again."; exit 1; }
fi

# The live game just went out: move every In queue card on the Design Queue to Shipped (Zack, 2026-12-04: the ship step
# must happen on every push, however a card got into the queue). notes/ is local only, so this is skipped where it isn't.
if [ "$REPO" = "learn-retro-play" ] && [ -f "$ROOTDIR/notes/sessions/game-design/design-queue/app/ship.mjs" ]; then
  node "$ROOTDIR/notes/sessions/game-design/design-queue/app/ship.mjs" --auto || echo "Couldn't update the Design Queue; run ship.mjs --ver by hand."
fi

# A game preview is up: list In queue cards not yet marked Ready to ship, so the builder marks what is in this preview
# (ready.mjs) and nothing stays "In progress" once it's built (Zack, 2026-12-04).
if [ "$REPO" = "learn-retro-play-preview" ] && [ -f "$ROOTDIR/notes/sessions/game-design/design-queue/index.html" ]; then
  node -e 'const s=require("fs").readFileSync(process.argv[1],"utf8");const n=[...s.matchAll(/^  (\{.*\}),$/gm)].map(m=>{try{return JSON.parse(m[1])}catch{return null}}).filter(x=>x&&x.lane==="queue"&&!x.ready);if(n.length)console.log("Design Queue: In queue cards not marked ready. If this preview has them, run: node notes/sessions/game-design/design-queue/app/ready.mjs "+n.map(x=>JSON.stringify(x.t)).join(" "))' "$ROOTDIR/notes/sessions/game-design/design-queue/index.html" || true
fi

# Keep the repo's GitHub description and website current on every publish (2026-11-24: learn-retro's had gone blank).
site="https://$OWNER.github.io/$REPO/"; [ -f CNAME ] && site="https://$(head -n 1 CNAME | tr -d '[:space:]')/"
[ "$REPO" = "learn-retro" ] && DESC="Learn Retro Yu-Gi-Oh!: free courses, card search, deck lists, rules and a duel simulator for retro formats, starting with Edison (2010) and Goat (2005)."
gh api -X PATCH "repos/$OWNER/$REPO" -f "description=$DESC" -f "homepage=$site" >/dev/null 2>&1 && echo "Description set." || echo "Couldn't set the repo description (the publish itself went through)."

# A source-only repo (learn-goat) stops here: the site itself is published inside learnretro.com by --site hub.
if [ -n "$NOPAGES" ]; then echo "Pushed https://github.com/$OWNER/$REPO (source only, no Pages)."; exit 0; fi
# Turn on GitHub Pages (the main branch, root folder) the first time.
if ! gh api "repos/$OWNER/$REPO/pages" >/dev/null 2>&1; then
  gh api -X POST "repos/$OWNER/$REPO/pages" -f "source[branch]=main" -f "source[path]=/" >/dev/null
  echo "GitHub Pages is on."
fi
# learn-edison serves docs/ (the redirects), not the repository root.
if [ "$REPO" = "learn-edison" ]; then gh api -X PUT "repos/$OWNER/$REPO/pages" -f "source[branch]=main" -f "source[path]=/docs" >/dev/null && echo "Pages source: main /docs (redirects)."; fi
# Custom domain (the CNAME file: edison.learnretro.com since 2026-11-22, learnedison.com before): make sure Pages uses it, and turn on HTTPS once
# GitHub has issued the certificate (that can take up to a day after the DNS change; until then this step just waits).
if [ -f CNAME ]; then
  domain=$(head -n 1 CNAME | tr -d '[:space:]')
  # RECERT=1: GitHub never issued this domain's certificate (2026-12-01: preview-play.learnretro.com served the github.io one for a day).
  # Removing the custom domain and setting it again makes GitHub start the certificate over.
  if [ "$RECERT" = "1" ]; then gh api -X PUT "repos/$OWNER/$REPO/pages" -F cname=null >/dev/null 2>&1 && echo "Custom domain cleared, setting it again to restart the certificate."; sleep 5; RECERTED=1; fi
  current=$(gh api "repos/$OWNER/$REPO/pages" --jq '.cname // ""' 2>/dev/null || true)
  if [ "$current" != "$domain" ]; then
    gh api -X PUT "repos/$OWNER/$REPO/pages" -f "cname=$domain" >/dev/null && echo "Custom domain set: $domain"
  fi
  if gh api -X PUT "repos/$OWNER/$REPO/pages" -F https_enforced=true >/dev/null 2>&1; then
    echo "HTTPS is on for $domain."
  else
    echo "HTTPS for $domain isn't ready yet (GitHub is still issuing the certificate). Publish again later to turn it on."
  fi
  # GitHub records the domain change as commits on the repo (Delete CNAME, Create CNAME): take them, so the next push isn't refused
  if [ -n "$RECERTED" ]; then sleep 5; git fetch -q "$REMOTE" main && git merge -q --ff-only FETCH_HEAD && echo "Took GitHub's CNAME commits."; fi
  echo "Published. The live site updates in a minute or two: https://$domain/"
else
  echo "Published. The live site updates in a minute or two: https://$OWNER.github.io/$REPO/"
fi
