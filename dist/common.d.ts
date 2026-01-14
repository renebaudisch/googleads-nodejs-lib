export declare const VERSION = "48.0.0";
export declare const ENABLE_COMPRESSION_KEY = "enable_compression";
export declare const CUSTOM_HEADERS_KEY = "custom_http_headers";
export declare class UtilityRegistry {
    private enabled;
    private registry;
    contains(utility: string): boolean;
    [Symbol.iterator](): Iterator<string>;
    add(obj: string): void;
    clear(): void;
    setEnabled(value: boolean): void;
    get size(): number;
}
export declare function generateLibSig(shortName: string): string;
export interface ProxyConfigOptions {
    httpProxy?: string;
    httpsProxy?: string;
    caFile?: string;
    disableCertificateValidation?: boolean;
}
export declare class ProxyConfig {
    readonly httpProxy?: string;
    readonly httpsProxy?: string;
    readonly caFile?: string;
    readonly disableCertificateValidation: boolean;
    readonly proxies: Record<string, string>;
    constructor(options?: ProxyConfigOptions);
}
export declare class CommonClient {
    constructor();
}
export declare function loadFromString(configDoc: string, productYamlKey: string, requiredClientValues: string[], optionalProductValues: string[]): any;
export declare function loadFromStorage(filePath: string, productYamlKey: string, requiredClientValues: string[], optionalProductValues: string[]): any;
export declare function includeUtilitiesInUserAgent(value: boolean): void;
export declare function addToUtilityRegistry(utilityName: string): void;
export interface HeaderHandler {
    getSOAPHeaders(): any;
    getHTTPHeaders(): Promise<Record<string, string>>;
}
//# sourceMappingURL=common.d.ts.map