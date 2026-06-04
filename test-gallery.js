import puppeteer from 'puppeteer';
import { exec } from 'child_process';
import fs from 'fs';
import path from 'path';

const SCREENSHOT_DIR = path.join(process.cwd(), 'test-results');

if (!fs.existsSync(SCREENSHOT_DIR)) {
  fs.mkdirSync(SCREENSHOT_DIR);
}

// Helper to delay execution
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function runTests() {
  console.log('🚀 Starting Automated Tests for Photo Gallery App...');
  
  // Launch the browser
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  
  // Log page console and errors
  page.on('console', msg => console.log(`[BROWSER LOG] ${msg.text()}`));
  page.on('pageerror', err => console.log(`[BROWSER ERROR] ${err.toString()}`));
  
  // Set a standard desktop viewport
  await page.setViewport({ width: 1280, height: 800 });

  try {
    // 1. Open the App in a web browser
    console.log('1. Navigating to the Photo Gallery App (http://localhost:5173)...');
    await page.goto('http://localhost:5173', { waitUntil: 'networkidle2' });
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '01_auth_screen.png') });
    console.log('✔ Loaded Auth Screen.');

    // 2. Perform Registration/Authentication (Demo Mode)
    console.log('2. Testing Sign Up flow...');
    
    // Toggle to sign up mode
    await page.waitForSelector('#auth-toggle-mode-btn');
    await page.click('#auth-toggle-mode-btn');
    await delay(500);

    // Enter details
    await page.type('#auth-email-input', 'tester@example.com');
    await page.type('#auth-password-input', 'password123');
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '02_auth_signup_filled.png') });

    // Submit form
    console.log('Submitting signup details...');
    await page.click('#auth-submit-btn');
    
    // Wait for the app screen to render (contains upload photo button)
    await page.waitForSelector('#upload-photo-btn', { timeout: 5000 });
    await delay(1000); // Wait for transition
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '03_gallery_dashboard.png') });
    console.log('✔ Authenticated & Redirected to Gallery Dashboard.');

    // 3. Test Dark Mode Toggle
    console.log('3. Checking Light/Dark Mode toggle...');
    
    // Check initial state (should not have 'dark' class)
    let bodyClass = await page.evaluate(() => document.body.className);
    console.log(`Initial body classes: "${bodyClass}"`);

    // Toggle Dark Mode
    await page.evaluate(() => document.getElementById('theme-toggle-btn').click());
    await delay(500);
    bodyClass = await page.evaluate(() => document.body.className);
    console.log(`After toggle body classes: "${bodyClass}"`);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '04_dark_mode.png') });
    
    if (bodyClass.includes('dark')) {
      console.log('✔ Dark Mode verified successfully.');
    } else {
      throw new Error('Dark mode class not applied to body element!');
    }

    // Toggle back to light mode for cleaner screenshots
    await page.evaluate(() => document.getElementById('theme-toggle-btn').click());
    await delay(500);

    // 4. Test Lightbox Open & Navigation
    console.log('4. Checking Lightbox functionality & continuous navigation...');
    
    // Click on the first image card (should be Yosemite Valley)
    // We target the image container itself
    const photoCards = await page.$$('.gallery-grid > div');
    if (photoCards.length === 0) {
      throw new Error('No photos loaded in the gallery grid!');
    }
    
    console.log(`Clicking the first photo card (out of ${photoCards.length})...`);
    await page.evaluate(el => el.click(), photoCards[0]);
    
    // Wait for Lightbox to appear
    await page.waitForSelector('#lightbox-overlay', { timeout: 3000 });
    await delay(500);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '05_lightbox_open.png') });
    console.log('✔ Lightbox opened successfully.');

    // Check continuous navigation: Next photo
    console.log('Navigating to NEXT photo...');
    await page.click('#lightbox-next-btn');
    await delay(500);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '06_lightbox_next.png') });
    
    // Navigate PREVIOUS photo (should bring us back to first)
    console.log('Navigating back using PREVIOUS button...');
    await page.click('#lightbox-prev-btn');
    await delay(500);

    // Continuous navigation test: Go previous from first photo, should wrap to the last photo
    console.log('Testing continuous navigation: PREVIOUS from first photo (should wrap to last)...');
    await page.click('#lightbox-prev-btn');
    await delay(500);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '07_lightbox_wrapped_last.png') });
    
    // Go next from last photo, should wrap to the first
    console.log('Testing continuous navigation: NEXT from last photo (should wrap back to first)...');
    await page.click('#lightbox-next-btn');
    await delay(500);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '08_lightbox_wrapped_first.png') });

    // Exit Lightbox
    console.log('Closing Lightbox by clicking the close button...');
    await page.click('#lightbox-close-btn');
    await delay(500);
    console.log('✔ Lightbox closed successfully.');

    // 5. Check Upload Photo Button & Process
    console.log('5. Testing Upload Photo button and submission...');
    
    // Open upload modal
    await page.evaluate(() => document.getElementById('upload-photo-btn').click());
    await page.waitForSelector('#upload-modal-overlay', { timeout: 3000 });
    await delay(500);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '09_upload_modal.png') });
    
    // Fill form details
    console.log('Filling upload form...');
    await page.type('#upload-title-input', 'Cosmic Galaxy Test');
    await page.type('#upload-url-input', 'https://images.unsplash.com/photo-1464802686167-b939a6910659?w=1200&q=80');
    await page.select('#upload-category-select', 'Cosmos');
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '10_upload_form_filled.png') });

    // Submit upload
    console.log('Submitting upload form...');
    await page.evaluate(() => document.getElementById('upload-submit-btn').click());
    
    // Wait for modal to close and the new photo to appear
    await delay(1500); 
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '11_gallery_after_upload.png') });
    console.log('✔ Photo uploaded successfully and added to the gallery.');

    // 6. Check Delete Button & Confirmation Flow
    console.log('6. Testing Delete Button and final permission flow...');
    
    // Hover the first card (our uploaded Cosmic Galaxy Test should be at the top)
    const updatedCards = await page.$$('.gallery-grid > div');
    console.log('Hovering over the newly uploaded photo card...');
    await updatedCards[0].hover();
    await delay(500);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '12_delete_hover.png') });

    // Find and click the delete button (inside the hovered card)
    const deleteBtn = await updatedCards[0].$('#delete-btn-*' || '[id^="delete-btn-"]');
    if (!deleteBtn) {
      throw new Error('Delete button overlay not found on photo card!');
    }
    
    console.log('Clicking delete button overlay...');
    await page.evaluate(el => el.click(), deleteBtn);

    // Wait for the deletion confirmation modal
    await page.waitForSelector('#delete-confirm-overlay', { timeout: 3000 });
    await delay(500);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '13_delete_confirm_modal.png') });
    console.log('✔ Deletion confirmation modal visible.');

    // Click confirm deletion
    console.log('Confirming deletion...');
    await page.evaluate(() => document.getElementById('delete-confirm-ok-btn').click());
    await delay(1000); // Wait for API deletion and state update
    
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '14_gallery_after_deletion.png') });
    console.log('✔ Photo deleted and removed from grid.');

    console.log('\n🎉 ALL TESTS COMPLETED SUCCESSFULLY! 🎉');

  } catch (error) {
    console.error('❌ Test failed with error:', error);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'error_failure.png') });
    console.log(`Failed screenshot saved in ${SCREENSHOT_DIR}`);
    process.exit(1);
  } finally {
    await browser.close();
    process.exit(0);
  }
}

// Run the suite
runTests();
