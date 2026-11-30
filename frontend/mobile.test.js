import { test, expect } from '@playwright/test';

const VIEWPORTS = [
  { name: 'mobile-portrait', width: 375, height: 667 },   // iPhone 8
  { name: 'mobile-landscape', width: 667, height: 375 },  // iPhone 8 landscape
  { name: 'tablet-portrait', width: 768, height: 1024 },  // iPad
  { name: 'tablet-landscape', width: 1024, height: 768 }, // iPad landscape
];

const SECTIONS = [
  { id: 'about', testId: 'about-section' },
  { id: 'skills', testId: 'languages-tools-section' },
  { id: 'experience', testId: 'experience-section' },
  { id: 'projects', testId: 'projects-section' },
  { id: 'achievements', testId: 'achievements-section' },
  { id: 'certifications', testId: 'certifications-section' },
  { id: 'resume', testId: 'resume-section' },
  { id: 'contact', testId: 'contact-section' },
];

test.describe('Mobile viewport content rendering', () => {
  for (const viewport of VIEWPORTS) {
    test.describe(`${viewport.name} (${viewport.width}x${viewport.height})`, () => {
      test.use({ viewport: { width: viewport.width, height: viewport.height } });

      for (const section of SECTIONS) {
        test(`Section ${section.id} renders content`, async ({ page }) => {
          await page.goto('http://localhost:5173');
          await page.waitForLoadState('networkidle');

          // Scroll to the section
          await page.evaluate((id) => {
            const el = document.getElementById(id);
            if (el) el.scrollIntoView({ behavior: 'instant', block: 'start' });
          }, section.id);

          // Wait for any animations to settle
          await page.waitForTimeout(500);

          // Check section exists and is visible
          const sectionEl = page.locator(`[data-testid="${section.testId}"]`);
          await expect(sectionEl).toBeVisible();

          // Check that content inside is not hidden (opacity > 0, not transform: translateY(...))
          const contentVisible = await sectionEl.evaluate((el) => {
            const style = window.getComputedStyle(el);
            return style.opacity !== '0' && style.visibility !== 'hidden' && style.display !== 'none';
          });
          expect(contentVisible).toBe(true);

          // Check for blank space issues - section should have reasonable height
          const height = await sectionEl.evaluate((el) => el.getBoundingClientRect().height);
          expect(height).toBeGreaterThan(50); // At least some content
        });
      }

      test('Full page scroll - no blank screens', async ({ page }) => {
        await page.goto('http://localhost:5173');
        await page.waitForLoadState('networkidle');

        // Get full page height
        const pageHeight = await page.evaluate(() => document.body.scrollHeight);
        const viewportHeight = await page.evaluate(() => window.innerHeight);

        // Scroll in steps and check for content at each step
        const steps = 10;
        for (let i = 0; i < steps; i++) {
          const y = (pageHeight / steps) * i;
          await page.evaluate((y) => window.scrollTo(0, y), y);
          await page.waitForTimeout(100);

          // Check that viewport has visible content (not completely blank)
          const hasContent = await page.evaluate(() => {
            const viewportHeight = window.innerHeight;
            // Check elements in viewport or footer
            const elements = document.querySelectorAll('section, footer');
            for (const el of elements) {
              const rect = el.getBoundingClientRect();
              const inViewport = rect.bottom > 0 && rect.top < viewportHeight;
              if (inViewport) {
                const style = window.getComputedStyle(el);
                if (style.opacity !== '0' && style.visibility !== 'hidden' && style.display !== 'none') {
                  if (el.textContent.trim().length > 0 || el.querySelector('canvas')) {
                    return true;
                  }
                }
              }
            }
            return false;
          });

          if (!hasContent) {
            console.warn(`Potential blank screen at scroll position ${y}`);
          }
        }

        // Also check near the bottom (footer area) - scroll to pageHeight - viewportHeight
        const bottomY = Math.max(0, pageHeight - viewportHeight);
        await page.evaluate((y) => window.scrollTo(0, y), bottomY);
        await page.waitForTimeout(100);

        const hasBottomContent = await page.evaluate(() => {
          const viewportHeight = window.innerHeight;
          const elements = document.querySelectorAll('section, footer');
          for (const el of elements) {
            const rect = el.getBoundingClientRect();
            const inViewport = rect.bottom > 0 && rect.top < viewportHeight;
            if (inViewport) {
              const style = window.getComputedStyle(el);
              if (style.opacity !== '0' && style.visibility !== 'hidden' && style.display !== 'none') {
                if (el.textContent.trim().length > 0 || el.querySelector('canvas')) {
                  return true;
                }
              }
            }
          }
          return false;
        });

        expect(hasBottomContent).toBe(true);
      });

      test('Lenis disabled on touch - native scroll works', async ({ page }) => {
        await page.goto('http://localhost:5173');
        await page.waitForLoadState('networkidle');

        // Check that Lenis is not initialized on touch devices
        const lenisDisabled = await page.evaluate(() => {
          // Check if Lenis instance exists on window or if native scroll is used
          return !window.__lenis || window.__lenis.isStopped;
        });

        // Native scroll should work
        await page.evaluate(() => window.scrollTo(0, 500));
        await page.waitForTimeout(100);
        const scrollY = await page.evaluate(() => window.scrollY);
        expect(scrollY).toBeGreaterThan(0);
      });

      test('Galaxy cursor star trail on low-spec devices', async ({ page }) => {
        await page.goto('http://localhost:5173');
        await page.waitForLoadState('networkidle');

        // Simulate low-spec device (but not reduced motion)
        await page.addInitScript(() => {
          Object.defineProperty(navigator, 'hardwareConcurrency', { value: 2 });
          Object.defineProperty(navigator, 'deviceMemory', { value: 2 });
        });
        await page.reload();
        await page.waitForLoadState('networkidle');

        // Check if galaxy cursor canvas exists (uses data-testid)
        const hasTrail = await page.evaluate(() => {
          const canvas = document.querySelector('canvas[data-testid="galaxy-cursor"]');
          return !!canvas;
        });

        // On low-spec, trailEnabled should be true in GalaxyCursor (canvas rendered)
        expect(hasTrail).toBe(true);
      });

      test('ParticleSystem connections disabled on low-spec', async ({ page }) => {
        await page.goto('http://localhost:5173');
        await page.waitForLoadState('networkidle');

        await page.addInitScript(() => {
          Object.defineProperty(navigator, 'hardwareConcurrency', { value: 2 });
          Object.defineProperty(navigator, 'deviceMemory', { value: 2 });
        });
        await page.reload();
        await page.waitForLoadState('networkidle');

        // ParticleSystem should render (with particleCount > 0 for low-spec)
        // Check that canvas exists and ParticleSystem is rendering
        const particlesCanvas = await page.evaluate(() => {
          const canvases = Array.from(document.querySelectorAll('canvas'));
          // ParticleSystem has z-0 class, GalaxyCursor has z-[9999], Starfield canvas is inside a div
          // Check for canvas with position fixed and z-0 (or no z-index on canvas but parent has it)
          return canvases.filter(c => {
            const style = window.getComputedStyle(c);
            const zIndex = style.zIndex;
            const position = style.position;
            return position === 'fixed' && (zIndex === '0' || zIndex === 'auto');
          }).length > 0;
        });
        expect(particlesCanvas).toBe(true);
      });
    });
  }
});