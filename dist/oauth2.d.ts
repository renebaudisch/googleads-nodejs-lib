import { ProxyConfig } from './common';
export declare function getAPIScope(apiName: string): string;
export interface GoogleOAuth2Client {
    createHttpHeader(): Promise<Record<string, string>>;
}
export interface GoogleRefreshableOAuth2Client extends GoogleOAuth2Client {
    refresh(): Promise<void>;
}
export interface AccessTokenConfig {
    accessToken: string;
    tokenExpiry?: Date;
}
export declare class GoogleAccessTokenClient implements GoogleOAuth2Client {
    private accessToken;
    private tokenExpiry?;
    constructor(config: AccessTokenConfig);
    createHttpHeader(): Promise<Record<string, string>>;
}
export interface RefreshTokenConfig {
    clientId: string;
    clientSecret: string;
    refreshToken: string;
    accessToken?: string;
    tokenExpiry?: Date;
    proxyConfig?: ProxyConfig;
}
export declare class GoogleRefreshTokenClient implements GoogleRefreshableOAuth2Client {
    private oauth2Client;
    private proxyConfig?;
    constructor(config: RefreshTokenConfig);
    createHttpHeader(): Promise<Record<string, string>>;
    refresh(): Promise<void>;
}
export interface ServiceAccountConfig {
    keyFile?: string;
    key?: any;
    scope: string;
    subject?: string;
    proxyConfig?: ProxyConfig;
}
export declare class GoogleServiceAccountClient implements GoogleRefreshableOAuth2Client {
    private jwtClient;
    private proxyConfig?;
    constructor(config: ServiceAccountConfig);
    createHttpHeader(): Promise<Record<string, string>>;
    refresh(): Promise<void>;
}
export declare class GoogleCredentialsClient implements GoogleRefreshableOAuth2Client {
    private credentials;
    constructor(credentials: any);
    createHttpHeader(): Promise<Record<string, string>>;
    refresh(): Promise<void>;
}
//# sourceMappingURL=oauth2.d.ts.map