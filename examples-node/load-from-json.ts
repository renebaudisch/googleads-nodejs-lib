/**
 * Example: Load Configuration from JSON
 * 
 * This example demonstrates how to load Ad Manager client configuration
 * from JSON files or JSON strings instead of YAML.
 * 
 * The library automatically detects whether the configuration is JSON or YAML.
 */

import { AdManagerClient } from '../src';
import * as fs from 'fs';
import * as path from 'path';

// Example 1: Load from JSON file
async function loadFromJsonFile() {
  console.log('=== Example 1: Load from JSON file ===\n');
  
  try {
    // Load configuration from a JSON file
    // The library will automatically detect that it's JSON
    const client = AdManagerClient.loadFromStorage(
      path.join(__dirname, '../googleads.json')
    );
    
    console.log('✓ Client loaded from JSON file successfully!');
    
    // Test the client
    const networkService = await client.getService('NetworkService');
    const network = await networkService.getCurrentNetworkAsync();
    
    console.log(`Network: ${network[0].displayName}`);
    console.log(`Network Code: ${network[0].networkCode}`);
    
  } catch (error: any) {
    console.error('Error:', error.message);
  }
}

// Example 2: Load from JSON string (useful for database storage)
async function loadFromJsonString() {
  console.log('\n=== Example 2: Load from JSON string ===\n');
  
  try {
    // This is how you might store configuration in a database
    const configFromDatabase = {
      ad_manager: {
        application_name: 'My Application',
        network_code: '123456789',
        path_to_private_key_file: '/path/to/service-account-key.json',
        delegated_account: 'user@example.com'
      },
      enable_compression: false,
      include_utilities_in_user_agent: true
    };
    
    // Convert to JSON string
    const jsonString = JSON.stringify(configFromDatabase);
    
    // Load from the JSON string
    const client = AdManagerClient.loadFromString(jsonString);
    
    console.log('✓ Client loaded from JSON string successfully!');
    console.log('This is perfect for loading config from a database!');
    
  } catch (error: any) {
    console.error('Error:', error.message);
  }
}

// Example 3: Build JSON config dynamically from database
async function loadFromDatabaseExample() {
  console.log('\n=== Example 3: Load from database (simulated) ===\n');
  
  try {
    // Simulate fetching credentials from a database
    const dbCredentials = {
      applicationName: 'My GAM App',
      networkCode: '123456789',
      serviceAccountKeyPath: '/keys/gam-service-account.json',
      delegatedAccount: 'admin@example.com'
    };
    
    // Build the configuration object
    const config = {
      ad_manager: {
        application_name: dbCredentials.applicationName,
        network_code: dbCredentials.networkCode,
        path_to_private_key_file: dbCredentials.serviceAccountKeyPath,
        delegated_account: dbCredentials.delegatedAccount
      },
      enable_compression: false,
      include_utilities_in_user_agent: true
    };
    
    // Convert to JSON string and load
    const client = AdManagerClient.loadFromString(JSON.stringify(config));
    
    console.log('✓ Client loaded from database credentials!');
    console.log(`Application: ${dbCredentials.applicationName}`);
    console.log(`Network Code: ${dbCredentials.networkCode}`);
    
  } catch (error: any) {
    console.error('Error:', error.message);
  }
}

// Example 4: OAuth2 Refresh Token from JSON
async function loadOAuth2FromJson() {
  console.log('\n=== Example 4: OAuth2 with Refresh Token (JSON) ===\n');
  
  try {
    const config = {
      ad_manager: {
        application_name: 'My Application',
        network_code: '123456789',
        client_id: 'your-client-id.apps.googleusercontent.com',
        client_secret: 'your-client-secret',
        refresh_token: 'your-refresh-token'
      },
      enable_compression: true
    };
    
    const client = AdManagerClient.loadFromString(JSON.stringify(config));
    
    console.log('✓ Client loaded with OAuth2 credentials from JSON!');
    console.log('Using refresh token authentication');
    
  } catch (error: any) {
    console.error('Error:', error.message);
  }
}

// Example 5: Real-world database integration example
class ConfigManager {
  /**
   * In a real application, this would fetch from your database
   */
  static async getGamConfigFromDatabase(clientId: string): Promise<any> {
    // Simulate database query
    // In reality: const result = await db.query('SELECT * FROM gam_configs WHERE client_id = ?', [clientId]);
    
    return {
      client_id: clientId,
      application_name: 'Multi-Tenant GAM App',
      network_code: '987654321',
      service_account_key_path: `/keys/${clientId}-gam-key.json`,
      delegated_account: `gam-${clientId}@example.com`,
      enable_compression: true
    };
  }
  
  /**
   * Create Ad Manager client from database configuration
   */
  static async createClientFromDatabase(clientId: string): Promise<AdManagerClient> {
    // Fetch configuration from database
    const dbConfig = await this.getGamConfigFromDatabase(clientId);
    
    // Build the configuration object
    const config = {
      ad_manager: {
        application_name: dbConfig.application_name,
        network_code: dbConfig.network_code,
        path_to_private_key_file: dbConfig.service_account_key_path,
        delegated_account: dbConfig.delegated_account
      },
      enable_compression: dbConfig.enable_compression || false
    };
    
    // Create client from JSON config
    return AdManagerClient.loadFromString(JSON.stringify(config));
  }
}

// Example usage of ConfigManager
async function multiTenantExample() {
  console.log('\n=== Example 5: Multi-tenant database integration ===\n');
  
  try {
    const clientId = 'client-123';
    
    // Create client for specific tenant from database
    const client = await ConfigManager.createClientFromDatabase(clientId);
    
    console.log(`✓ Client created for tenant: ${clientId}`);
    console.log('Configuration loaded from database and converted to JSON');
    
    // Use the client
    const networkService = await client.getService('NetworkService');
    // ... make API calls
    
  } catch (error: any) {
    console.error('Error:', error.message);
  }
}

// Run examples
async function main() {
  console.log('Google Ad Manager - JSON Configuration Examples\n');
  console.log('='.repeat(60));
  
  // Uncomment the examples you want to run:
  
  // await loadFromJsonFile();
  await loadFromJsonString();
  await loadFromDatabaseExample();
  await loadOAuth2FromJson();
  await multiTenantExample();
  
  console.log('\n' + '='.repeat(60));
  console.log('\nAll examples completed!');
  console.log('\nKey Benefits of JSON Configuration:');
  console.log('  ✓ Easy to store in databases (as TEXT/JSON columns)');
  console.log('  ✓ Native JavaScript object format');
  console.log('  ✓ Perfect for multi-tenant applications');
  console.log('  ✓ Simple to construct dynamically from database queries');
  console.log('  ✓ Works seamlessly with existing YAML configs');
}

main().catch(console.error);
