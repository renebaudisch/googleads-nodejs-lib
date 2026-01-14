/**
 * Copyright 2013 Google Inc. All Rights Reserved.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *      http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

/**
 * Common client library functions and classes used by all products.
 */

import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import * as yaml from 'js-yaml';
import { GoogleAdsValueError } from './errors';
import {
  GoogleOAuth2Client,
  GoogleRefreshTokenClient,
  GoogleServiceAccountClient,
  getAPIScope,
} from './oauth2';

export const VERSION = '48.0.0';
const COMMON_LIB_SIG = `googleads/${VERSION}`;
const LOGGING_KEY = 'logging';
const HTTP_PROXY_YAML_KEY = 'http';
const HTTPS_PROXY_YAML_KEY = 'https';
const PROXY_CONFIG_KEY = 'proxy_config';
const NODE_VERSION = `Node.js/${process.version}`;

const OAUTH2_INSTALLED_APP_KEYS = ['client_id', 'client_secret', 'refresh_token'];
const OAUTH2_SERVICE_ACCT_KEYS = ['path_to_private_key_file'];
const OAUTH2_SERVICE_ACCT_INLINE_KEYS = ['service_account_key'];
const OAUTH2_SERVICE_ACCT_KEYS_OPTIONAL = ['delegated_account'];

export const ENABLE_COMPRESSION_KEY = 'enable_compression';
export const CUSTOM_HEADERS_KEY = 'custom_http_headers';

const UTILITY_REGISTER_YAML_KEY = 'include_utilities_in_user_agent';

/**
 * Utility registry for tracking utilities used.
 */
export class UtilityRegistry {
  private enabled: boolean = true;
  private registry: Set<string> = new Set();

  contains(utility: string): boolean {
    return this.registry.has(utility);
  }

  [Symbol.iterator](): Iterator<string> {
    return this.registry.values();
  }

  add(obj: string): void {
    if (this.enabled) {
      this.registry.add(obj);
    }
  }

  clear(): void {
    this.registry.clear();
  }

  setEnabled(value: boolean): void {
    this.enabled = value;
  }

  get size(): number {
    return this.registry.size;
  }
}

const utilityRegistry = new UtilityRegistry();

/**
 * Generates a library signature suitable for a user agent field.
 */
export function generateLibSig(shortName: string): string {
  const utilitiesUsed = Array.from(utilityRegistry).sort().join(', ');
  utilityRegistry.clear();

  if (utilitiesUsed) {
    return ` (${shortName}, ${COMMON_LIB_SIG}, ${NODE_VERSION}, ${utilitiesUsed})`;
  } else {
    return ` (${shortName}, ${COMMON_LIB_SIG}, ${NODE_VERSION})`;
  }
}

/**
 * Proxy configuration.
 */
export interface ProxyConfigOptions {
  httpProxy?: string;
  httpsProxy?: string;
  caFile?: string;
  disableCertificateValidation?: boolean;
}

/**
 * A utility for configuring the usage of a proxy.
 */
export class ProxyConfig {
  public readonly httpProxy?: string;
  public readonly httpsProxy?: string;
  public readonly caFile?: string;
  public readonly disableCertificateValidation: boolean;
  public readonly proxies: Record<string, string>;

  constructor(options: ProxyConfigOptions = {}) {
    this.httpProxy = options.httpProxy;
    this.httpsProxy = options.httpsProxy;
    this.disableCertificateValidation = options.disableCertificateValidation || false;
    this.caFile = this.disableCertificateValidation ? undefined : options.caFile;
    
    this.proxies = {};
    if (this.httpsProxy) {
      this.proxies.https = this.httpsProxy;
    }
    if (this.httpProxy) {
      this.proxies.http = this.httpProxy;
    }
  }
}

/**
 * Contains shared startup code between clients.
 */
