/**
 * Example: Create HTML5 Creative with ZIP Asset
 * 
 * This example demonstrates how to create an HTML5 creative by uploading a ZIP file
 * containing the creative's HTML, CSS, JavaScript, and image assets.
 * 
 * Reference: https://developers.google.com/ad-manager/api/reference/v202511/CreativeService.CustomCreative
 */

import { AdManagerClient } from '../src';
import * as fs from 'fs';
import * as path from 'path';

async function main() {
  try {
    // Load client from YAML file
    const client = AdManagerClient.loadFromStorage();

    // Get the CreativeService
    const creativeService = await client.getService('CreativeService', 'v202511');

    // Get advertiserId - you need to replace this with an actual advertiser ID
    const advertiserId = 'INSERT_ADVERTISER_ID_HERE';

    // Read HTML5 ZIP file
    // The ZIP should contain an index.html at the root level
    const zipPath = path.join(__dirname, '../assets/html5-creative.zip');
    let zipData: Buffer;
    
    try {
      zipData = fs.readFileSync(zipPath);
    } catch (error) {
      console.error(`Could not read ZIP file at ${zipPath}`);
      console.error('Please create an assets/ directory and add an html5-creative.zip file');
      console.error('The ZIP file should contain:');
      console.error('  - index.html (required at root level)');
      console.error('  - CSS, JS, and image files as needed');
      process.exit(1);
    }

    const base64Zip = zipData.toString('base64');

    console.log('Creating HTML5 creative from ZIP file...');
    console.log(`ZIP file size: ${(zipData.length / 1024).toFixed(2)} KB`);

    // Create the HTML5 CreativeAsset
    const html5Asset = {
      assetByteArray: base64Zip,
      fileName: 'html5-creative.zip',
      fileSize: zipData.length,
    };

    // Create a CustomCreative (used for HTML5 creatives)
    const creative = {
      xsi_type: 'CustomCreative',
      
      name: `HTML5 Creative - ${Date.now()}`,
      advertiserId: advertiserId,
      
      // Size of the creative
      size: {
        width: 300,
        height: 250,
        isAspectRatio: false
      },
      
      // The HTML5 asset
      htmlAsset: html5Asset,
      
      // Destination URL (click-through URL)
      destinationUrl: 'https://www.example.com',
      
      // Custom creative snippet (optional, for additional HTML wrapper)
      htmlSnippet: null,
      
      // Is safe frame compatible
      isSafeFrameCompatible: true,
      
      // Third-party tracking URLs
      thirdPartyImpressionTrackingUrls: [
        'https://tracking.example.com/impression'
      ],
    };

    // Create the creative
    const result = await creativeService.createCreativesAsync([creative]);
    
    if (result && result[0]) {
      const createdCreative = result[0];
      console.log('\n✓ HTML5 Creative created successfully!');
      console.log(`  Creative ID: ${createdCreative.id}`);
      console.log(`  Name: ${createdCreative.name}`);
      console.log(`  Size: ${createdCreative.size.width}x${createdCreative.size.height}`);
      console.log(`  Safe Frame Compatible: ${createdCreative.isSafeFrameCompatible}`);
      
      if (createdCreative.htmlAsset) {
        console.log(`  Asset ID: ${createdCreative.htmlAsset.assetId}`);
        console.log(`  Asset Size: ${(createdCreative.htmlAsset.fileSize / 1024).toFixed(2)} KB`);
      }
      
      console.log(`  Preview URL: ${createdCreative.previewUrl || 'N/A'}`);
    }

  } catch (error: any) {
    console.error('Error creating HTML5 creative:', error);
    if (error.root && error.root.Envelope && error.root.Envelope.Body) {
      const fault = error.root.Envelope.Body.Fault;
      if (fault) {
        console.error('SOAP Fault:', JSON.stringify(fault, null, 2));
      }
    }
    process.exit(1);
  }
}

/**
 * Create an HTML5 creative with custom snippet
 * Useful when you need to inject additional HTML around the uploaded asset
 */
async function createHtml5WithSnippet() {
  try {
    const client = AdManagerClient.loadFromStorage();
    const creativeService = await client.getService('CreativeService', 'v202511');
    
    const advertiserId = 'INSERT_ADVERTISER_ID_HERE';
    
    // Read HTML5 ZIP file
    const zipPath = path.join(__dirname, '../assets/html5-creative.zip');
    const zipData = fs.readFileSync(zipPath);
    const base64Zip = zipData.toString('base64');

    const html5Asset = {
      assetByteArray: base64Zip,
      fileName: 'html5-creative.zip',
      fileSize: zipData.length,
    };

    // Custom HTML snippet that wraps the HTML5 creative
    // Use %%FILE:AssetFileName%% to reference assets from the ZIP
    const htmlSnippet = `
      <div id="creative-wrapper" style="position:relative;width:300px;height:250px;">
        <iframe 
          src="%%FILE:html5-creative.zip%%/index.html" 
          width="300" 
          height="250" 
          frameborder="0" 
          scrolling="no">
        </iframe>
        <a href="%%CLICK_URL_UNESC%%%%DEST_URL%%" 
           style="position:absolute;top:0;left:0;width:100%;height:100%;z-index:999;">
        </a>
      </div>
    `.trim();

    const creative = {
      xsi_type: 'CustomCreative',
      name: `HTML5 Creative with Snippet - ${Date.now()}`,
      advertiserId: advertiserId,
      
      size: {
        width: 300,
        height: 250,
        isAspectRatio: false
      },
      
      htmlAsset: html5Asset,
      htmlSnippet: htmlSnippet,
      destinationUrl: 'https://www.example.com',
      isSafeFrameCompatible: true,
    };

    const result = await creativeService.createCreativesAsync([creative]);
    console.log('HTML5 creative with custom snippet created:', result[0].id);
    
  } catch (error) {
    console.error('Error:', error);
  }
}

