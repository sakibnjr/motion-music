# Motion Music — Code Lyrics Reel ("Your Eyes")

A Remotion-powered 3D kinetic code-lyrics motion graphics video synced to **Barney Sku — "Your Eyes"**.

## Rendered Outputs
- `your_eyes_reels.mp4` — **1080×1920 (9:16 Instagram Reels)**, Warm Cream Parchment → Obsidian Rose-Noir dual theme, 7-shot dynamic 3D camera choreography, beat-drop shockwave ring, live HUD equalizer, and finale output card.
- `your_eyes.mp4` — **1080×1080 (1:1 Square)** classic Light → Dark edition.

## Run / Re-render Locally
```bash
cd remotion-app
npm install
npx remotion render src/index.ts YourEyes ../your_eyes_reels.mp4 --codec=h264 --crf=18
```
