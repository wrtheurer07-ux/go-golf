# Fairway Legends ⛳

A golf game that runs in the browser. Everything is in `index.html`, so there is nothing to build.

## Play solo or on one device
Open `index.html` in a browser. Up to 4 people can take turns on one device, with or without computer opponents.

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

## Put it online permanently (Render, free)
1. Push this folder to a GitHub repository.
2. On render.com, choose **New → Blueprint** and pick that repository. `render.yaml` sets everything up.
3. Share the `https://….onrender.com` address. Online play works from anywhere.

The free plan sleeps after about 15 minutes with no visitors. The first visit after that takes about a minute to wake it up.
