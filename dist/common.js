"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.CommonClient = exports.ProxyConfig = exports.UtilityRegistry = exports.CUSTOM_HEADERS_KEY = exports.ENABLE_COMPRESSION_KEY = exports.VERSION = void 0;
exports.generateLibSig = generateLibSig;
exports.loadFromString = loadFromString;
exports.loadFromStorage = loadFromStorage;
exports.includeUtilitiesInUserAgent = includeUtilitiesInUserAgent;
exports.addToUtilityRegistry = addToUtilityRegistry;
const fs = __importStar(require("fs"));
const os = __importStar(require("os"));
const path = __importStar(require("path"));
const yaml = __importStar(require("js-yaml"));
const errors_1 = require("./errors");
const oauth2_1 = require("./oauth2");
exports.VERSION = '48.0.0';
const COMMON_LIB_SIG = `googleads/${exports.VERSION}`;
const LOGGING_KEY = 'logging';
const HTTP_PROXY_YAML_KEY = 'http';
const HTTPS_PROXY_YAML_KEY = 'https';
const PROXY_CONFIG_KEY = 'proxy_config';
const NODE_VERSION = `Node.js/${process.version}`;
const OAUTH2_INSTALLED_APP_KEYS = ['client_id', 'client_secret', 'refresh_token'];
const OAUTH2_SERVICE_ACCT_KEYS = ['path_to_private_key_file'];
const OAUTH2_SERVICE_ACCT_INLINE_KEYS = ['service_account_key'];
const OAUTH2_SERVICE_ACCT_KEYS_OPTIONAL = ['delegated_account'];
exports.ENABLE_COMPRESSION_KEY = 'enable_compression';
exports.CUSTOM_HEADERS_KEY = 'custom_http_headers';
const UTILITY_REGISTER_YAML_KEY = 'include_utilities_in_user_agent';
class UtilityRegistry {
    constructor() {
        this.enabled = true;
        this.registry = new Set();
    }
    contains(utility) {
        return this.registry.has(utility);
    }
    [Symbol.iterator]() {
        return this.registry.values();
    }
    add(obj) {
        if (this.enabled) {
            this.registry.add(obj);
        }
    }
    clear() {
        this.registry.clear();
    }
    setEnabled(value) {
        this.enabled = value;
    }
    get size() {
        return this.registry.size;
    }
}
exports.UtilityRegistry = UtilityRegistry;
const utilityRegistry = new UtilityRegistry();
function generateLibSig(shortName) {
    const utilitiesUsed = Array.from(utilityRegistry).sort().join(', ');
    utilityRegistry.clear();
    if (utilitiesUsed) {
        return ` (${shortName}, ${COMMON_LIB_SIG}, ${NODE_VERSION}, ${utilitiesUsed})`;
    }
    else {
        return ` (${shortName}, ${COMMON_LIB_SIG}, ${NODE_VERSION})`;
    }
}
class ProxyConfig {
    constructor(options = {}) {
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
exports.ProxyConfig = ProxyConfig;
class CommonClient {
    constructor() {
        const majorVersion = parseInt(process.version.slice(1).split('.')[0]);
        if (majorVersion < 14) {
            console.warn(`This library is being run by an unsupported Node.js version (${process.version}). ` +
                'In order to benefit from important security improvements and ensure ' +
                'compatibility with this library, upgrade to Node.js 14 or higher.');
        }
    }
}
exports.CommonClient = CommonClient;
function loadFromString(configDoc, productYamlKey, requiredClientValues, optionalProductValues) {
    let data;
    try {
        data = JSON.parse(configDoc);
    }
    catch (jsonError) {
        try {
            data = yaml.load(configDoc) || {};
        }
        catch (yamlError) {
            throw new errors_1.GoogleAdsValueError('Configuration string could not be parsed as JSON or YAML. ' +
                'Please ensure the format is valid.');
        }
    }
    if (data.dfp) {
        throw new errors_1.GoogleAdsValueError('Please replace the "dfp" key in the configuration with ' +
            '"ad_manager" to fix this issue.');
    }
    const productData = data[productYamlKey];
    if (!productData) {
        throw new errors_1.GoogleAdsValueError(`The "${productYamlKey}" configuration is missing`);
    }
    if (typeof productData !== 'object') {
        throw new errors_1.GoogleAdsValueError(`The "${productYamlKey}" configuration is empty or invalid`);
    }
    includeUtilitiesInUserAgent(data[UTILITY_REGISTER_YAML_KEY] !== false);
    const originalKeys = Object.keys(productData);
    const clientKwargs = {};
    const toCamelCase = (str) => {
        return str.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
    };
    try {
        for (const key of requiredClientValues) {
            const camelKey = toCamelCase(key);
            clientKwargs[camelKey] = productData[key];
            delete productData[key];
        }
    }
    catch (error) {
        throw new errors_1.GoogleAdsValueError(`Some of the required values are missing. Required values are: ${requiredClientValues.join(', ')}, ` +
            `actual values are ${originalKeys.join(', ')}`);
    }
    const proxyConfigData = data[PROXY_CONFIG_KEY] || {};
    const proxyConfig = extractProxyConfig(productYamlKey, proxyConfigData);
    clientKwargs.proxyConfig = proxyConfig;
    clientKwargs.oauth2Client = extractOAuth2Client(productYamlKey, productData, proxyConfig);
    clientKwargs[exports.ENABLE_COMPRESSION_KEY] = data[exports.ENABLE_COMPRESSION_KEY] || false;
    clientKwargs[exports.CUSTOM_HEADERS_KEY] = data[exports.CUSTOM_HEADERS_KEY] || null;
    for (const value of optionalProductValues) {
        if (productData[value] !== undefined) {
            const camelValue = toCamelCase(value);
            clientKwargs[camelValue] = productData[value];
            delete productData[value];
        }
    }
    if (Object.keys(productData).length > 0) {
        console.warn(`Could not recognize the following keys: ${Object.keys(productData).join(', ')}. They were ignored.`);
    }
    return clientKwargs;
}
function loadFromStorage(filePath, productYamlKey, requiredClientValues, optionalProductValues) {
    let resolvedPath = filePath;
    if (!path.isAbsolute(filePath)) {
        resolvedPath = filePath.replace(/^~/, os.homedir());
    }
    let configDoc;
    try {
        configDoc = fs.readFileSync(resolvedPath, 'utf8');
    }
    catch (error) {
        throw new errors_1.GoogleAdsValueError(`Configuration file at ${resolvedPath} could not be opened.`);
    }
    try {
        return loadFromString(configDoc, productYamlKey, requiredClientValues, optionalProductValues);
    }
    catch (error) {
        if (error instanceof errors_1.GoogleAdsValueError) {
            throw new errors_1.GoogleAdsValueError(`Configuration file at ${resolvedPath} has issues: ${error.message}`);
        }
        throw error;
    }
}
function extractOAuth2Client(productYamlKey, productData, proxyConfig) {
    const oauth2Kwargs = {
        proxyConfig: proxyConfig,
    };
    if (OAUTH2_INSTALLED_APP_KEYS.every((key) => productData[key])) {
        const client = new oauth2_1.GoogleRefreshTokenClient({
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
    else if (OAUTH2_SERVICE_ACCT_INLINE_KEYS.every((key) => productData[key])) {
        const client = new oauth2_1.GoogleServiceAccountClient({
            key: productData.service_account_key,
            scope: (0, oauth2_1.getAPIScope)(productYamlKey),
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
    else if (OAUTH2_SERVICE_ACCT_KEYS.every((key) => productData[key])) {
        const client = new oauth2_1.GoogleServiceAccountClient({
            keyFile: productData.path_to_private_key_file,
            scope: (0, oauth2_1.getAPIScope)(productYamlKey),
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
    }
    else {
        throw new errors_1.GoogleAdsValueError('Your configuration is incorrectly configured for OAuth2. You need to ' +
            'specify credentials for either:\n' +
            `  - Installed application flow: ${OAUTH2_INSTALLED_APP_KEYS.join(', ')}\n` +
            `  - Service account with key file: ${OAUTH2_SERVICE_ACCT_KEYS.join(', ')}\n` +
            `  - Service account with inline key: ${OAUTH2_SERVICE_ACCT_INLINE_KEYS.join(', ')}`);
    }
}
function extractProxyConfig(productYamlKey, proxyConfigData) {
    return new ProxyConfig({
        httpProxy: proxyConfigData[HTTP_PROXY_YAML_KEY],
        httpsProxy: proxyConfigData[HTTPS_PROXY_YAML_KEY],
        caFile: proxyConfigData.cafile,
        disableCertificateValidation: proxyConfigData.disable_certificate_validation || false,
    });
}
function includeUtilitiesInUserAgent(value) {
    utilityRegistry.setEnabled(value);
}
function addToUtilityRegistry(utilityName) {
    utilityRegistry.add(utilityName);
}
//# sourceMappingURL=common.js.map