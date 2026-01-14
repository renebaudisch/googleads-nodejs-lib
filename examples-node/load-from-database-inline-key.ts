/**
 * Example: Load Configuration with Inline Service Account Key from Database
 * 
 * This example demonstrates how to use Google Service Account credentials
 * directly from a database without needing a separate key file.
 * 
 * This is the recommended approach when storing GAM credentials in a database
 * for multi-tenant applications.
 */

import { AdManagerClient } from '../src';

/**
 * Example 1: Load with inline service account key
 * This is exactly the format you get from Google Cloud Console
 */
async function loadWithInlineServiceAccountKey() {
  console.log('=== Example 1: Inline Service Account Key ===\n');
  
  try {
    // This is the exact JSON format you download from Google Cloud Console
    const serviceAccountKey = {
      "type": "service_account",
      "project_id": "your-project-id",
      "private_key_id": "8f87a51356...",
      "private_key": "-----BEGIN PRIVATE KEY-----\nMIIEvgIBADANBgk...\n-----END PRIVATE KEY-----\n",
      "client_email": "your-service-account@your-project.iam.gserviceaccount.com",
      "client_id": "112347974404242226",
      "auth_uri": "https://accounts.google.com/o/oauth2/auth",
      "token_uri": "https://oauth2.googleapis.com/token",
      "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
      "client_x509_cert_url": "https://www.googleapis.com/robot/v1/metadata/x509/...",
      "universe_domain": "googleapis.com"
    };
    
    // Build the configuration with the inline key
    const config = {
      ad_manager: {
        application_name: 'My GAM Application',
        network_code: '123456789',
        service_account_key: serviceAccountKey,  // ← Use the key directly!
        delegated_account: 'admin@yourdomain.com' // Optional: for domain-wide delegation
      }
    };
    
    // Create the client from JSON string
    const client = AdManagerClient.loadFromString(JSON.stringify(config));
    
    console.log('✓ Client created with inline service account key!');
    console.log('  No key file needed!');
    
    // Test the client
    const networkService = await client.getService('NetworkService');
    const network = await networkService.getCurrentNetworkAsync();
    
    console.log(`\nNetwork: ${network[0].displayName}`);
    console.log(`Network Code: ${network[0].networkCode}`);
    
  } catch (error: any) {
    console.error('Error:', error.message);
  }
}

/**
 * Example 2: Real-world database integration
 * Simulates fetching credentials from a database
 */
class GAMCredentialsManager {
  /**
   * Simulate fetching from database
   * In reality, this would be: await db.query('SELECT * FROM gam_credentials WHERE client_id = ?', [clientId])
   */
  static async getCredentialsFromDatabase(clientId: string): Promise<any> {
    // Simulate database record
    return {
      client_id: clientId,
      application_name: 'Multi-Tenant GAM App',
      network_code: '987654321',
      // The service account key is stored as JSON in the database
      service_account_key: {
        type: 'service_account',
        project_id: 'gam-project',
        private_key_id: '1234567890abcdef',
        private_key: '-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n',
        client_email: 'gam-sa@gam-project.iam.gserviceaccount.com',
        client_id: '112347974404242226',
        auth_uri: 'https://accounts.google.com/o/oauth2/auth',
        token_uri: 'https://oauth2.googleapis.com/token',
        auth_provider_x509_cert_url: 'https://www.googleapis.com/oauth2/v1/certs',
        client_x509_cert_url: 'https://www.googleapis.com/robot/v1/metadata/x509/gam-sa%40gam-project.iam.gserviceaccount.com',
        universe_domain: 'googleapis.com'
      },
      delegated_account: 'admin@example.com'
    };
  }
  
  /**
   * Create Ad Manager client from database credentials
   */
  static async createClient(clientId: string): Promise<AdManagerClient> {
    // Fetch from database
    const dbRecord = await this.getCredentialsFromDatabase(clientId);
    
    // Build configuration
    const config = {
      ad_manager: {
        application_name: dbRecord.application_name,
        network_code: dbRecord.network_code,
        service_account_key: dbRecord.service_account_key, // Direct from DB!
        delegated_account: dbRecord.delegated_account
      }
    };
    
    // Create client
    return AdManagerClient.loadFromString(JSON.stringify(config));
  }
}

async function databaseIntegrationExample() {
  console.log('\n=== Example 2: Database Integration ===\n');
  
  try {
    const clientId = 'client-123';
    
    // Create client for specific tenant
    const client = await GAMCredentialsManager.createClient(clientId);
    
    console.log(`✓ Client created for tenant: ${clientId}`);
    console.log('  Service account key loaded directly from database');
    console.log('  No temporary files created!');
    
    // Use the client
    const networkService = await client.getService('NetworkService');
    // ... make API calls
    
  } catch (error: any) {
    console.error('Error:', error.message);
  }
}

/**
 * Example 3: Complete multi-tenant workflow
 */
class MultiTenantGAMService {
  private clients: Map<string, AdManagerClient> = new Map();
  
  /**
   * Get or create client for a tenant
   */
  async getClientForTenant(tenantId: string): Promise<AdManagerClient> {
    // Check cache
    if (this.clients.has(tenantId)) {
      return this.clients.get(tenantId)!;
    }
    
    // Fetch credentials from database (simulated)
    const credentials = await this.fetchCredentialsFromDB(tenantId);
    
    // Build configuration
    const config = {
      ad_manager: {
        application_name: credentials.app_name,
        network_code: credentials.network_code,
        service_account_key: credentials.service_account_key,
        delegated_account: credentials.delegated_account
      }
    };
    
    // Create client
    const client = AdManagerClient.loadFromString(JSON.stringify(config));
    
    // Cache it
    this.clients.set(tenantId, client);
    
    return client;
  }
  
