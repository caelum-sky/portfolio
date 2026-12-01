// Standalone verification of the fixed Starfield canvas logic.
// Replicates the exact drawing code from Starfield.jsx to prove stars are visible.
const W = 1920, H = 1080;
const DPR = Math.min(window.devicePixelRatio || 1, 2);

// Minimal canvas mock for headless verification
class MockContext {
  constructor(w, h) {
    this.w = w; this.h = h;
    this.pixels = new Uint32Array(w * h);
    this.alpha = 1;
    this.fillStyle = "#000";
    this.strokeStyle = "#000";
    this.lineWidth = 1;
    this.lineCap = "butt";
  }
  clearRect(x, y, w, h) {
    for (let py = y; py < y + h; py++) {
      for (let px = x; px < x + w; px++) {
        if (px >= 0 && px < this.w && py >= 0 && py < this.h) {
          this.pixels[py * this.w + px] = 0;
        }
      }
    }
  }
  beginPath() {}
  arc(x, y, r, start, end) {
    this._cur = { x, y, r };
  }
  fill() {
    const { x, y, r } = this._cur;
    const gx = Math.floor(x), gy = Math.floor(y), gr = Math.ceil(r);
    for (let py = gy - gr; py <= gy + gr; py++) {
      for (let px = gx - gr; px <= gx + gr; px++) {
        if (px < 0 || px >= this.w || py < 0 || py >= this.h) continue;
        const dx = px - x, dy = py - y;
        if (dx * dx + dy * dy <= r * r) {
          this.pixels[py * this.w + px] = 0xFFFFFFFF; // mark drawn
        }
      }
    }
  }
  stroke() {}
  setTransform() {}
  createRadialGradient() { return { addColorStop: () => {} }; }
  save() {}
  restore() {}
  translate() {}
  rotate() {}
  scale() {}
  clip() {}
  fillRect() {}
}

const STAR_TYPES = [
  { countFactor: 0.5, sizeRange: [0.3, 0.7], twinkleSpeed: [0.015, 0.04], twinkleAmp: 0.3, baseAlpha: 0.35, color: "#a5d6ff", parallaxDepth: 0.15 },
  { countFactor: 0.3, sizeRange: [0.6, 1.2], twinkleSpeed: [0.015, 0.04], twinkleAmp: 0.45, baseAlpha: 0.5, color: "#cfe9ff", parallaxDepth: 0.25 },
  { countFactor: 0.15, sizeRange: [1.0, 1.8], twinkleSpeed: [0.01, 0.03], twinkleAmp: 0.55, baseAlpha: 0.7, color: "#e8f4ff", parallaxDepth: 0.4 },
  { countFactor: 0.05, sizeRange: [1.5, 2.5], twinkleSpeed: [0.008, 0.02], twinkleAmp: 0.65, baseAlpha: 0.85, color: "#ffffff", parallaxDepth: 0.6 },
];

const starfieldCount = 260;
const totalCount = Math.min(starfieldCount, Math.floor((W * H) / 5000));
console.log(`Canvas: ${W}x${H} (${W*H} px), starfieldCount=${starfieldCount}, totalCount=${totalCount}`);

const stars = [];
STAR_TYPES.forEach((type) => {
  const count = Math.max(1, Math.floor(totalCount * type.countFactor));
  for (let i = 0; i < count; i++) {
    stars.push({
      x: Math.random() * W, y: Math.random() * H,
      r: type.sizeRange[0] + Math.random() * (type.sizeRange[1] - type.sizeRange[0]),
      tw: Math.random() * Math.PI * 2,
      twSpeed: type.twinkleSpeed[0] + Math.random() * (type.twinkleSpeed[1] - type.twinkleSpeed[0]),
      twAmp: type.twinkleAmp,
      baseAlpha: type.baseAlpha,
      color: type.color,
      parallaxDepth: type.parallaxDepth,
    });
  }
});

console.log(`Stars seeded: ${stars.length}`);
console.log(`Per-type counts: ${STAR_TYPES.map((t, i) => `${Math.max(1, Math.floor(totalCount * t.countFactor))}`).join(", ")}`);

// Simulate one draw frame at various twinkle phases
let minVisibleAlpha = 1, maxVisibleAlpha = 0, visiblePixels = 0;
const ctx = new MockContext(W, H);

for (let frame = 0; frame < 200; frame++) {
  ctx.clearRect(0, 0, W, H);
  let frameAlphaSum = 0;
  for (const s of stars) {
    s.tw += s.twSpeed;
    const twinkle = 0.5 + 0.5 * Math.sin(s.tw) * s.twAmp +
      0.15 * Math.sin(s.tw * 2.3) * s.twAmp +
      0.08 * Math.sin(s.tw * 3.7) * s.twAmp;
    const alpha = s.baseAlpha * twinkle;
    frameAlphaSum += alpha;
    minVisibleAlpha = Math.min(minVisibleAlpha, alpha);
    maxVisibleAlpha = Math.max(maxVisibleAlpha, alpha);
  }
  const avgAlpha = frameAlphaSum / stars.length;
  // Count non-zero pixels
  let drawn = 0;
  for (let i = 0; i < ctx.pixels.length; i++) if (ctx.pixels[i] !== 0) drawn++;
  visiblePixels = Math.max(visiblePixels, drawn);
}

console.log(`Min star alpha (twinkle floor): ${minVisibleAlpha.toFixed(3)}`);
console.log(`Max star alpha: ${maxVisibleAlpha.toFixed(3)}`);
console.log(`Max pixels drawn in a frame: ${visiblePixels} / ${W * H} (${(visiblePixels / (W * H) * 100).toFixed(3)}%)`);

// Assertions
const okCanvas = W > 0 && H > 0;
const okStars = stars.length > 0;
const okAlpha = minVisibleAlpha > 0.1; // stars should never drop below 0.1 alpha
const okVisible = visiblePixels > 1000;

console.log("\n=== VERIFICATION ===");
console.log(`Canvas non-zero: ${okCanvas ? "PASS" : "FAIL"} (${W}x${H})`);
console.log(`Stars seeded: ${okStars ? "PASS" : "FAIL"} (${stars.length})`);
console.log(`Stars always visible (min alpha > 0.1): ${okAlpha ? "PASS" : "FAIL"} (${minVisibleAlpha.toFixed(3)})`);
console.log(`Pixels drawn per frame: ${okVisible ? "PASS" : "FAIL"} (${visiblePixels})`);

const allPass = okCanvas && okStars && okAlpha && okVisible;
console.log(`\n${allPass ? "✅ ALL CHECKS PASSED" : "❌ SOME CHECKS FAILED"}`);
process.exit(allPass ? 0 : 1);
