/**
 * Example: Create Image Creative with CreativeAsset
 * 
 * This example demonstrates how to create an image creative with a CreativeAsset.
 * CreativeAsset is used to specify creative assets like images for creatives.
 * 
 * Reference: https://developers.google.com/ad-manager/api/reference/v202511/CreativeService.CreativeAsset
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

    // Read image file and convert to base64
    // Make sure you have an image file at this path
    const imagePath = path.join(__dirname, '../assets/sample-creative.jpg');
    let imageData: Buffer;
    
    try {
      imageData = fs.readFileSync(imagePath);
    } catch (error) {
      console.error(`Could not read image file at ${imagePath}`);
      console.error('Please create an assets/ directory and add a sample-creative.jpg file');
      process.exit(1);
    }

    const base64Image = imageData.toString('base64');

    // Create a CreativeAsset
    // CreativeAsset represents an asset associated with a creative
    const creativeAsset = {
      assetByteArray: base64Image,  // The binary data of the asset (base64 encoded)
      fileName: 'sample-creative.jpg',  // The file name of the asset
      fileSize: imageData.length,  // Size of the asset in bytes
      // assetId is optional - set by Ad Manager when asset is created
    };

    // Create an ImageCreative with the CreativeAsset
    const creative = {
      // Type must be specified for proper SOAP serialization
      xsi_type: 'ImageCreative',
      
      // Required fields
      name: `Image Creative with Asset - ${Date.now()}`,
      advertiserId: advertiserId,
      
      // Size of the creative
      size: {
        width: 300,
        height: 250,
        isAspectRatio: false
      },
      
      // The creative asset
      primaryImageAsset: creativeAsset,
      
      // Optional fields
      destinationUrl: 'https://www.example.com',
      destinationUrlType: 'CLICK_TO_WEB',
      
      // Alt text for accessibility
      altText: 'Sample Advertisement',
      
      // Third-party tracking
      thirdPartyImpressionTrackingUrls: [
        'https://tracking.example.com/impression'
      ],
    };

    console.log('Creating image creative with asset...');

    // Create the creative
    const result = await creativeService.createCreativesAsync([creative]);
    
    if (result && result[0]) {
      const createdCreative = result[0];
      console.log('\n✓ Creative created successfully!');
      console.log(`  Creative ID: ${createdCreative.id}`);
      console.log(`  Name: ${createdCreative.name}`);
      console.log(`  Size: ${createdCreative.size.width}x${createdCreative.size.height}`);
      
      if (createdCreative.primaryImageAsset) {
        console.log(`  Asset ID: ${createdCreative.primaryImageAsset.assetId}`);
        console.log(`  Asset Size: ${createdCreative.primaryImageAsset.fileSize} bytes`);
      }
      
      console.log(`  Preview URL: ${createdCreative.previewUrl || 'N/A'}`);
    }

  } catch (error: any) {
    console.error('Error creating creative:', error);
    if (error.root && error.root.Envelope && error.root.Envelope.Body) {
      const fault = error.root.Envelope.Body.Fault;
      if (fault) {
        console.error('SOAP Fault:', JSON.stringify(fault, null, 2));
      }
    }
    process.exit(1);
  }
}

// Additional example: Create a creative with multiple assets
async function createCreativeWithMultipleAssets() {
  try {
    const client = AdManagerClient.loadFromStorage();
    const creativeService = await client.getService('CreativeService', 'v202511');
    
    const advertiserId = 'INSERT_ADVERTISER_ID_HERE';

    // For creatives that support multiple assets (like TemplateCreative)
    const creative = {
      xsi_type: 'TemplateCreative',
      name: `Template Creative with Multiple Assets - ${Date.now()}`,
      advertiserId: advertiserId,
      
      // Template ID - must be a valid template in your network
      creativeTemplateId: 'INSERT_TEMPLATE_ID_HERE',
      
      size: {
        width: 300,
        height: 250,
        isAspectRatio: false
      },
      
      // Multiple creative assets
      creativeTemplateVariableValues: [
        {
          xsi_type: 'AssetCreativeTemplateVariableValue',
          uniqueName: 'ImageAsset1',
          asset: {
            assetByteArray: 'BASE64_ENCODED_IMAGE_1',
            fileName: 'image1.jpg',
            fileSize: 12345
          }
        },
        {
          xsi_type: 'AssetCreativeTemplateVariableValue',
          uniqueName: 'ImageAsset2',
          asset: {
            assetByteArray: 'BASE64_ENCODED_IMAGE_2',
            fileName: 'image2.jpg',
            fileSize: 23456
          }
        }
      ]
    };

    const result = await creativeService.createCreativesAsync([creative]);
    console.log('Template creative with multiple assets created:', result[0].id);
    
  } catch (error) {
    console.error('Error:', error);
  }
}

// Additional example: Update creative asset
async function updateCreativeAsset() {
  try {
    const client = AdManagerClient.loadFromStorage();
    const creativeService = await client.getService('CreativeService', 'v202511');
    
    const creativeId = 'INSERT_CREATIVE_ID_HERE';
    
    // First, get the creative
    const statement = {
      query: `SELECT * FROM Creative WHERE id = ${creativeId}`
    };
    
    const response = await creativeService.getCreativesByStatementAsync(statement);
    
    if (response && response[0] && response[0].results) {
      const creative = response[0].results[0];
      
      // Update the asset
      if (creative.primaryImageAsset) {
        // Read new image
        const newImagePath = path.join(__dirname, '../assets/updated-creative.jpg');
        const newImageData = fs.readFileSync(newImagePath);
        
        creative.primaryImageAsset = {
          assetByteArray: newImageData.toString('base64'),
          fileName: 'updated-creative.jpg',
          fileSize: newImageData.length
        };
        
        // Update the creative
        const updateResult = await creativeService.updateCreativesAsync([creative]);
        console.log('Creative asset updated:', updateResult[0].id);
      }
    }
    
  } catch (error) {
    console.error('Error:', error);
  }
}

// Run the main example
main();

// Uncomment to run other examples:
// createCreativeWithMultipleAssets();
// updateCreativeAsset();