  /**
   * Simulate database query
   */
  private async fetchCredentialsFromDB(tenantId: string): Promise<any> {
    // In reality: const result = await db.query('SELECT * FROM tenant_gam_credentials WHERE tenant_id = ?', [tenantId]);
    return {
      tenant_id: tenantId,
      app_name: `GAM App for ${tenantId}`,
      network_code: '123456789',
      service_account_key: {
        type: 'service_account',
        project_id: 'multi-tenant-gam',
        private_key_id: 'abc123',
        private_key: '-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n',
        client_email: `gam-${tenantId}@multi-tenant-gam.iam.gserviceaccount.com`,
        client_id: '112347974404242226',
        auth_uri: 'https://accounts.google.com/o/oauth2/auth',
        token_uri: 'https://oauth2.googleapis.com/token',
        auth_provider_x509_cert_url: 'https://www.googleapis.com/oauth2/v1/certs',
        client_x509_cert_url: 'https://www.googleapis.com/robot/v1/metadata/x509/...',
        universe_domain: 'googleapis.com'
      },
      delegated_account: `admin-${tenantId}@example.com`
    };
  }
  
  /**
   * Example API call for a tenant
   */
  async getCompaniesForTenant(tenantId: string): Promise<any[]> {
    const client = await this.getClientForTenant(tenantId);
    const companyService = await client.getService('CompanyService');
    
    const statement = {
      query: 'SELECT Id, Name, Type FROM Company LIMIT 100'
    };
    
    const result = await companyService.getCompaniesByStatementAsync(statement);
    return result[0]?.results || [];
  }
}

async function multiTenantExample() {
  console.log('\n=== Example 3: Multi-Tenant Service ===\n');
  
  try {
    const service = new MultiTenantGAMService();
    
    // Get companies for tenant 1
    console.log('Fetching data for tenant-1...');
    const tenant1Client = await service.getClientForTenant('tenant-1');
    console.log('✓ Client ready for tenant-1');
    
    // Get companies for tenant 2
    console.log('Fetching data for tenant-2...');
    const tenant2Client = await service.getClientForTenant('tenant-2');
    console.log('✓ Client ready for tenant-2');
    
    console.log('\n✓ Multi-tenant service ready!');
    console.log('  Each tenant has its own GAM client');
    console.log('  Credentials loaded from database');
    console.log('  Clients are cached for performance');
    
  } catch (error: any) {
    console.error('Error:', error.message);
  }
}

/**
 * Example 4: Database schema suggestion
 */
function showDatabaseSchema() {
  console.log('\n=== Example 4: Suggested Database Schema ===\n');
  
  console.log('PostgreSQL Example:');
  console.log(`
CREATE TABLE gam_credentials (
  id SERIAL PRIMARY KEY,
  tenant_id VARCHAR(255) UNIQUE NOT NULL,
  application_name VARCHAR(255) NOT NULL,
  network_code VARCHAR(50) NOT NULL,
  service_account_key JSONB NOT NULL,  -- ← Store the entire key object as JSON!
  delegated_account VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Index for fast tenant lookup
CREATE INDEX idx_gam_credentials_tenant ON gam_credentials(tenant_id);
  `);
  
  console.log('\nMySQL Example:');
  console.log(`
CREATE TABLE gam_credentials (
  id INT AUTO_INCREMENT PRIMARY KEY,
  tenant_id VARCHAR(255) UNIQUE NOT NULL,
  application_name VARCHAR(255) NOT NULL,
  network_code VARCHAR(50) NOT NULL,
  service_account_key JSON NOT NULL,  -- ← Store as JSON column
  delegated_account VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_tenant (tenant_id)
);
  `);
  
  console.log('\nMongoDB Example:');
  console.log(`
{
  _id: ObjectId,
  tenant_id: "client-123",
  application_name: "My GAM App",
  network_code: "123456789",
  service_account_key: {  // ← Stored as nested object
    type: "service_account",
    project_id: "...",
    private_key: "...",
    client_email: "...",
    // ... rest of the key fields
  },
  delegated_account: "admin@example.com",
  created_at: ISODate,
  updated_at: ISODate
}
  `);
}

// Run all examples
async function main() {
  console.log('Google Ad Manager - Inline Service Account Key Examples\n');
  console.log('='.repeat(60));
  
  // Uncomment the examples you want to run:
  
  // await loadWithInlineServiceAccountKey();
  await databaseIntegrationExample();
  await multiTenantExample();
  showDatabaseSchema();
  
  console.log('\n' + '='.repeat(60));
  console.log('\n✓ All examples completed!');
  console.log('\nKey Benefits:');
  console.log('  ✓ No key files needed - keys stored directly in database');
  console.log('  ✓ Perfect for multi-tenant SaaS applications');
  console.log('  ✓ Secure - keys never written to disk');
  console.log('  ✓ Easy to manage - all credentials in one place');
  console.log('  ✓ Works with any database (PostgreSQL, MySQL, MongoDB, etc.)');
  console.log('\nConfiguration Format:');
  console.log('  Use "service_account_key" with the full Google key object');
  console.log('  No "path_to_private_key_file" needed!');
}

main().catch(console.error);
