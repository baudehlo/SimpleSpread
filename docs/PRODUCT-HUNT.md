# Product Hunt

## First launch (2026-10-11)

- Page: https://www.producthunt.com/products/simplespread. Tagline: "Native, open source Mac spreadsheet".
- 80 points, #14 of the day, 51 followers (as of 2026-11-16). The website link is the GitHub repo.
- Comments praised the native, small app and the CSV formula-injection handling. One person asked for pivot tables, and
  they shipped days later. Charts were listed as missing.

## Second launch: what's new

Since Oct 11 (1.3 to 2.4.1):

- **AI agents (MCP)**: Settings ▸ Agents. Any MCP client reads and edits the open spreadsheet live: cells, formatting,
  charts, pivot tables, screenshots. One undo step for each agent edit. See [AGENTS.md](AGENTS.md).
- **Charts**: seven types, made from the selection or kept from Excel files.
- **Pivot tables** with a Fields panel like Excel's, date grouping, and pivots from Excel kept intact.
- **iPad app** (new platform), with one purchase covering Mac and iPad.
- **Old .xls files** (Excel 97–2003) open. This came from a contributor PR.
- **Mac App Store**: free for 14 days, then US$9.99 once. The GitHub build is still free and MIT.

## Rules and timing

Product Hunt's current rule ([Relaunch your product](https://help.producthunt.com/en/articles/17734411-7-relaunch-your-product),
2026-11) is a two-month gap for the same product URL. The two months end on **2026-12-11**.

- Before then, the submit flow asks for a *relaunch request*. The team reviews it and replies by email. Approval doesn't
  promise a homepage feature.
- Qualifying updates: a major new feature, a new platform, or a new version. A new pricing plan alone doesn't count. We
  have all three that count.
- Use the "Launching again?" box and pick SimpleSpread, so the launch joins the existing page and its 51 followers get
  notified. Don't make a new product page or use a different URL to dodge the check. Product Hunt removes launches that do.
- Upvotes and ranking start from zero.

**Plan (decided 2026-11-16): launch on Tuesday 2026-12-15, with no relaunch request.**

- Dec 11 is a Friday, and Friday and weekend launches get less traffic. Tuesday Dec 15 is the first good weekday after
  the gap. December has fewer big launches, so the same votes rank higher.
- No review that could refuse it or leave it off the homepage.
- The four weeks give time for the real agent screen recording and the gallery.
- The X free-trial campaign ends Dec 4. Its downloads and unlocks show which pitch works before the copy is final.
- Launches go live at 12:01 am Pacific time. Fallback: Wednesday Dec 16. After that, launch in January, not over the holidays.

### Relaunch request text

Not needed for a Dec 15 launch. Kept in case Product Hunt asks anyway.

> SimpleSpread launched on Oct 11 as a native, open source Mac spreadsheet (#14 of the day). Since then we've shipped
> eight releases. The big change is a built-in MCP server: AI assistants can read and edit the spreadsheet you have
> open, including formulas, charts and pivot tables, while you watch, and ⌘Z undoes each change. Also new: an iPad app,
> charts, pivot tables with a Fields panel like Excel's (a commenter asked for them on our first launch), and import of
> old .xls files. It's now in the Mac App Store as well as on GitHub, and it's still MIT open source.

## Listing

**Name:** SimpleSpread

**Tagline** (60 max). Pick one:

- "The Mac spreadsheet your AI assistant edits while you watch" (59) ← recommended
- "Ask your AI for a pivot table. Watch it build in your sheet." (60)
- "A native Mac and iPad spreadsheet your AI can work in" (53)

**Description** (500 max, 368):

> SimpleSpread is a native spreadsheet for Mac and iPad that opens Excel files in under a second. New since our first
> launch: AI assistants can read and edit the sheet you have open, through a built-in MCP server. You watch every
> formula, chart and pivot table appear, and ⌘Z undoes it. Also new: charts, pivot tables, an iPad app, old .xls
> files. Still MIT open source.

**Topics:** Mac, Spreadsheets, Artificial Intelligence, Developer Tools (or Productivity), Open Source.

**Pricing:** Free options. (GitHub: free. App Store: 14-day free trial, then US$9.99 once.)

**Links:**

- Main: `https://apps.apple.com/app/apple-store/id6824562767?pt=128718619&ct=producthunt-2&mt=12`
- Also: https://github.com/baudehlo/SimpleSpread and https://mz-industries.com/simplespread/mcp/

The `ct=producthunt-2` value lets App Store Connect count Product Hunt downloads and unlocks on their own
(Analytics ▸ Acquisition ▸ Campaigns), as with the X ads ([X-ADS.md](X-ADS.md)).

### Gallery

Product Hunt shows a video as the first item and takes it as a YouTube link, so upload the videos to YouTube (unlisted is fine).

1. **Video:** the real recording (item 2) is the one to lead with. The cartoon `video/out/simplespread-ai-pivot-16x9.mp4`
   (28.5 s) got about the same clicks on X as "Still opening" (0.45%); link it in the maker comment. Don't use
   "AI commission": it got 0 clicks from 829 views.
2. **The real screen recording:** `video/out/simplespread-real-demo-16x9.mp4` (43 s). Claude Code, in Terminal, works on
   a sales sheet in SimpleSpread 2.4.1 through the MCP server. It adds a Revenue formula column, builds a pivot table of
   revenue by region and month in dollars, and puts a column chart below it. Asked "break it down by product instead",
   it changes the pivot table. Undo then steps back through the agent's edits to regions. The waits are sped up (the
   video says so). Product Hunt shows one video in the gallery; use this one, and link the cartoon in the maker comment.
