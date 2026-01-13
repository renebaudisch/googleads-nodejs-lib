import { CommonClient, ProxyConfig } from './common';
import { GoogleOAuth2Client } from './oauth2';
export declare const DEFAULT_APPLICATION_NAME = "INSERT_APPLICATION_NAME_HERE";
export declare const DEFAULT_ENDPOINT = "https://ads.google.com";
export declare const SUGGESTED_PAGE_LIMIT = 500;
export interface AdManagerClientOptions {
    oauth2Client: GoogleOAuth2Client;
    applicationName: string;
    networkCode?: string;
    cache?: any;
    proxyConfig?: ProxyConfig;
    timeout?: number;
    customHttpHeaders?: Record<string, string>;
    enableCompression?: boolean;
}
export declare class AdManagerClient extends CommonClient {
    private static readonly YAML_KEY;
    private static readonly REQUIRED_INIT_VALUES;
    private static readonly OPTIONAL_INIT_VALUES;
    private static readonly SOAP_SERVICE_FORMAT;
    readonly oauth2Client: GoogleOAuth2Client;
    readonly applicationName: string;
    readonly networkCode?: string;
    readonly cache?: any;
    readonly customHttpHeaders?: Record<string, string>;
    readonly proxyConfig: ProxyConfig;
    readonly timeout: number;
    private readonly headerHandler;
    constructor(options: AdManagerClientOptions);
    static loadFromString(yamlDoc: string): AdManagerClient;
    static loadFromStorage(filePath?: string): AdManagerClient;
    getService(serviceName: string, version?: string, server?: string): Promise<any>;
    getDataDownloader(version?: string, server?: string): DataDownloader;
}
export declare class StatementBuilder {
    private selectColumns?;
    private fromTable?;
    private whereClause?;
    private orderByColumn?;
    private limitValue;
    private offsetValue;
    private values;
    private version;
    constructor(version?: string);
    select(columns: string): this;
    from(table: string): this;
    where(clause: string): this;
    orderBy(column: string, ascending?: boolean): this;
    limit(limit?: number): this;
    offset(value: number): this;
    withBindVariable(key: string, value: any): this;
    toStatement(): any;
}
export declare class PQLHelper {
    static getQueryValuesFromDict(dict: Record<string, any>, version?: string): any[];
    static getValueRepresentation(value: any, version?: string): any;
}
export declare class DataDownloader {
    private adManagerClient;
    private version;
    private server;
    private reportService?;
    private pqlService?;
    constructor(adManagerClient: AdManagerClient, version: string, server: string);
    private getReportService;
    private getPqlService;
    waitForReport(reportJob: any, pollTimeSeconds?: number): Promise<string>;
    downloadReportToFile(reportJobId: string, exportFormat: string, outfile: NodeJS.WritableStream, options?: {
        includeReportProperties?: boolean;
        includeTotalsRow?: boolean;
        useGzipCompression?: boolean;
    }): Promise<void>;
}
//# sourceMappingURL=ad-manager.d.ts.map