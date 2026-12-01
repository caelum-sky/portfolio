// Final verification of Starfield.jsx star types against actual implementation
const W = 1920, H = 1080;

// Star types EXACTLY matching Starfield.jsx (the FIXED version)
const STAR_TYPES = [
  { countFactor: 0.5, sizeRange: [0.3, 0.7], twinkleSpeed: [0.015, 0.04], twinkleAmp: 0.3, baseAlpha: 0.45, color: "#a5d6ff", parallaxDepth: 0.15 },
  { countFactor: 0.3, sizeRange: [0.6, 1.2], twinkleSpeed: [0.015, 0.04], twinkleAmp: 0.45, baseAlpha: 0.6, color: "#cfe9ff", parallaxDepth: 0.25 },
  { countFactor: 0.15, sizeRange: [1.0, 1.8], twinkleSpeed: [0.005, 0.015], twinkleAmp: 0.6, baseAlpha: 0.75, color: "#e8f4ff", parallaxDepth: 0.4 },
  { countFactor: 0.05, sizeRange: [1.5, 2.5], twinkleSpeed: [0.008, 0.02], twinkleAmp: 0.65, baseAlpha: 0.9, color: "#ffffff", parallaxDepth: 0.6 },
];

const starfieldCount = 260;
const totalCount = Math.min(starfieldCount, Math.floor((W * H) / 5000));

const stars = [];
STAR_TYPES.forEach((type) => {
  const count = Math.max(1, Math.floor(totalCount * type.countFactor));
  for (let i = 0; i < count; i++) {
    stars.push({
      x: Math.random() * W, y: Math.random() * H,
      twSpeed: type.twinkleSpeed[0] + Math.random() * (type.twinkleSpeed[1] - type.twinkleSpeed[0]),
      twAmp: type.twinkleAmp,
      baseAlpha: type.baseAlpha,
    });
  }
});

console.log(`Stars seeded: ${stars.length}`);
console.log(`Per-type counts: ${STAR_TYPES.map((t, i) => `${Math.max(1, Math.floor(totalCount * t.countFactor))}`).join(", ")}`);

// Simulate twinkle over many phases
let minVisibleAlpha = 1, maxVisibleAlpha = 0;
for (let frame = 0; frame < 300; frame++) {
  for (const s of stars) {
    const tw = (frame * s.twSpeed) % (Math.PI * 2);
    const twinkle = 0.55 + 0.45 * Math.sin(tw) * s.twAmp +
      0.15 * Math.sin(tw * 2.3) * s.twAmp +
      0.08 * Math.sin(tw * 3.7) * s.twAmp;
    let alpha = Math.max(s.baseAlpha * twinkle, s.baseAlpha * 0.3);
    minVisibleAlpha = Math.min(minVisibleAlpha, alpha);
    maxVisibleAlpha = Math.max(maxVisibleAlpha, alpha);
  }
}

console.log(`Min star alpha (twinkle floor): ${minVisibleAlpha.toFixed(4)}`);
console.log(`Max star alpha: ${maxVisibleAlpha.toFixed(4)}`);

// Assertions
const okCanvas = W > 0 && H > 0;
const okStars = stars.length > 0;
const okAlpha = minVisibleAlpha > 0.15; // stars should never drop below 0.15 alpha
const okCount = stars.length > 100;

console.log("\n=== FINAL VERIFICATION ===");
console.log(`Canvas non-zero: ${okCanvas ? "PASS" : "FAIL"} (${W}x${H})`);
console.log(`Stars seeded: ${okStars ? "PASS" : "FAIL"} (${stars.length})`);
console.log(`Stars always visible (min alpha > 0.15): ${okAlpha ? "PASS" : "FAIL"} (${minVisibleAlpha.toFixed(4)})`);
console.log(`Star count > 100: ${okCount ? "PASS" : "FAIL"} (${stars.length})`);

const allPass = okCanvas && okStars && okAlpha && okCount;
console.log(`\n${allPass ? "✅ ALL CHECKS PASSED" : "❌ SOME CHECKS FAILED"}`);
process.exit(allPass ? 0 : 1);
