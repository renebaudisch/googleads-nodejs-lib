# Google Ad Manager API Node.js Examples

This directory contains code examples demonstrating how to use the Google Ad Manager API Node.js client library.

## Prerequisites

Before running these examples, make sure you have:

1. **Configured authentication**: Set up your `googleads.yaml` file in your home directory with your OAuth2 credentials
2. **Installed dependencies**: Run `npm install` in the root directory
3. **Built the library**: Run `npm run build` in the root directory

## Available Examples

### 1. Get All Companies
**File**: `get-all-companies.ts`

Demonstrates how to:
- Load the Ad Manager client from YAML configuration
- Get a service (CompanyService)
- Use StatementBuilder to create PQL queries
- Paginate through results
- Handle response data

**Usage**:
```bash
npx ts-node examples-node/get-all-companies.ts
```

### 2. Creative Service with Assets
**File**: `creative-service-with-assets.ts`

Demonstrates how to:
- Create image creatives with CreativeAsset
- Upload image data (base64 encoded)
- Work with creative properties (size, destination URL, etc.)
- Create template creatives with multiple assets
- Update existing creative assets

**Reference**: [CreativeService.CreativeAsset API Documentation](https://developers.google.com/ad-manager/api/reference/v202511/CreativeService.CreativeAsset)

**Before running**:
1. Create an `assets/` directory in the root
2. Add a sample image file: `assets/sample-creative.jpg`
3. Replace `INSERT_ADVERTISER_ID_HERE` with your advertiser ID

**Usage**:
```bash
npx ts-node examples-node/creative-service-with-assets.ts
```

### 3. Create HTML5 Creative
**File**: `create-html5-creative.ts`

Demonstrates how to:
- Create HTML5 creatives by uploading ZIP files
- Work with CustomCreative for HTML5 assets
- Use custom HTML snippets for iframe wrappers
- Create responsive creatives with aspect ratios
- Update existing HTML5 creatives with new ZIP files
- Handle click tracking in HTML5 creatives

**Reference**: [CreativeService.CustomCreative API Documentation](https://developers.google.com/ad-manager/api/reference/v202511/CreativeService.CustomCreative)

**HTML5 ZIP Requirements**:
- Must contain `index.html` at root level
- Maximum 1MB for standard display (5MB for interstitials)
- Can include CSS, JS, and image assets in subdirectories
- Must handle clicks with `clickTAG` or Ad Manager macros

**Before running**:
1. Create an `assets/` directory in the root
2. Add a sample HTML5 ZIP file: `assets/html5-creative.zip`
3. Replace `INSERT_ADVERTISER_ID_HERE` with your advertiser ID

**Usage**:
```bash
npx ts-node examples-node/create-html5-creative.ts
```

**Example HTML5 ZIP structure**:
```
html5-creative.zip
├── index.html
├── css/
│   └── style.css
├── js/
│   └── script.js
└── images/
    ├── bg.jpg
    └── logo.png
```

## Common Patterns

### Loading the Client

```typescript
import { AdManagerClient } from '../src';

// Load from default location (~/ googleads.yaml)
const client = AdManagerClient.loadFromStorage();

// Or specify a custom path
const client = AdManagerClient.loadFromStorage('/path/to/googleads.yaml');
```

### Getting a Service

```typescript
// Get service with default (latest) version
const companyService = await client.getService('CompanyService');

// Or specify a specific version
const creativeService = await client.getService('CreativeService', 'v202511');
```

### Using StatementBuilder

```typescript
import { StatementBuilder } from '../src';

const statement = new StatementBuilder()
  .select('Id, Name, Type')
  .from('Company')
  .where('Type = :type')
  .withBindVariable('type', 'ADVERTISER')
  .limit(500)
  .offset(0)
  .toStatement();

const result = await service.getCompaniesByStatementAsync(statement);
```

### Pagination

```typescript
let offset = 0;
const limit = 500;
let totalResults = 0;
const allItems: any[] = [];

do {
  const statement = new StatementBuilder()
    .select('Id, Name')
    .from('Company')
    .limit(limit)
    .offset(offset)
    .toStatement();
    
  const response = await service.getCompaniesByStatementAsync(statement);
  
  if (response && response[0] && response[0].results) {
    allItems.push(...response[0].results);
    totalResults = response[0].totalResultSetSize || 0;
    offset += response[0].results.length;
  } else {
    break;
  }
} while (allItems.length < totalResults);
```

### Error Handling

```typescript
try {
  const result = await service.someMethodAsync(params);
  // Process result
} catch (error: any) {
  console.error('Error:', error.message);
  
  // Check for SOAP Fault details
  if (error.root && error.root.Envelope && error.root.Envelope.Body) {
    const fault = error.root.Envelope.Body.Fault;
    if (fault) {
      console.error('SOAP Fault:', JSON.stringify(fault, null, 2));
    }
  }
}
```

## Creating Your Own Examples

To create a new example:

1. Create a new `.ts` file in this directory
2. Import the necessary modules:
   ```typescript
   import { AdManagerClient, StatementBuilder } from '../src';
   ```
3. Write your async function
4. Add proper error handling
5. Document what the example demonstrates

## Running Examples in JavaScript

If you prefer JavaScript over TypeScript, you can:

1. First build the library: `npm run build`
2. Create a `.js` file using CommonJS:
   ```javascript
   const { AdManagerClient } = require('../dist/index');
   
   async function main() {
     const client = AdManagerClient.loadFromStorage();
     // Your code here
   }
   
   main();
   ```
3. Run with: `node examples-node/your-example.js`

## Additional Resources

- [Ad Manager API Documentation](https://developers.google.com/ad-manager/api)
- [API Reference v202511](https://developers.google.com/ad-manager/api/reference/v202511)
- [Publisher Query Language (PQL) Reference](https://developers.google.com/ad-manager/api/pql)
- [Main Library README](../README.md)

## Support

If you encounter issues:

1. Check that your `googleads.yaml` is properly configured
2. Verify you have the necessary permissions in your Ad Manager network
3. Review the [Ad Manager API forum](https://groups.google.com/forum/#!forum/google-doubleclick-for-publishers-api)
4. File an issue on [GitHub](https://github.com/renebaudisch/googleads-nodejs-lib/issues)