export class CommonClient {
  constructor() {
    // Check Node.js version
    const majorVersion = parseInt(process.version.slice(1).split('.')[0]);
    if (majorVersion < 14) {
      console.warn(
        `This library is being run by an unsupported Node.js version (${process.version}). ` +
        'In order to benefit from important security improvements and ensure ' +
        'compatibility with this library, upgrade to Node.js 14 or higher.'
      );
    }
  }
}

/**
 * Load configuration from YAML or JSON string.
 * Automatically detects the format based on the content.
 */
export function loadFromString(
  configDoc: string,
  productYamlKey: string,
  requiredClientValues: string[],
  optionalProductValues: string[]
): any {
  let data: any;
  
  // Try to parse as JSON first, then fall back to YAML
  try {
    data = JSON.parse(configDoc);
  } catch (jsonError) {
    // Not valid JSON, try YAML
    try {
      data = yaml.load(configDoc) as any || {};
    } catch (yamlError) {
      throw new GoogleAdsValueError(
        'Configuration string could not be parsed as JSON or YAML. ' +
        'Please ensure the format is valid.'
      );
    }
  }

  if (data.dfp) {
    throw new GoogleAdsValueError(
      'Please replace the "dfp" key in the configuration with ' +
      '"ad_manager" to fix this issue.'
    );
  }

  const productData = data[productYamlKey];
  if (!productData) {
    throw new GoogleAdsValueError(
      `The "${productYamlKey}" configuration is missing`
    );
  }

  if (typeof productData !== 'object') {
    throw new GoogleAdsValueError(
      `The "${productYamlKey}" configuration is empty or invalid`
    );
  }

  includeUtilitiesInUserAgent(data[UTILITY_REGISTER_YAML_KEY] !== false);

  const originalKeys = Object.keys(productData);
  const clientKwargs: any = {};

  // Helper function to convert snake_case to camelCase
  const toCamelCase = (str: string): string => {
    return str.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
  };

  try {
    for (const key of requiredClientValues) {
      const camelKey = toCamelCase(key);
      clientKwargs[camelKey] = productData[key];
      delete productData[key];
    }
  } catch (error) {
    throw new GoogleAdsValueError(
      `Some of the required values are missing. Required values are: ${requiredClientValues.join(', ')}, ` +
      `actual values are ${originalKeys.join(', ')}`
    );
  }

  const proxyConfigData = data[PROXY_CONFIG_KEY] || {};
  const proxyConfig = extractProxyConfig(productYamlKey, proxyConfigData);
  clientKwargs.proxyConfig = proxyConfig;
  clientKwargs.oauth2Client = extractOAuth2Client(
    productYamlKey,
    productData,
    proxyConfig
  );

  clientKwargs[ENABLE_COMPRESSION_KEY] = data[ENABLE_COMPRESSION_KEY] || false;
  clientKwargs[CUSTOM_HEADERS_KEY] = data[CUSTOM_HEADERS_KEY] || null;

  for (const value of optionalProductValues) {
    if (productData[value] !== undefined) {
      const camelValue = toCamelCase(value);
      clientKwargs[camelValue] = productData[value];
      delete productData[value];
    }
  }

  if (Object.keys(productData).length > 0) {
    console.warn(
      `Could not recognize the following keys: ${Object.keys(productData).join(', ')}. They were ignored.`
    );
  }

  return clientKwargs;
}

/**
 * Load configuration from YAML or JSON file.
 * Automatically detects the format based on the file content.
 */
export function loadFromStorage(
  filePath: string,
  productYamlKey: string,
  requiredClientValues: string[],
  optionalProductValues: string[]
): any {
  let resolvedPath = filePath;
  if (!path.isAbsolute(filePath)) {
    resolvedPath = filePath.replace(/^~/, os.homedir());
  }

  let configDoc: string;
  try {
    configDoc = fs.readFileSync(resolvedPath, 'utf8');
  } catch (error) {
    throw new GoogleAdsValueError(
      `Configuration file at ${resolvedPath} could not be opened.`
    );
  }

  try {
    return loadFromString(
      configDoc,
      productYamlKey,
      requiredClientValues,
      optionalProductValues
    );
  } catch (error) {
    if (error instanceof GoogleAdsValueError) {
      throw new GoogleAdsValueError(
        `Configuration file at ${resolvedPath} has issues: ${error.message}`
      );
    }
    throw error;
  }
}

