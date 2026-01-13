# The Google Ad Manager SOAP API Node.js client library

This client library simplifies accessing the Google Ad Manager SOAP API from Node.js applications.
The library provides easy ways to store your authentication and create SOAP web service clients.

**This is a complete port of the Python library to Node.js/TypeScript.**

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

Copy the [googleads.yaml](https://github.com/googleads/googleads-python-lib/blob/main/googleads.yaml)
file to your home directory or project root.

This will be used to store credentials and other settings that can be loaded to initialize a client.

### 3. Set up your OAuth2 credentials

The Ad Manager API uses [OAuth2](http://oauth.net/2/) as the authentication mechanism.

#### Using your own credentials (server-to-server flow):

Configure your `googleads.yaml` with:
- `client_id`
- `client_secret`
- `refresh_token`

#### Using a service account:

Configure your `googleads.yaml` with:
- `path_to_private_key_file`
- `delegated_account` (optional)

## Usage Examples

### TypeScript

```typescript
import { AdManagerClient, StatementBuilder } from '@googleads/googleads-node-lib';

// Load client from YAML file
const client = AdManagerClient.loadFromStorage('path/to/googleads.yaml');

// Or create client programmatically
const client = new AdManagerClient({
  oauth2Client: new GoogleRefreshTokenClient({
    clientId: 'YOUR_CLIENT_ID',
    clientSecret: 'YOUR_CLIENT_SECRET',
    refreshToken: 'YOUR_REFRESH_TOKEN'
  }),
  applicationName: 'My Application',
  networkCode: 'YOUR_NETWORK_CODE'
});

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
  .limit(500)
  .offset(0);

const companyService = await client.getService('CompanyService');
const result = await companyService.getCompaniesByStatementAsync(
  statementBuilder.toStatement()
);
```

### JavaScript

```javascript
const { AdManagerClient, GoogleRefreshTokenClient } = require('@googleads/googleads-node-lib');

// Load client from default location (~/ googleads.yaml)
const client = AdManagerClient.loadFromStorage();

// Get a service and make a call
async function getAllCompanies() {
  const companyService = await client.getService('CompanyService');
  const statement = {
    query: 'SELECT Id, Name FROM Company LIMIT 500'
  };
  
  const result = await companyService.getCompaniesByStatementAsync(statement);
  return result[0].results;
}

getAllCompanies()
  .then(companies => console.log('Companies:', companies))
  .catch(error => console.error('Error:', error));
```

### Downloading Reports

```typescript
import * as fs from 'fs';

const dataDownloader = client.getDataDownloader();

// Define report job
const reportJob = {
  reportQuery: {
    dimensions: ['DATE', 'LINE_ITEM_NAME'],
    columns: ['AD_SERVER_IMPRESSIONS', 'AD_SERVER_CLICKS'],
    dateRangeType: 'LAST_MONTH'
  }
};

// Wait for report to complete
const reportJobId = await dataDownloader.waitForReport(reportJob);

// Download report to file
const outputFile = fs.createWriteStream('report.csv');
await dataDownloader.downloadReportToFile(
  reportJobId,
  'CSV_DUMP',
  outputFile
);
```

## Caching authentication information

The library can load authentication details from a YAML file:

```typescript
// Use the default location - your home directory:
const client = AdManagerClient.loadFromStorage();

// Or specify a custom path:
const client = AdManagerClient.loadFromStorage('/path/to/googleads.yaml');
```

## API Reference

### AdManagerClient

Main client class for interacting with the Ad Manager API.

**Methods:**
- `static loadFromStorage(path?: string): AdManagerClient` - Load from YAML file
- `static loadFromString(yamlDoc: string): AdManagerClient` - Load from YAML string
- `async getService(serviceName: string, version?: string, server?: string): Promise<any>` - Get a service client
- `getDataDownloader(version?: string, server?: string): DataDownloader` - Get data downloader

### StatementBuilder

Fluent builder for constructing PQL queries.

**Methods:**
- `select(columns: string): this`
- `from(table: string): this`
- `where(clause: string): this`
- `orderBy(column: string, ascending?: boolean): this`
- `limit(limit: number): this`
- `offset(value: number): this`
- `withBindVariable(key: string, value: any): this`
- `toStatement(): any`

### DataDownloader

Utility for downloading reports and PQL result sets.

**Methods:**
- `async waitForReport(reportJob: any, pollTimeSeconds?: number): Promise<string>`
- `async downloadReportToFile(reportJobId: string, exportFormat: string, outfile: NodeJS.WritableStream, options?): Promise<void>`

## Requirements

- Node.js 14.0.0 or higher
- TypeScript 5.0+ (for TypeScript projects)

## Dependencies

- `soap` - SOAP client
- `google-auth-library` - Google authentication
- `axios` - HTTP client
- `js-yaml` - YAML parser
- `luxon` - Date/time handling

## Supported API Versions

- v202502
- v202505
- v202508
- v202511

## Migration from Python

This library maintains API compatibility with the Python version where possible. Key differences:

1. **Async/Await**: All API calls are asynchronous and return Promises
2. **Naming**: Method names use camelCase instead of snake_case
3. **Imports**: Use ES6/CommonJS imports instead of Python imports

### Python to Node.js mapping:

```python
# Python
from googleads import ad_manager

client = ad_manager.AdManagerClient.LoadFromStorage()
network_service = client.GetService('NetworkService')
network = network_service.getCurrentNetwork()
```

```typescript
// Node.js/TypeScript
import { AdManagerClient } from '@googleads/googleads-node-lib';

const client = AdManagerClient.loadFromStorage();
const networkService = await client.getService('NetworkService');
const network = await networkService.getCurrentNetworkAsync();
```

## Support

For issues related to this library, please file an issue on GitHub.

For API-specific questions, use the [Ad Manager API forum](https://groups.google.com/forum/#!forum/google-doubleclick-for-publishers-api).

## License

Apache License 2.0

## Authors

- Original Python library: Mark Saniscalchi, David Wihl, Ben Karl
- Node.js port: Google Inc.
