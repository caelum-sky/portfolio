const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });

  // Capture console errors
  page.on('console', msg => {
    if (msg.type() === 'error') console.log('CONSOLE ERROR:', msg.text());
  });
  page.on('pageerror', err => console.log('PAGE ERROR:', err.message));

  console.log('Navigating to dev server...');
  await page.goto('http://localhost:5173', { waitUntil: 'networkidle', timeout: 60000 });

  // Wait for WelcomeGate and click through if needed
  try {
    await page.waitForSelector('[data-testid="skip-link"]', { timeout: 5000 });
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
  } catch {}

  // Wait for animations to initialize
  console.log('Waiting for animations to initialize...');
  await page.waitForTimeout(3000);

  // Check for starfield canvas
  const canvas = await page.$('[data-testid="starfield"] canvas');
  if (canvas) {
    const box = await canvas.boundingBox();
    console.log('✅ Starfield canvas found:', box);
  } else {
    console.log('❌ Starfield canvas NOT found');
  }

  // Take screenshot of initial state
  await page.screenshot({ path: 'screenshots/01-initial.png', fullPage: true });
  console.log('📸 Screenshot: 01-initial.png');

  // Wait and observe twinkling
  console.log('Observing twinkling for 5 seconds...');
  await page.waitForTimeout(5000);
  await page.screenshot({ path: 'screenshots/02-twinkling.png', fullPage: true });
  console.log('📸 Screenshot: 02-twinkling.png');

  // Scroll to trigger section animations
  console.log('Scrolling to Skills section...');
  await page.evaluate(() => {
    const el = document.getElementById('languages-tools');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  });
  await page.waitForTimeout(2000);
  await page.screenshot({ path: 'screenshots/03-skills-section.png', fullPage: true });
  console.log('📸 Screenshot: 03-skills-section.png');

  // Scroll to Experience
  console.log('Scrolling to Experience section...');
  await page.evaluate(() => {
    const el = document.getElementById('experience');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  });
  await page.waitForTimeout(2000);
  await page.screenshot({ path: 'screenshots/04-experience-section.png', fullPage: true });
  console.log('📸 Screenshot: 04-experience-section.png');

  // Scroll to Projects
  console.log('Scrolling to Projects section...');
  await page.evaluate(() => {
    const el = document.getElementById('projects');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  });
  await page.waitForTimeout(2000);
  await page.screenshot({ path: 'screenshots/05-projects-section.png', fullPage: true });
  console.log('📸 Screenshot: 05-projects-section.png');

  // Scroll to Contact
  console.log('Scrolling to Contact section...');
  await page.evaluate(() => {
    const el = document.getElementById('contact');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  });
  await page.waitForTimeout(2000);
  await page.screenshot({ path: 'screenshots/06-contact-section.png', fullPage: true });
  console.log('📸 Screenshot: 06-contact-section.png');

  // Test mobile drawer
  console.log('Testing mobile navigation drawer...');
  await page.setViewportSize({ width: 375, height: 667 });
  await page.waitForTimeout(500);
  const menuBtn = await page.$('[data-testid="nav-menu-toggle"]');
  if (menuBtn) {
    await menuBtn.click();
    await page.waitForTimeout(500);
    await page.screenshot({ path: 'screenshots/07-mobile-drawer-open.png', fullPage: true });
    console.log('📸 Screenshot: 07-mobile-drawer-open.png');

    // Click a nav link in drawer
    const skillsLink = await page.$('[data-testid="nav-mobile-link-languages-tools"]');
    if (skillsLink) {
      await skillsLink.click();
      await page.waitForTimeout(1000);
      await page.screenshot({ path: 'screenshots/08-mobile-nav-skills.png', fullPage: true });
      console.log('📸 Screenshot: 08-mobile-nav-skills.png');
    }
  }

  // Test desktop navigation
  console.log('Testing desktop navigation...');
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.waitForTimeout(500);
  const navSkills = await page.$('[data-testid="nav-link-languages-tools"]');
  if (navSkills) {
    await navSkills.click();
    await page.waitForTimeout(1500);
    await page.screenshot({ path: 'screenshots/09-desktop-nav-skills.png', fullPage: true });
    console.log('📸 Screenshot: 09-desktop-nav-skills.png');
  }

  // Wait for shooting stars (observe longer)
  console.log('Waiting for shooting stars (15 seconds)...');
  await page.waitForTimeout(15000);
  await page.screenshot({ path: 'screenshots/10-shooting-stars.png', fullPage: true });
  console.log('📸 Screenshot: 10-shooting-stars.png');

  // Check planets are rendering
  console.log('Checking for planets...');
  const planetsVisible = await page.evaluate(() => {
    // Check if we can detect planet rendering by looking at canvas content
    const canvas = document.querySelector('[data-testid="starfield"] canvas');
    if (!canvas) return false;
    const ctx = canvas.getContext('2d');
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    // Check for non-black pixels (planets/glows would add color)
    let coloredPixels = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i] > 20 || data[i+1] > 20 || data[i+2] > 20) coloredPixels++;
    }
    return coloredPixels > 1000;
  });
  console.log('Planets/glows visible:', planetsVisible);

  console.log('\n=== VERIFICATION COMPLETE ===');
  await browser.close();
})();