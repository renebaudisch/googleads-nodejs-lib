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
 * OAuth2 integration for the googleads library.
 */

import { OAuth2Client, JWT } from 'google-auth-library';
import { GoogleAdsValueError } from './errors';
import { ProxyConfig } from './common';

/**
 * The scopes used for authorizing with the APIs supported by this library.
 */
const SCOPES: Record<string, string> = {
  ad_manager: 'https://www.googleapis.com/auth/dfp',
};

/**
 * Retrieves the scope for the given API name.
 */
export function getAPIScope(apiName: string): string {
  const scope = SCOPES[apiName];
  if (!scope) {
    throw new GoogleAdsValueError(
      `Invalid API name "${apiName}" provided. Acceptable values are: ${Object.keys(
        SCOPES
      ).join(', ')}`
    );
  }
  return scope;
}

/**
 * Base interface for OAuth2 clients.
 */
export interface GoogleOAuth2Client {
  /**
   * Creates an OAuth2 HTTP header.
   */
  createHttpHeader(): Promise<Record<string, string>>;
}

/**
 * A refreshable OAuth2 client for use with Google APIs.
 */
export interface GoogleRefreshableOAuth2Client extends GoogleOAuth2Client {
  /**
   * Refreshes the access token used by the client.
   */
  refresh(): Promise<void>;
}

/**
 * Configuration for OAuth2 clients with access tokens.
 */
export interface AccessTokenConfig {
  accessToken: string;
  tokenExpiry?: Date;
}

/**
 * A simple client for using OAuth2 for Google APIs with an access token.
 */
export class GoogleAccessTokenClient implements GoogleOAuth2Client {
  private accessToken: string;
  private tokenExpiry?: Date;

  constructor(config: AccessTokenConfig) {
    this.accessToken = config.accessToken;
    this.tokenExpiry = config.tokenExpiry;
  }

  async createHttpHeader(): Promise<Record<string, string>> {
    if (this.tokenExpiry && this.tokenExpiry < new Date()) {
      throw new GoogleAdsValueError('Access token has expired.');
    }

    return {
      Authorization: `Bearer ${this.accessToken}`,
    };
  }
}

/**
 * Configuration for OAuth2 clients with refresh tokens.
 */
export interface RefreshTokenConfig {
  clientId: string;
  clientSecret: string;
  refreshToken: string;
  accessToken?: string;
  tokenExpiry?: Date;
  proxyConfig?: ProxyConfig;
}

/**
 * A simple client for using OAuth2 for Google APIs with a refresh token.
 */
export class GoogleRefreshTokenClient implements GoogleRefreshableOAuth2Client {
  private oauth2Client: OAuth2Client;
  private proxyConfig?: ProxyConfig;

  constructor(config: RefreshTokenConfig) {
    this.oauth2Client = new OAuth2Client({
      clientId: config.clientId,
      clientSecret: config.clientSecret,
    });

    this.oauth2Client.setCredentials({
      refresh_token: config.refreshToken,
      access_token: config.accessToken,
      expiry_date: config.tokenExpiry?.getTime(),
    });

    this.proxyConfig = config.proxyConfig;
  }

  async createHttpHeader(): Promise<Record<string, string>> {
    const credentials = this.oauth2Client.credentials;
    
    if (!credentials.expiry_date || credentials.expiry_date < Date.now()) {
      await this.refresh();
    }

    const accessToken = this.oauth2Client.credentials.access_token;
    if (!accessToken) {
      throw new GoogleAdsValueError('Failed to obtain access token.');
    }

    return {
      Authorization: `Bearer ${accessToken}`,
    };
  }

  async refresh(): Promise<void> {
    await this.oauth2Client.refreshAccessToken();
  }
}

/**
 * Configuration for service account OAuth2 clients.
 */
export interface ServiceAccountConfig {
  keyFile?: string;
  key?: any; // Direct service account key object
  scope: string;
  subject?: string;
  proxyConfig?: ProxyConfig;
}

/**
 * A simple client for using OAuth2 for Google APIs with a service account.
 */
export class GoogleServiceAccountClient
  implements GoogleRefreshableOAuth2Client
{
  private jwtClient: JWT;
  private proxyConfig?: ProxyConfig;

  constructor(config: ServiceAccountConfig) {
    // Support both keyFile (path to file) and key (direct object)
    if (config.key) {
      // Use the key object directly
      this.jwtClient = new JWT({
        email: config.key.client_email,
        key: config.key.private_key,
        scopes: [config.scope],
        subject: config.subject,
      });
    } else if (config.keyFile) {
      // Use the key file path
      this.jwtClient = new JWT({
        keyFile: config.keyFile,
        scopes: [config.scope],
        subject: config.subject,
      });
    } else {
      throw new GoogleAdsValueError(
        'Either "keyFile" or "key" must be provided for service account authentication.'
      );
    }

    this.proxyConfig = config.proxyConfig;
  }

  async createHttpHeader(): Promise<Record<string, string>> {
    const credentials = this.jwtClient.credentials;
    
    if (!credentials.expiry_date || credentials.expiry_date < Date.now()) {
      await this.refresh();
    }

    const accessToken = this.jwtClient.credentials.access_token;
    if (!accessToken) {
      throw new GoogleAdsValueError('Failed to obtain access token.');
    }

    return {
      Authorization: `Bearer ${accessToken}`,
    };
  }

  async refresh(): Promise<void> {
    await this.jwtClient.authorize();
  }
}

/**
 * A client that wraps Google Auth Library credentials.
 */
export class GoogleCredentialsClient implements GoogleRefreshableOAuth2Client {
  private credentials: any;

  constructor(credentials: any) {
    this.credentials = credentials;
  }

  async createHttpHeader(): Promise<Record<string, string>> {
    if (
      !this.credentials.expiry_date ||
      this.credentials.expiry_date < Date.now()
    ) {
      await this.refresh();
    }

    const headers = await this.credentials.getRequestHeaders();
    return headers;
  }

  async refresh(): Promise<void> {
    await this.credentials.refreshAccessToken();
  }
}
