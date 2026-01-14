"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GoogleCredentialsClient = exports.GoogleServiceAccountClient = exports.GoogleRefreshTokenClient = exports.GoogleAccessTokenClient = void 0;
exports.getAPIScope = getAPIScope;
const google_auth_library_1 = require("google-auth-library");
const errors_1 = require("./errors");
const SCOPES = {
    ad_manager: 'https://www.googleapis.com/auth/dfp',
};
function getAPIScope(apiName) {
    const scope = SCOPES[apiName];
    if (!scope) {
        throw new errors_1.GoogleAdsValueError(`Invalid API name "${apiName}" provided. Acceptable values are: ${Object.keys(SCOPES).join(', ')}`);
    }
    return scope;
}
class GoogleAccessTokenClient {
    constructor(config) {
        this.accessToken = config.accessToken;
        this.tokenExpiry = config.tokenExpiry;
    }
    async createHttpHeader() {
        if (this.tokenExpiry && this.tokenExpiry < new Date()) {
            throw new errors_1.GoogleAdsValueError('Access token has expired.');
        }
        return {
            Authorization: `Bearer ${this.accessToken}`,
        };
    }
}
exports.GoogleAccessTokenClient = GoogleAccessTokenClient;
class GoogleRefreshTokenClient {
    constructor(config) {
        this.oauth2Client = new google_auth_library_1.OAuth2Client({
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
    async createHttpHeader() {
        const credentials = this.oauth2Client.credentials;
        if (!credentials.expiry_date || credentials.expiry_date < Date.now()) {
            await this.refresh();
        }
        const accessToken = this.oauth2Client.credentials.access_token;
        if (!accessToken) {
            throw new errors_1.GoogleAdsValueError('Failed to obtain access token.');
        }
        return {
            Authorization: `Bearer ${accessToken}`,
        };
    }
    async refresh() {
        await this.oauth2Client.refreshAccessToken();
    }
}
exports.GoogleRefreshTokenClient = GoogleRefreshTokenClient;
class GoogleServiceAccountClient {
    constructor(config) {
        if (config.key) {
            this.jwtClient = new google_auth_library_1.JWT({
                email: config.key.client_email,
                key: config.key.private_key,
                scopes: [config.scope],
                subject: config.subject,
            });
        }
        else if (config.keyFile) {
            this.jwtClient = new google_auth_library_1.JWT({
                keyFile: config.keyFile,
                scopes: [config.scope],
                subject: config.subject,
            });
        }
        else {
            throw new errors_1.GoogleAdsValueError('Either "keyFile" or "key" must be provided for service account authentication.');
        }
        this.proxyConfig = config.proxyConfig;
    }
    async createHttpHeader() {
        const credentials = this.jwtClient.credentials;
        if (!credentials.expiry_date || credentials.expiry_date < Date.now()) {
            await this.refresh();
        }
        const accessToken = this.jwtClient.credentials.access_token;
        if (!accessToken) {
            throw new errors_1.GoogleAdsValueError('Failed to obtain access token.');
        }
        return {
            Authorization: `Bearer ${accessToken}`,
        };
    }
    async refresh() {
        await this.jwtClient.authorize();
    }
}
exports.GoogleServiceAccountClient = GoogleServiceAccountClient;
class GoogleCredentialsClient {
    constructor(credentials) {
        this.credentials = credentials;
    }
    async createHttpHeader() {
        if (!this.credentials.expiry_date ||
            this.credentials.expiry_date < Date.now()) {
            await this.refresh();
        }
        const headers = await this.credentials.getRequestHeaders();
        return headers;
    }
    async refresh() {
        await this.credentials.refreshAccessToken();
    }
}
exports.GoogleCredentialsClient = GoogleCredentialsClient;
//# sourceMappingURL=oauth2.js.map