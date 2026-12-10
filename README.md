# Fairway Legends ⛳

A golf game that runs in the browser. It's plain HTML, CSS and JavaScript, so there is nothing to build or install.

## Project structure
| Path | What's in it |
|---|---|
| `index.html` | The page markup and the list of scripts, loaded in order |
| `css/main.css` | Layout and component styles |
| `css/theme.css` | The "retro clubhouse arcade" look: fonts, chunky buttons, motion, cursors |
| `fonts/` | Self-hosted Pixelify Sans and Nunito (SIL Open Font License, see `fonts/OFL.txt`) |
| `js/core/` | Shared helpers, preferences, profiles and saving, sound, game feel (shake/vibration) |
| `js/data/` | Clubs and abilities, cosmetics catalogue, courses and hole generation |
| `js/render/` | Drawing: golfer (poses, outfits, Forms), cosmetics, particles, the course and camera |
| `js/game/` | Match state, physics, computer golfers, turn flow, input |
| `js/ui/` | Screens: title, setup, customize, shop, locker, progression, boxes, hub, HUD, quality-of-life |
| `js/net/` | Accounts and cloud saves, trading, tournaments, players online, online rooms and chat |
| `js/main.js` | The main loop and start-up |
| `server.js`, `accounts.js`, `league.js` | The Node server (never sent to browsers) |

The scripts share one global scope and must stay in the order listed in `index.html`.
The server sends the files compressed (Brotli/gzip) and uses ETags, so returning players only re-download files that changed.