/**
 * Extract OAuth2 client from configuration.
 */
function extractOAuth2Client(
  productYamlKey: string,
  productData: any,
  proxyConfig: ProxyConfig
): GoogleOAuth2Client {
  const oauth2Kwargs: any = {
    proxyConfig: proxyConfig,
  };

  // Check for installed app flow (OAuth2 with refresh token)
  if (OAUTH2_INSTALLED_APP_KEYS.every((key) => productData[key])) {
    const client = new GoogleRefreshTokenClient({
      clientId: productData.client_id,
      clientSecret: productData.client_secret,
      refreshToken: productData.refresh_token,
      proxyConfig: proxyConfig,
    });

    for (const key of OAUTH2_INSTALLED_APP_KEYS) {
      delete productData[key];
    }

    return client;
  } 
  // Check for service account with inline key object
  else if (OAUTH2_SERVICE_ACCT_INLINE_KEYS.every((key) => productData[key])) {
    const client = new GoogleServiceAccountClient({
      key: productData.service_account_key,
      scope: getAPIScope(productYamlKey),
      subject: productData.delegated_account,
      proxyConfig: proxyConfig,
    });

    for (const key of OAUTH2_SERVICE_ACCT_INLINE_KEYS) {
      delete productData[key];
    }
    for (const key of OAUTH2_SERVICE_ACCT_KEYS_OPTIONAL) {
      delete productData[key];
    }

    return client;
  }
  // Check for service account with key file path
  else if (OAUTH2_SERVICE_ACCT_KEYS.every((key) => productData[key])) {
    const client = new GoogleServiceAccountClient({
      keyFile: productData.path_to_private_key_file,
      scope: getAPIScope(productYamlKey),
      subject: productData.delegated_account,
      proxyConfig: proxyConfig,
    });

    for (const key of OAUTH2_SERVICE_ACCT_KEYS) {
      delete productData[key];
    }
    for (const key of OAUTH2_SERVICE_ACCT_KEYS_OPTIONAL) {
      delete productData[key];
    }

    return client;
  } else {
    throw new GoogleAdsValueError(
      'Your configuration is incorrectly configured for OAuth2. You need to ' +
      'specify credentials for either:\n' +
      `  - Installed application flow: ${OAUTH2_INSTALLED_APP_KEYS.join(', ')}\n` +
      `  - Service account with key file: ${OAUTH2_SERVICE_ACCT_KEYS.join(', ')}\n` +
      `  - Service account with inline key: ${OAUTH2_SERVICE_ACCT_INLINE_KEYS.join(', ')}`
    );
  }
}

/**
 * Extract proxy configuration.
 */
function extractProxyConfig(
  productYamlKey: string,
  proxyConfigData: any
): ProxyConfig {
  return new ProxyConfig({
    httpProxy: proxyConfigData[HTTP_PROXY_YAML_KEY],
    httpsProxy: proxyConfigData[HTTPS_PROXY_YAML_KEY],
    caFile: proxyConfigData.cafile,
    disableCertificateValidation:
      proxyConfigData.disable_certificate_validation || false,
  });
}

/**
 * Configure the logging of utilities in the User-Agent.
 */
export function includeUtilitiesInUserAgent(value: boolean): void {
  utilityRegistry.setEnabled(value);
}

/**
 * Add a utility to the registry directly.
 */
export function addToUtilityRegistry(utilityName: string): void {
  utilityRegistry.add(utilityName);
}

/**
 * Header handler interface.
 */
export interface HeaderHandler {
  getSOAPHeaders(): any;
  getHTTPHeaders(): Promise<Record<string, string>>;
}