3. Mac screenshots from `.shots/final-mac/` (sized for the App Store; crop or pad them to 1270×760).
4. An iPad screenshot (`docs/ipad-screenshot.png`, or one from `.shots/final-ipad/`).
5. "Still opening…" (`video/out/simplespread-16x9.mp4`) as a link in the maker comment. The gallery takes only one video.

**Thumbnail:** the app icon, 240×240. An animated GIF under 3 MB is allowed: try cells filling in as the agent writes.

### Maker comment

Post it right when the launch goes live.

> Hi again, Product Hunt 👋
>
> SimpleSpread launched here on Oct 11 as a native, open source Mac spreadsheet. Thank you for the feedback. Someone
> asked for pivot tables, and they shipped a few days later. Charts followed.
>
> The big new thing: **your AI assistant can now work in the spreadsheet you have open.** Turn on Settings ▸ Agents,
> paste one line into Claude Code, Cursor or any MCP client, and ask "make me sales by region by month, with a chart".
> You watch the cells, the pivot table and the chart appear in your window. Each change is one undo step, and nothing
> gets overwritten without asking.
>
> Also new since last time:
> • An iPad app, with one purchase covering both
> • Charts (7 types) and pivot tables with a Fields panel like Excel's
> • Opens old .xls files (thanks to a contributor's PR)
> • Still under 9 MB, and still opens files in under a second
>
> It's still MIT open source and free to build or download from GitHub. The App Store version is free for 14 days,
> then US$9.99 once, with no subscription. After the trial it still opens, views, sorts and filters any spreadsheet.
>
> Tell me what you'd ask an agent to do in a spreadsheet. I'll be here all day.

**Wording rules** (from the X ads and the App Store listing):

- Don't write "your data stays on your Mac": the AI service still sees the cells it reads. "SimpleSpread itself never
  connects to the internet" is true.
- The X ads leave out Claude and other AI companies' names. On Product Hunt, naming the MCP clients helps people see it
  works with what they use. That's Matt's call; to leave them out, write "any MCP client".
- Every number must match the README (158 functions, 8.6 MB, the open times).

## Before launch day

- [ ] Schedule for Tuesday Dec 15. The two months are up on Dec 11.
- [ ] Upload the real recording to YouTube (unlisted is fine), and the pivot cartoon for the maker comment.
- [ ] Make the gallery images at 1270×760, and the thumbnail.
- [ ] Schedule the launch in Product Hunt's flow. Update the product page's links and description to the current ones.
- [ ] Check that the App Store page and the GitHub release both show the latest version (2.4.1).
- [ ] Write the posts for X, Mastodon/Bluesky, Hacker News (a Show HN on another day; don't ask for upvotes), and
      r/macapps. Link the Product Hunt page, and don't ask for upvotes. Product Hunt penalises vote rings.
- [ ] Email or DM the people who commented on the first launch, plus the 51 followers' notification.
- [ ] Clear the day: answer every comment within the hour.

## How to judge it

- Downloads AND unlocks for `ct=producthunt-2` in App Store Connect, over the first 14 days (the trial length), plus
  GitHub release downloads and stars that week.
- Compare with the first launch: 80 points, #14.