/**
 * Create a responsive HTML5 creative (aspect ratio)
 */
async function createResponsiveHtml5Creative() {
  try {
    const client = AdManagerClient.loadFromStorage();
    const creativeService = await client.getService('CreativeService', 'v202511');
    
    const advertiserId = 'INSERT_ADVERTISER_ID_HERE';
    
    const zipPath = path.join(__dirname, '../assets/responsive-html5.zip');
    const zipData = fs.readFileSync(zipPath);

    const html5Asset = {
      assetByteArray: zipData.toString('base64'),
      fileName: 'responsive-html5.zip',
      fileSize: zipData.length,
    };

    const creative = {
      xsi_type: 'CustomCreative',
      name: `Responsive HTML5 Creative - ${Date.now()}`,
      advertiserId: advertiserId,
      
      // Use aspect ratio for responsive creatives
      size: {
        width: 16,
        height: 9,
        isAspectRatio: true  // This makes it responsive
      },
      
      htmlAsset: html5Asset,
      destinationUrl: 'https://www.example.com',
      isSafeFrameCompatible: true,
    };

    const result = await creativeService.createCreativesAsync([creative]);
    console.log('Responsive HTML5 creative created:', result[0].id);
    console.log('Aspect ratio:', `${result[0].size.width}:${result[0].size.height}`);
    
  } catch (error) {
    console.error('Error:', error);
  }
}

/**
 * Update an existing HTML5 creative with a new ZIP file
 */
async function updateHtml5Creative() {
  try {
    const client = AdManagerClient.loadFromStorage();
    const creativeService = await client.getService('CreativeService', 'v202511');
    
    const creativeId = 'INSERT_CREATIVE_ID_HERE';
    
    // Get the existing creative
    const statement = {
      query: `SELECT * FROM Creative WHERE id = ${creativeId}`
    };
    
    const response = await creativeService.getCreativesByStatementAsync(statement);
    
    if (response && response[0] && response[0].results) {
      const creative = response[0].results[0];
      
      // Read new HTML5 ZIP file
      const newZipPath = path.join(__dirname, '../assets/updated-html5-creative.zip');
      const newZipData = fs.readFileSync(newZipPath);
      
      // Update the HTML asset
      creative.htmlAsset = {
        assetByteArray: newZipData.toString('base64'),
        fileName: 'updated-html5-creative.zip',
        fileSize: newZipData.length
      };
      
      // Update the creative
      const updateResult = await creativeService.updateCreativesAsync([creative]);
      console.log('HTML5 creative updated successfully:', updateResult[0].id);
      console.log('New asset size:', `${(updateResult[0].htmlAsset.fileSize / 1024).toFixed(2)} KB`);
    }
    
  } catch (error) {
    console.error('Error:', error);
  }
}

// Helper function to create a sample HTML5 ZIP programmatically
function createSampleHtml5Info() {
  console.log('\n=== HTML5 Creative ZIP Requirements ===\n');
  console.log('Your HTML5 creative ZIP file should contain:');
  console.log('');
  console.log('1. index.html (REQUIRED at root level)');
  console.log('   - Entry point for the creative');
  console.log('   - Should include all necessary HTML structure');
  console.log('');
  console.log('2. Assets (images, CSS, JS):');
  console.log('   - Can be in subdirectories');
  console.log('   - Reference with relative paths from index.html');
  console.log('');
  console.log('3. Click handling:');
  console.log('   - Use: window.open(clickTAG, "_blank")');
  console.log('   - Or: <a href="%%CLICK_URL_UNESC%%%%DEST_URL%%">');
  console.log('');
  console.log('4. Size limits:');
  console.log('   - Maximum 1MB for standard display');
  console.log('   - Maximum 5MB for interstitials');
  console.log('');
  console.log('Example structure:');
  console.log('html5-creative.zip');
  console.log('├── index.html');
  console.log('├── css/');
  console.log('│   └── style.css');
  console.log('├── js/');
  console.log('│   └── script.js');
  console.log('└── images/');
  console.log('    ├── bg.jpg');
  console.log('    └── logo.png');
  console.log('');
}

// Run the main example
main();

// Uncomment to see HTML5 ZIP requirements
// createSampleHtml5Info();

// Uncomment to run other examples:
// createHtml5WithSnippet();
// createResponsiveHtml5Creative();
// updateHtml5Creative();
