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

Copy the [googleads.yaml](https://github.com/googleads/googleads-python-lib/blob/main/googleads.yaml)
file to your home directory.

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

## Caching authentication information

The library can load authentication details from a YAML file:

```typescript
// Use the default location - your home directory:
const client = AdManagerClient.loadFromStorage();

// Or specify a custom path:
const client = AdManagerClient.loadFromStorage('/path/to/googleads.yaml');
```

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

## Migration from Python

This library maintains API compatibility with the Python version where possible. Key differences:

1. **Async/Await**: All API calls are asynchronous and return Promises
2. **Naming**: Method names use camelCase instead of snake_case
3. **Imports**: Use ES6/CommonJS imports instead of Python imports

### Example comparison:

**Python:**
```python
from googleads import ad_manager

client = ad_manager.AdManagerClient.LoadFromStorage()
network_service = client.GetService('NetworkService')
network = network_service.getCurrentNetwork()
```

**Node.js/TypeScript:**
```typescript
import { AdManagerClient } from '@googleads/googleads-node-lib';

const client = AdManagerClient.loadFromStorage();
const networkService = await client.getService('NetworkService');
const network = await networkService.getCurrentNetworkAsync();
```

## Authors

- Original Python library: Mark Saniscalchi, David Wihl, Ben Karl
- Node.js/TypeScript port: Google Inc.

## License

Apache License 2.0
