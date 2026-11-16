# X ads

Paid video posts on X that send people to the Mac App Store page. Started 2026-11-07.

## Account

- X Ads account `18ce53vdtrc`, posting as @baudehlo. Billed in CAD.
- App Store Connect provider token (`pt`): `128718619`. Confirmed 2026-11-07 against a link made in App Store Connect.

## Campaign "SimpleSpread — Mac desktop — test 1"

- Goal: website traffic (link clicks), auto bid, paid per 1,000 impressions.
- Campaign ID 42980425, published 2026-11-07. CA$20 a day, capped at CA$280, Nov 7 to Nov 21, 2026.
- Places: United States and Canada. Language: English.
- Devices: Web only (iOS and Android are off). "Optimize targeting" is off, so X does not widen the audience.
- X cannot target macOS. Device model and OS version only cover phones. Mac users are reached through:
  - follower look-alikes: @9to5mac @MacRumors @appleinsider @macworld @iMore @viticci @gruber @reneritchie @macstoriesnet
  - keywords: macbook, macos, mac app, imac, mac mini, mac studio, mac app store, apple numbers, excel for mac, macos tahoe
- Estimated audience: 770k to 870k over 30 days.

## Ads

Each video gets its own `ct=` value, so App Store Connect can count it separately
(Analytics > Acquisition > Campaigns).

| Ad | Video | Link |
|---|---|---|
| Still opening — 16x9 — v1 | `video/out/simplespread-16x9.mp4` | `https://apps.apple.com/app/apple-store/id6824562767?pt=128718619&ct=x-desktop-stillopening&mt=12` |
| AI commission — 16x9 — v1 (on since 2026-11-08) | `video/out/simplespread-ai-commission-16x9.mp4` | `https://apps.apple.com/app/apple-store/id6824562767?pt=128718619&ct=x-desktop-aicommission&mt=12` |
| AI pivot — 16x9 — v1 (on since 2026-11-08) | `video/out/simplespread-ai-pivot-16x9.mp4` | `https://apps.apple.com/app/apple-store/id6824562767?pt=128718619&ct=x-desktop-aipivot&mt=12` |

Post text (v1):

> Double-clicked a CSV and still waiting for it to open?
>
> SimpleSpread opens spreadsheets on your Mac in under a second. It opens Excel files and has 158 functions, charts and pivot tables. One purchase covers Mac and iPad.

Headline: "SimpleSpread: the Mac spreadsheet that opens in under a second". Button: Learn More.

Post text (AI commission):

> The boss wants commission for every rep by five: 5% up to $10k, 7% up to $50k, 10% above.
>
> Ask your AI assistant instead. SimpleSpread lets it edit the spreadsheet open on your Mac. You watch every change, and ⌘Z undoes it.

Headline: "SimpleSpread: your AI assistant edits the sheet, you watch". Button: Learn More.

Post text (AI pivot):

> The boss wants sales by region, by month, for the 3 o'clock meeting.
>
> Skip the pivot table tutorial and ask your AI assistant. SimpleSpread lets it build the pivot table and chart in the spreadsheet open on your Mac. You watch every change, and ⌘Z undoes it.

Headline: "SimpleSpread: ask your AI for a pivot table, watch it build". Button: Learn More.

All three ads share one ad group and its budget, so X decides how much each one is shown.

**The two AI ads were paused until version 2.3.0 went on sale in the Mac App Store (2026-11-08).** 2.3.0 is the first App Store build with
the MCP server and its chart and pivot tools (2.2.1 was replaced before review). The store sold 2.0.4 when the ads were
added. Apple review was taking weeks, not days, in November 2026. Don't name Claude or another AI company in the copy. Don't write
"your data stays on your Mac": the AI service still sees the cells it reads.

## How to judge it

- Count App Store sales for each campaign, not X clicks. Paid clicks on X include many bots.
- After the first week, stop any ad that costs more than about US$25 per sale. At $14.99, a sale is worth about US$12.74 after Apple's 15% cut.

## Campaign "SimpleSpread — Mac desktop — free trial" (ID 43043911)

Made 2026-11-13, after 2.4.0 (free download, 14-day trial, one-time unlock) went on sale. A copy of test 1, with the same
audience and settings. CA$20 a day, capped at CA$420, Nov 13 to Dec 4, 2026, so that the first trials end while it is still running.

Test 1 result, Nov 7 to 11, while the app cost $14.99: CA$92.36 spent, 22,862 views, 102 clicks, **no purchases**.
Still opening: 58 clicks (0.47%). AI pivot: 44 clicks (0.45%). AI commission: 829 views and 0 clicks; Matt paused it.

| Ad | Video | Link |
|---|---|---|
| Still opening — 16x9 — free trial | `video/out/simplespread-16x9.mp4` | `https://apps.apple.com/app/apple-store/id6824562767?pt=128718619&ct=x-desktop-stillopening-trial&mt=12` |
| AI pivot — 16x9 — free trial | `video/out/simplespread-ai-pivot-16x9.mp4` | `https://apps.apple.com/app/apple-store/id6824562767?pt=128718619&ct=x-desktop-aipivot-trial&mt=12` |

Headline for both: "SimpleSpread for Mac: free to try for 14 days". Button: Download. The text is the old text, with "Free to try for
14 days" replacing the purchase line. Judge it by downloads AND unlocks for each `ct=`: a free download is easy, and the unlock is the sale.
