# The Google Ad Manager SOAP API Node.js client library

This client library simplifies accessing the Google Ad Manager SOAP API from Node.js applications.
The library provides easy ways to store your authentication and create SOAP web service clients.

**This is a complete TypeScript/Node.js port of the original Python library.**

## Getting started

### 1. Install the library

```bash
npm install @googleads/googleads-node-lib
```

Or with yarn:

```bash
yarn add @googleads/googleads-node-lib
```

### 2. Configure authentication

You can use either YAML or JSON format for configuration. The library automatically detects the format.

**Option A: YAML Configuration**

Copy the [googleads.yaml](https://github.com/googleads/googleads-python-lib/blob/main/examples-node/googleads.yaml)
file to your home directory.

**Option B: JSON Configuration**

Create a `googleads.json` file (see [example file](./examples-node/googleads.json) in this repository).

This will be used to store credentials and other settings that can be loaded to initialize a client.

### 3. Set up your OAuth2 credentials

The Ad Manager API uses [OAuth2](http://oauth.net/2/) as the authentication mechanism.

**If you're accessing an API using your own credentials...**

Configure your `googleads.yaml` with:
- `client_id`
- `client_secret`
- `refresh_token`

**If you're accessing an API on behalf of clients (service account)...**

Configure your `googleads.yaml` with:
- `path_to_private_key_file`
- `delegated_account` (optional)

## Usage Examples

### TypeScript

```typescript
import { AdManagerClient, StatementBuilder } from '@googleads/googleads-node-lib';

// Load client from YAML file
const client = AdManagerClient.loadFromStorage();

// Get a service
const networkService = await client.getService('NetworkService');
const network = await networkService.getCurrentNetworkAsync();
console.log(`Network: ${network[0].displayName}`);

// Use StatementBuilder for PQL queries
const statementBuilder = new StatementBuilder()
  .select('Id, Name')
  .from('Company')
  .where('Type = :type')
  .withBindVariable('type', 'ADVERTISER')
  .limit(500);

const companyService = await client.getService('CompanyService');
const result = await companyService.getCompaniesByStatementAsync(
  statementBuilder.toStatement()
);
```

### JavaScript

```javascript
const { AdManagerClient } = require('@googleads/googleads-node-lib');

const client = AdManagerClient.loadFromStorage();

async function getCompanies() {
  const companyService = await client.getService('CompanyService');
  const statement = {
    query: 'SELECT Id, Name FROM Company LIMIT 500'
  };
  
  const result = await companyService.getCompaniesByStatementAsync(statement);
  return result[0].results;
}
```

## Where can I find examples?

You can find code examples in the [examples-node](./examples-node) directory of this repository.

### Available Examples:

- **[Get All Companies](./examples-node/get-all-companies.ts)** - Demonstrates pagination and PQL queries

- **[Creative Service with Assets](./examples-node/creative-service-with-assets.ts)** - Shows how to create image creatives with CreativeAsset, including:
  - Creating image creatives with base64-encoded assets
  - Working with template creatives and multiple assets
  - Updating existing creative assets
  - Reference: [CreativeService.CreativeAsset API](https://developers.google.com/ad-manager/api/reference/v202511/CreativeService.CreativeAsset)

- **[Create HTML5 Creative](./examples-node/create-html5-creative.ts)** - Demonstrates uploading HTML5 creatives from ZIP files:
  - Upload HTML5 ZIP files as CustomCreative
  - Work with custom HTML snippets for iframe wrappers
  - Create responsive creatives with aspect ratios
  - Update existing HTML5 creatives
  - Reference: [CreativeService.CustomCreative API](https://developers.google.com/ad-manager/api/reference/v202511/CreativeService.CustomCreative)

See the [examples README](./examples-node/README.md) for detailed documentation on running these examples.

## Configuration: YAML or JSON

The library supports both YAML and JSON configuration formats. The format is automatically detected.

### Loading from YAML or JSON Files

```typescript
// Load from default location (~/googleads.yaml or ~/googleads.json):
const client = AdManagerClient.loadFromStorage();

// Or specify a custom path (YAML):
const client = AdManagerClient.loadFromStorage('/path/to/googleads.yaml');

// Or specify a custom path (JSON):
const client = AdManagerClient.loadFromStorage('/path/to/googleads.json');
```

### Loading from JSON String (Perfect for Database Storage)

```typescript
// Build configuration from database or other sources
const config = {
  ad_manager: {
    application_name: 'My Application',
    network_code: '123456789',
    path_to_private_key_file: '/path/to/service-account-key.json',
    delegated_account: 'user@example.com'
  },
  enable_compression: false
};

// Load directly from JSON string
const client = AdManagerClient.loadFromString(JSON.stringify(config));
```

### JSON Configuration Examples

**Service Account (JSON):**
```json
{
  "ad_manager": {
    "application_name": "My Application",
    "network_code": "123456789",
    "path_to_private_key_file": "/path/to/key.json",
    "delegated_account": "user@example.com"
  },
  "enable_compression": false
}
```

**OAuth2 Refresh Token (JSON):**
```json
{
  "ad_manager": {
    "application_name": "My Application",
    "network_code": "123456789",
    "client_id": "your-client-id.apps.googleusercontent.com",
    "client_secret": "your-client-secret",
    "refresh_token": "your-refresh-token"
  }
}
```

See the **[Load from JSON example](./examples-node/load-from-json.ts)** for complete examples including multi-tenant database integration.

## Where do I submit bug reports and/or feature requests?

If you have issues directly related to the client library, use the [issue tracker](https://github.com/googleads/googleads-python-lib/issues).

If you have issues pertaining to a specific API, use the product support forum:
* [Ad Manager](https://groups.google.com/forum/#!forum/google-doubleclick-for-publishers-api)

## Requirements

- Node.js 14.0.0 or higher
- TypeScript 5.0+ (for TypeScript projects)

## Dependencies

- `soap` - SOAP client for Node.js
- `google-auth-library` - Google OAuth2 authentication
- `axios` - HTTP client
- `js-yaml` - YAML parser
- `luxon` - DateTime handling

## Supported API Versions

- v202502
- v202505
- v202508
- v202511

## License

Apache License 2.0
