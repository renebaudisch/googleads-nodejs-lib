/**
 * Basic test to verify the library loads correctly
 */

const googleads = require('./dist/index');

console.log('Testing Google Ads Node.js Library...\n');

// Test 1: Check exports
console.log('✓ Library loaded successfully');
console.log('  Exported classes:', Object.keys(googleads).join(', '));

// Test 2: Check AdManagerClient exists
if (googleads.AdManagerClient) {
  console.log('✓ AdManagerClient is available');
} else {
  console.error('✗ AdManagerClient is missing');
  process.exit(1);
}

// Test 3: Check OAuth2 clients
if (googleads.GoogleRefreshTokenClient && googleads.GoogleServiceAccountClient) {
  console.log('✓ OAuth2 clients are available');
} else {
  console.error('✗ OAuth2 clients are missing');
  process.exit(1);
}

// Test 4: Check error classes
if (googleads.GoogleAdsError && googleads.GoogleAdsValueError) {
  console.log('✓ Error classes are available');
} else {
  console.error('✗ Error classes are missing');
  process.exit(1);
}

// Test 5: Check StatementBuilder
if (googleads.StatementBuilder) {
  console.log('✓ StatementBuilder is available');
  
  // Test StatementBuilder functionality
  const builder = new googleads.StatementBuilder();
  const statement = builder
    .select('Id, Name')
    .from('Company')
    .where('Type = :type')
    .withBindVariable('type', 'ADVERTISER')
    .limit(500)
    .toStatement();
  
  if (statement.query && statement.query.includes('SELECT Id, Name FROM Company')) {
    console.log('✓ StatementBuilder works correctly');
  } else {
    console.error('✗ StatementBuilder query generation failed');
    process.exit(1);
  }
} else {
  console.error('✗ StatementBuilder is missing');
  process.exit(1);
}

// Test 6: Check ProxyConfig
if (googleads.ProxyConfig) {
  console.log('✓ ProxyConfig is available');
  const proxyConfig = new googleads.ProxyConfig({
    httpProxy: 'http://proxy.example.com:8080',
    httpsProxy: 'https://proxy.example.com:8080'
  });
  if (proxyConfig.proxies.http && proxyConfig.proxies.https) {
    console.log('✓ ProxyConfig works correctly');
  }
} else {
  console.error('✗ ProxyConfig is missing');
  process.exit(1);
}

console.log('\n✓ All basic tests passed!');
console.log('\nThe library has been successfully ported to Node.js!');