## Settings, controls and pause
- **⚙️ Settings** (title screen corner, or the in-game menu): sound and volume, screen shake, vibration on phones, motion (Auto follows the device's Reduce Motion setting), graphics quality, retro cursor, first-round tips and computer-turn speed. Saved on the device.
- **Pause:** Esc, P or ☰ Menu pauses a local round. Computer turns and the clock stop until you resume. Switching tabs or locking the phone also pauses. Online rounds can't pause for everyone.
- **Keyboard:** press **?** to see every control, and **M** to mute.
- **⚡ Quick Play** starts a round straight from the title screen with your last match settings.
- **Personal bests:** your best score on each course (for each number of holes) shows on the course cards, and the results screen celebrates a new best.
- **First-round tips** walk new players through aiming, clubs and the swing meter. Turn them back on in Settings.

## Play solo or on one device
Run `node server.js` and open the address it prints (opening `index.html` directly also works, but the custom fonts may not load). Up to 4 people can take turns on one device, with or without computer opponents.

## Play online with friends
Online play needs Node.js 18 or newer. No npm packages are required.

1. On the computer that will host, run this in the game folder:
   ```
   node server.js            # or: node server.js 3000  to use another port
   ```
   The server prints addresses such as `http://192.168.1.20:8080`.
2. Everyone opens that address in their browser and clicks **🌐 Play Online**.
3. One person clicks **Create Room** and shares the 4-letter code. Everyone else enters the code and clicks **Join**.
4. The host picks the course, number of holes, weather and other settings, then clicks **Start Match**.

**Same Wi-Fi:** use the LAN address the server prints.
**Different networks:** forward the port (default 8080) on the host's router, or use a tunnel such as `ngrok http 8080` or Tailscale, and share that address.

Notes:
- Rooms hold up to 4 golfers. The host can fill empty spots with CPU players.
- If a friend disconnects, a CPU takes over their golfer. If the host leaves, the match ends.
- Coins, clubs and outfits are saved in each player's own browser (localStorage).

## Progression and rewards
- **Hole in one:** pays 10,000 coins, with fireworks and a coin shower.
- **XP and levels:** every hole, round, challenge and achievement earns XP. Each level-up pays coins, and some levels unlock exclusive items.
- **Daily reward:** a 7-day login streak that pays more each day. Day 7 includes a free Mystery Box.
- **Daily challenges:** 3 new challenges every day, plus a bonus for finishing all three.
- **Achievements:** 22 achievements that pay coins, and some unlock exclusive titles and pets.
- **On Fire:** birdies in a row multiply the coins for each birdie, up to ×3.
- **Mystery Boxes** (Pro Shop): win a random cosmetic you don't own yet. Some items only come from boxes.
- **Cosmetic types:** hats, eyewear, face paint, neckwear, back items, shirt patterns, wrist & pins, ball designs, ball trails, hole-out effects, celebrations, club finishes, pets and titles.

## Chat, live leaderboards and Mythics
- **Room chat**: in online rooms, type anything in the chat panel on the left side of the screen (press Enter to start typing). Emojis you send show up in the chat too. Click the chat header to minimize it.
- **Live**: tournament leaderboards update every few seconds and show golfers who are still on the course ("thru 4"). The home screen and Tournaments screen show how many golfers are online and a feed of big moments (aces, eagles, Mythic unboxings).
- **Overall leaderboard**: Tournaments & Rankings → National Rankings ranks everyone by level and XP from every round they play. You can also sort by tournament points, handicap, rounds, birdies, aces or longest drive.
- **Mystery Boxes**: Classic (Mystery, Premium, Lucky Dip), a box for each theme, and specialty boxes (Pet Carrier, Effects Orb, Club Locker).
- **Legendary theme sets**: Cyber, Samurai, Space, Royal, Inferno, Arcade and Candy. In the game they only come from boxes. In the Coin Store each set is $4.99, or all seven for $24.99.
- **Mythics**: every coin box has a 0.5% Mythic chance. The Coin Store's **Mythic Box** ($1.99) always gives a Mythic you don't own, with each remaining one equally likely.
- **Locker**: press 👕 Locker on the home screen to swap hats, auras, pets, clubs, trails and more. Save up to 3 outfits.
- **Mythic items**: the rarest cosmetics, including auras, dragons, a Phoenix and special titles. Get them from boxes (0.5% chance), the weekly Mythic Vault (50,000 coins), prestige achievements, and Collection Book milestones.
- **Skin effects**: a cosmetic category that changes your golfer's actual skin: Frostbite, Zombie, Deep Sea, Gold Plated, Chrome, and the Mythic **Holographic** skin, which shimmers through rainbow colors.
- **Coin economy**: tuned so a dedicated player (about 3 rounds plus the daily challenges) earns roughly 1,000 coins a day and a casual player (1 round) roughly 300. That's about a Mystery Box a day, a Premium or Legendary set box every 3 to 4 days, and the Vault in about 7 weeks.

## Accounts, cloud saves and the Coin Store (real money)
Players can make a free account (username and password, no email) from **☁️ Save my progress** on the home screen. Their golfer is then saved on the server and can be loaded on any device. The **💳 Coin Store** sells coin packs and a one-time Founder's Pack through Stripe Checkout. Mystery Boxes can only be bought with coins, never directly with money.

Both features stay switched off until you finish these steps.

### 1. Permanent storage (required)
Render's free disk is wiped every time the server restarts, so accounts need a real database. The free option:
1. Make a free account at upstash.com and create a **Redis** database.
2. On the database page, find the **REST API** section and copy `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`.
3. In Render, open your service, go to **Environment**, and add both as environment variables.

(Another option is a paid Render plan with a persistent disk, with `DATA_DIR` set to the disk's mount path.)

### 2. Stripe (for the Coin Store)
1. Make an account at stripe.com. Stay in **Test mode** at first.
2. Go to **Developers → API keys** and copy the **Secret key** (`sk_test_...`). In Render, add it as `STRIPE_SECRET_KEY`. Never paste it into chat or commit it to GitHub.
3. Go to **Developers → Webhooks → Add endpoint**:
   - URL: `https://YOUR-APP.onrender.com/api/stripe/webhook`
   - Events: `checkout.session.completed` and `checkout.session.async_payment_succeeded`
   Then copy the **Signing secret** (`whsec_...`) into Render as `STRIPE_WEBHOOK_SECRET`.
4. In Render, add `PUBLIC_URL` = `https://YOUR-APP.onrender.com`.
5. Render redeploys. Open the Coin Store and buy something with test card `4242 4242 4242 4242`. No real money moves.
6. When you're ready for real money, finish Stripe's account activation (business details, bank account), switch to live mode, and replace both keys with the live ones (`sk_live_...` and a new live-mode webhook secret).

Prices and pack contents are set in `PACKS` at the top of `accounts.js`.

### Trading
Signed-in players can trade cosmetics and coins from **🤝 Trades** on the home screen: type the other player's username, pick what you give and what you want (up to 12 items and any coins on each side), and send the offer. What you offer is held by the server until they accept or decline, and comes back automatically after 3 days. Before every trade, the server checks both players' cloud saves, so nobody can offer something they don't own or trade the same item twice. Level, achievement, Collection Book and Founder rewards can't be traded. Code: `trade/*` routes in `accounts.js`.

### Occupations, gold and chrome
The 💼 Jobs theme has full occupation outfits (Firefighter, Doctor, Construction Worker, Airline Pilot, Police Officer, Head Chef, Farmer, Scientist, Detective, Lifeguard, Rock Star), sold as 30%-off sets or piece by piece, plus a Career Crate box. The 💎 Luxe theme is solid gold and chrome: caps, aviators, Cuban links, gold and chrome shirts, watches, ball designs, club finishes, a Golden Kitty, Rose Gold and Diamond skins, and Mythic Gold Wings, plus a Luxe Vault box.

### In-game chat
During online matches, drag the chat by its header to move it anywhere, tap – to shrink it or ✕ to close it. A 💬 button (with an unread count) or the Enter key brings it back. The game remembers where you put it.

### Mythic clubs
Each club type has two Mythic Forge clubs with stats past the normal 10-point cap (Supernova and Dragonbone woods, Celestial Blades and Phoenix Forged irons, Gravity Well and Midas Touch wedges, The Oracle and Black Hole putters). They cost 90,000 and 120,000 coins in the Pro Shop.

### Shirt styles, long courses and Armory armor
- **Shirt styles:** T-Shirt, Button-Up, Rugby, Hoodie, Windbreaker and Tank Top join the existing tops in Customize → Clothing.
- **Longer courses** (Pro Shop → Courses): Red Canyon Ranch (5,000 coins, holes ×1.18, 1.7× coin payouts), Alpine Summit (6,500, ×1.25, 1.85×) and Titan National (9,000, ×1.35, par 77, 2.1×).
- **Armory Crate:** a theme box with the original Vanguard (Legendary, steel armor) and Spectre (Mythic, full blue hologram) sets: helmet, armor suit, pack, gauntlets, club finish, ball design and title.

### Fairway Pass, Lucky Spin and Double XP weekends
- **Fairway Pass** (🎟️ on the home screen): a free 40-tier season that resets on the 1st of every month. Every 250 XP you earn (holes, rounds, challenges, daily reward, Lucky Spin) unlocks a tier. Rewards are coins, Mystery Boxes, Premium Boxes and the ⛈️ Storm cosmetics, which can only be won on the Pass and can't be traded. Past tier 40, every 500 XP gives a bonus Mystery Box. An item you already own pays 1,000 coins instead.
- **Storm cosmetics:** Thunderball ball, Thunder trail, Storm Eyes, Season Legend title, Storm Cloak, Thunderstorm shirt and Molten skin (Legendary), plus the Stormbringer title, Storm Dragon pet, Stormbreaker clubs, Thunderstrike hole-out, Thunderstorm aura, Galaxy skin, Phoenix Wings and Storm Crown (Mythic).
- **Lucky Spin** (🎡): one free spin a day, plus a bonus spin for finishing all three daily challenges. Prizes run from 50 coins to a 5,000-coin jackpot (1.5%), with XP, Mystery Box and Premium Box slices. The odds are listed under the wheel.
- **Double XP weekends:** all XP counts twice on Saturdays and Sundays, Pass progress included.
- New achievements: Season Ticket (Pass tier 10), Storm Chaser (tier 40) and Jackpot!

### Forms
Forms are a new kind of cosmetic. Instead of adding an item, a Form turns your whole golfer into something else, and the rest of your outfit, pet and aura still show. There are 8 Forms:
- **8-Bit** (12,000 🪙) and **Shadow Walker** and **Tidal** (15,000 🪙 each), sold in the Pro Shop under the 🌀 Forms theme.
- **Living Flame**, **Neon Wireframe**, **Glitch**, **Cosmic Void** and **Phantom** are Mythic and come only from the Form Shifter box (4,000 🪙).

Equip a Form from the Locker's Form tab or from Customize.

### Clubs with special abilities
Eight Arcana clubs (200,000 🪙 each) each have a power that triggers on the shot:
- **Phantom Driver**: the ball passes through trees.
- **Stone Skipper**: the ball skips once across water.
- **Eye of the Storm**: wind has no effect.
- **Laser Line**: mishits fly dead straight.
- **Dune Walker**: no distance lost from sand or rough.
- **Homing Wedge**: the roll curls toward the pin.
- **Magnetar**: the cup pulls in putts that come close.
- **Flatliner**: putts ignore slope.

A banner shows when an ability fires.

### Par-3 courses
All three are 18 holes at par 54:
- **Sunny Acres Par 3** (Easy, 800 🪙): 75–130 yds with big greens.
- **Island Hopper** (Medium, 3,000 🪙): lots of water, and almost half the greens are islands.
- **Devil's Thimble** (Hard, 6,000 🪙): 180–230 yds with tiny greens ringed by bunkers and water.

### Players online
When you're signed in, the home screen lists the accounts online right now, with their level and what they're doing. Next to each player you can:
- 💬 message them
- ⛳ invite them to a room (one is created for you if needed)
- 🤝 open a trade with them

Messages are filtered for bad language and rate-limited. Who's online and recent messages are kept in server memory, so they reset when the server restarts. Saved accounts and trades don't.

### Redeem codes
Signed-in players can enter a code in **Pro Shop → 💳 Coin Store → Redeem a code**. Codes live in `CODES` in `accounts.js`, stored only as SHA-256 fingerprints, so reading the code (or this repo) doesn't reveal them. A code marked `owner: 'one'` locks to the first account that redeems it. A code marked `owner: 'each'` works once on every account (the 50,000-coin gift code works this way).

### How purchases are kept safe
- Coins are only granted after Stripe confirms payment. Each checkout can only be credited once, even if both the webhook and the buyer's browser report it.
- Card details go straight to Stripe and never touch this server. Passwords are stored as salted scrypt hashes.
- Purchases are recorded on the server per account. If a player loses their device, they sign in again and get everything back.
- Refunds are handled in the Stripe dashboard. Refunded coins are not taken back automatically.

## Handicaps, tournaments and national rankings
- **Handicap:** every finished round gets a differential: score over par, scaled to 18 holes, minus a difficulty rating for the tees, pins, greens, wind, weather, caddie setting and course. A hole counts as at most triple bogey. Your handicap index is the average of your best 8 of your last 10 differentials, and you need at least 3 rounds. Choose **⚖️ Net** scoring in match setup to give each golfer strokes back.
- **Tournaments** (🏆 on the title screen): a 9-hole Daily Open, an 18-hole Weekly Classic and a monthly Major. Everyone plays the same course, wind and weather, and each golfer gets one round. When an event closes, finishers earn ranking points and coins.
- **National rankings:** ranking points from the last 8 weeks, with an optional filter by home state. You can also sort by lowest handicap.
- The server saves league data in `data/league.json`, or in the folder named by the `DATA_DIR` environment variable. On Render's free plan that disk is wiped when the server sleeps or redeploys. Each browser keeps its own results and uploads them again on its next visit, so the rankings rebuild themselves. For permanent storage, add a Render persistent disk (a paid feature) and set `DATA_DIR` to its mount path.
- Scores are calculated in each player's browser, so the leaderboard trusts them. It is meant for friendly competition.

## Put it online permanently (Render, free)
1. Push this folder to a GitHub repository.
2. On render.com, choose **New → Blueprint** and pick that repository. `render.yaml` sets everything up.
3. Share the `https://….onrender.com` address. Online play works from anywhere.

The free plan sleeps after about 15 minutes with no visitors. The first visit after that takes about a minute to wake it up.
