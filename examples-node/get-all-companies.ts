/**
 * Example: Get all companies from Ad Manager
 * 
 * This example demonstrates how to retrieve all companies from your Ad Manager network.
 */

import { AdManagerClient, StatementBuilder } from '../src';

async function main() {
  try {
    // Load client from YAML file in home directory
    const client = AdManagerClient.loadFromStorage();

    // Get the CompanyService
    const companyService = await client.getService('CompanyService');

    // Create a statement to select all companies
    const statementBuilder = new StatementBuilder()
      .select('Id, Name, Type')
      .from('Company')
      .limit(500)
      .offset(0);

    let totalResultSetSize = 0;
    let companies: any[] = [];

    // Paginate through results
    do {
      const statement = statementBuilder.toStatement();
      const result = await companyService.getCompaniesByStatementAsync(statement);
      
      if (result && result[0] && result[0].results) {
        companies = companies.concat(result[0].results);
        totalResultSetSize = result[0].totalResultSetSize || 0;
        
        console.log(`Retrieved ${companies.length} of ${totalResultSetSize} companies`);
        
        // Update offset for next page
        statementBuilder.offset(companies.length);
      } else {
        break;
      }
    } while (companies.length < totalResultSetSize);

    console.log(`\nTotal companies retrieved: ${companies.length}`);
    
    // Display first 10 companies
    console.log('\nFirst 10 companies:');
    companies.slice(0, 10).forEach((company: any) => {
      console.log(`  ID: ${company.id}, Name: ${company.name}, Type: ${company.type}`);
    });

  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

// Run the example
main();
