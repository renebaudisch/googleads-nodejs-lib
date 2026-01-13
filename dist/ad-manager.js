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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DataDownloader = exports.PQLHelper = exports.StatementBuilder = exports.AdManagerClient = exports.SUGGESTED_PAGE_LIMIT = exports.DEFAULT_ENDPOINT = exports.DEFAULT_APPLICATION_NAME = void 0;
const soap = __importStar(require("soap"));
const path = __importStar(require("path"));
const os = __importStar(require("os"));
const axios_1 = __importDefault(require("axios"));
const luxon_1 = require("luxon");
const common_1 = require("./common");
const errors_1 = require("./errors");
exports.DEFAULT_APPLICATION_NAME = 'INSERT_APPLICATION_NAME_HERE';
exports.DEFAULT_ENDPOINT = 'https://ads.google.com';
exports.SUGGESTED_PAGE_LIMIT = 500;
const CHUNK_SIZE = 16 * 1024;
const SERVICE_MAP = {
    v202502: [
        'AdjustmentService', 'AdRuleService', 'AdsTxtService', 'AudienceSegmentService',
        'CdnConfigurationService', 'CmsMetadataService', 'CompanyService', 'ContactService',
        'ContentBundleService', 'ContentService', 'CreativeService', 'CreativeSetService',
        'CreativeTemplateService', 'CreativeWrapperService', 'CustomFieldService',
        'CustomTargetingService', 'DaiAuthenticationKeyService', 'DaiEncodingProfileService',
        'ForecastService', 'InventoryService', 'LabelService', 'LineItemCreativeAssociationService',
        'LineItemService', 'LineItemTemplateService', 'LiveStreamEventService',
        'MobileApplicationService', 'NativeStyleService', 'NetworkService', 'OrderService',
        'PlacementService', 'ProposalLineItemService', 'ProposalService',
        'PublisherQueryLanguageService', 'ReportService', 'SegmentPopulationService',
        'SiteService', 'StreamActivityMonitorService', 'SuggestedAdUnitService',
        'TeamService', 'TargetingPresetService', 'UserService', 'UserTeamAssociationService',
        'YieldGroupService',
    ],
    v202505: [
        'AdjustmentService', 'AdRuleService', 'AdsTxtService', 'AudienceSegmentService',
        'CdnConfigurationService', 'CmsMetadataService', 'CompanyService', 'ContactService',
        'ContentBundleService', 'ContentService', 'CreativeService', 'CreativeSetService',
        'CreativeTemplateService', 'CreativeWrapperService', 'CustomFieldService',
        'CustomTargetingService', 'DaiAuthenticationKeyService', 'DaiEncodingProfileService',
        'ForecastService', 'InventoryService', 'LabelService', 'LineItemCreativeAssociationService',
        'LineItemService', 'LineItemTemplateService', 'LiveStreamEventService',
        'MobileApplicationService', 'NativeStyleService', 'NetworkService', 'OrderService',
        'PlacementService', 'ProposalLineItemService', 'ProposalService',
        'PublisherQueryLanguageService', 'ReportService', 'SegmentPopulationService',
        'SiteService', 'StreamActivityMonitorService', 'SuggestedAdUnitService',
        'TeamService', 'TargetingPresetService', 'UserService', 'UserTeamAssociationService',
        'YieldGroupService',
    ],
    v202508: [
        'AdjustmentService', 'AdRuleService', 'AdsTxtService', 'AudienceSegmentService',
        'CdnConfigurationService', 'CmsMetadataService', 'CompanyService', 'ContactService',
        'ContentBundleService', 'ContentService', 'CreativeService', 'CreativeSetService',
        'CreativeTemplateService', 'CreativeWrapperService', 'CustomFieldService',
        'CustomTargetingService', 'DaiAuthenticationKeyService', 'DaiEncodingProfileService',
        'ForecastService', 'InventoryService', 'LabelService', 'LineItemCreativeAssociationService',
        'LineItemService', 'LineItemTemplateService', 'LiveStreamEventService',
        'MobileApplicationService', 'NativeStyleService', 'NetworkService', 'OrderService',
        'PlacementService', 'ProposalLineItemService', 'ProposalService',
        'PublisherQueryLanguageService', 'ReportService', 'SegmentPopulationService',
        'SiteService', 'StreamActivityMonitorService', 'SuggestedAdUnitService',
        'TeamService', 'TargetingPresetService', 'UserService', 'UserTeamAssociationService',
        'YieldGroupService',
    ],
    v202511: [
        'AdjustmentService', 'AdRuleService', 'AdsTxtService', 'AudienceSegmentService',
        'CdnConfigurationService', 'CmsMetadataService', 'CompanyService', 'ContactService',
        'ContentBundleService', 'ContentService', 'CreativeService', 'CreativeSetService',
        'CreativeTemplateService', 'CreativeWrapperService', 'CustomFieldService',
        'CustomTargetingService', 'DaiAuthenticationKeyService', 'DaiEncodingProfileService',
        'ForecastService', 'InventoryService', 'LabelService', 'LineItemCreativeAssociationService',
        'LineItemService', 'LineItemTemplateService', 'LiveStreamEventService',
        'MobileApplicationService', 'NativeStyleService', 'NetworkService', 'OrderService',
        'PlacementService', 'ProposalLineItemService', 'ProposalService',
        'PublisherQueryLanguageService', 'ReportService', 'SegmentPopulationService',
        'SiteService', 'StreamActivityMonitorService', 'SuggestedAdUnitService',
        'TeamService', 'TargetingPresetService', 'UserService', 'UserTeamAssociationService',
        'YieldGroupService',
    ],
};
class AdManagerClient extends common_1.CommonClient {
    constructor(options) {
        super();
        if (!options.applicationName ||
            options.applicationName.includes(exports.DEFAULT_APPLICATION_NAME)) {
            throw new errors_1.GoogleAdsValueError(`Application name must be set and not contain the default [${exports.DEFAULT_APPLICATION_NAME}]`);
        }
        this.oauth2Client = options.oauth2Client;
        this.applicationName = options.enableCompression
            ? `${options.applicationName} (gzip)`
            : options.applicationName;
        this.networkCode = options.networkCode;
        this.cache = options.cache;
        this.customHttpHeaders = options.customHttpHeaders;
        this.proxyConfig = options.proxyConfig || new common_1.ProxyConfig();
        this.timeout = options.timeout || 3600000;
        this.headerHandler = new AdManagerHeaderHandler(this, options.enableCompression || false, options.customHttpHeaders);
    }
    static loadFromString(yamlDoc) {
        const config = (0, common_1.loadFromString)(yamlDoc, AdManagerClient.YAML_KEY, AdManagerClient.REQUIRED_INIT_VALUES, AdManagerClient.OPTIONAL_INIT_VALUES);
        return new AdManagerClient(config);
    }
    static loadFromStorage(filePath) {
        const yamlPath = filePath || path.join(os.homedir(), 'googleads.yaml');
        const config = (0, common_1.loadFromStorage)(yamlPath, AdManagerClient.YAML_KEY, AdManagerClient.REQUIRED_INIT_VALUES, AdManagerClient.OPTIONAL_INIT_VALUES);
        return new AdManagerClient(config);
    }
    async getService(serviceName, version, server) {
        const versions = Object.keys(SERVICE_MAP).sort();
        const apiVersion = version || versions[versions.length - 1];
        const endpoint = server || exports.DEFAULT_ENDPOINT;
        const cleanEndpoint = endpoint.endsWith('/') ? endpoint.slice(0, -1) : endpoint;
        const wsdlUrl = `${cleanEndpoint}/apis/ads/publisher/${apiVersion}/${serviceName}?wsdl`;
        if (!SERVICE_MAP[apiVersion]) {
            throw new errors_1.GoogleAdsValueError(`Unrecognized version of the Ad Manager API. Version given: ${apiVersion} ` +
                `Supported versions: ${Object.keys(SERVICE_MAP).join(', ')}`);
        }
        if (!SERVICE_MAP[apiVersion].includes(serviceName)) {
            throw new errors_1.GoogleAdsValueError(`Unrecognized service for the Ad Manager API. Service given: ${serviceName} ` +
                `Supported services: ${SERVICE_MAP[apiVersion].join(', ')}`);
        }
        try {
            const client = await soap.createClientAsync(wsdlUrl, {
                request: axios_1.default,
            });
            const soapHeaders = this.headerHandler.getSOAPHeaders();
            client.addSoapHeader(soapHeaders);
            const httpHeaders = await this.headerHandler.getHTTPHeaders();
            client.addHttpHeaders(httpHeaders);
            return client;
        }
        catch (error) {
            throw new errors_1.GoogleAdsValueError(`Failed to create SOAP client for ${serviceName}: ${error}`);
        }
    }
    getDataDownloader(version, server) {
        const versions = Object.keys(SERVICE_MAP).sort();
        const apiVersion = version || versions[versions.length - 1];
        const endpoint = server || exports.DEFAULT_ENDPOINT;
        return new DataDownloader(this, apiVersion, endpoint);
    }
}
exports.AdManagerClient = AdManagerClient;
AdManagerClient.YAML_KEY = 'ad_manager';
AdManagerClient.REQUIRED_INIT_VALUES = ['application_name'];
AdManagerClient.OPTIONAL_INIT_VALUES = [
    'network_code',
    common_1.ENABLE_COMPRESSION_KEY,
];
AdManagerClient.SOAP_SERVICE_FORMAT = '%s/apis/ads/publisher/%s/%s?wsdl';
class AdManagerHeaderHandler {
    constructor(adManagerClient, enableCompression, customHttpHeaders) {
        this.adManagerClient = adManagerClient;
        this.enableCompression = enableCompression;
        this.customHttpHeaders = customHttpHeaders;
    }
    getSOAPHeaders() {
        return {
            RequestHeader: {
                networkCode: this.adManagerClient.networkCode,
                applicationName: this.adManagerClient.applicationName +
                    (0, common_1.generateLibSig)(AdManagerHeaderHandler.PRODUCT_SIG),
            },
        };
    }
    async getHTTPHeaders() {
        const headers = await this.adManagerClient.oauth2Client.createHttpHeader();
        if (this.enableCompression) {
            headers['accept-encoding'] = 'gzip';
        }
        if (this.customHttpHeaders) {
            Object.assign(headers, this.customHttpHeaders);
        }
        return headers;
    }
}
AdManagerHeaderHandler.PRODUCT_SIG = 'DfpApi-Node';
class StatementBuilder {
    constructor(version) {
        this.limitValue = exports.SUGGESTED_PAGE_LIMIT;
        this.offsetValue = 0;
        this.values = {};
        const versions = Object.keys(SERVICE_MAP).sort();
        this.version = version || versions[versions.length - 1];
    }
    select(columns) {
        this.selectColumns = columns;
        return this;
    }
    from(table) {
        this.fromTable = table;
        return this;
    }
    where(clause) {
        this.whereClause = clause;
        return this;
    }
    orderBy(column, ascending = true) {
        this.orderByColumn = { column, ascending };
        return this;
    }
    limit(limit = exports.SUGGESTED_PAGE_LIMIT) {
        this.limitValue = limit;
        return this;
    }
    offset(value) {
        this.offsetValue = value;
        return this;
    }
    withBindVariable(key, value) {
        this.values[key] = value;
        return this;
    }
    toStatement() {
        if (this.selectColumns && !this.fromTable) {
            throw new errors_1.GoogleAdsValueError('FROM clause required with SELECT.');
        }
        if (this.fromTable && !this.selectColumns) {
            throw new errors_1.GoogleAdsValueError('SELECT clause required with FROM.');
        }
        const query = [];
        if (this.selectColumns) {
            query.push(`SELECT ${this.selectColumns} FROM ${this.fromTable}`);
        }
        if (this.whereClause) {
            query.push(`WHERE ${this.whereClause}`);
        }
        if (this.orderByColumn) {
            const direction = this.orderByColumn.ascending ? 'ASC' : 'DESC';
            query.push(`ORDER BY ${this.orderByColumn.column} ${direction}`);
        }
        if (this.limitValue) {
            query.push(`LIMIT ${this.limitValue}`);
        }
        if (this.offsetValue !== null && this.offsetValue !== undefined) {
            query.push(`OFFSET ${this.offsetValue}`);
        }
        return {
            query: query.join(' '),
            values: Object.keys(this.values).length > 0
                ? PQLHelper.getQueryValuesFromDict(this.values, this.version)
                : null,
        };
    }
}
exports.StatementBuilder = StatementBuilder;
class PQLHelper {
    static getQueryValuesFromDict(dict, version) {
        return Object.entries(dict).map(([key, value]) => ({
            key,
            value: PQLHelper.getValueRepresentation(value, version),
        }));
    }
    static getValueRepresentation(value, version) {
        if (typeof value === 'string') {
            return { value, xsi_type: 'TextValue' };
        }
        else if (typeof value === 'boolean') {
            return { value, xsi_type: 'BooleanValue' };
        }
        else if (typeof value === 'number') {
            return { value, xsi_type: 'NumberValue' };
        }
        else if (value instanceof Date || luxon_1.DateTime.isDateTime(value)) {
            const dt = luxon_1.DateTime.isDateTime(value) ? value : luxon_1.DateTime.fromJSDate(value);
            return {
                xsi_type: 'DateTimeValue',
                value: {
                    date: {
                        year: dt.year,
                        month: dt.month,
                        day: dt.day,
                    },
                    hour: dt.hour,
                    minute: dt.minute,
                    second: dt.second,
                    timeZoneId: dt.zoneName,
                },
            };
        }
        else if (Array.isArray(value)) {
            if (value.length > 0) {
                const firstType = typeof value[0];
                if (!value.every((v) => typeof v === firstType)) {
                    throw new errors_1.GoogleAdsValueError('Cannot pass more than one type in a set.');
                }
            }
            return {
                xsi_type: 'SetValue',
                values: value.map((v) => PQLHelper.getValueRepresentation(v, version)),
            };
        }
        else {
            throw new errors_1.GoogleAdsValueError(`Can't represent unknown type: ${typeof value}.`);
        }
    }
}
exports.PQLHelper = PQLHelper;
class DataDownloader {
    constructor(adManagerClient, version, server) {
        this.adManagerClient = adManagerClient;
        this.version = version;
        this.server = server;
        this.server = this.server.endsWith('/') ? this.server.slice(0, -1) : this.server;
    }
    async getReportService() {
        if (!this.reportService) {
            this.reportService = await this.adManagerClient.getService('ReportService', this.version, this.server);
        }
        return this.reportService;
    }
    async getPqlService() {
        if (!this.pqlService) {
            this.pqlService = await this.adManagerClient.getService('PublisherQueryLanguageService', this.version, this.server);
        }
        return this.pqlService;
    }
    async waitForReport(reportJob, pollTimeSeconds = 30) {
        const service = await this.getReportService();
        const result = await service.runReportJobAsync(reportJob);
        const reportJobId = result[0].id;
        let status = await service.getReportJobStatusAsync(reportJobId);
        while (status[0] !== 'COMPLETED' && status[0] !== 'FAILED') {
            console.debug(`Report job status: ${status[0]}`);
            await new Promise((resolve) => setTimeout(resolve, pollTimeSeconds * 1000));
            status = await service.getReportJobStatusAsync(reportJobId);
        }
        if (status[0] === 'FAILED') {
            throw new errors_1.AdManagerReportError(reportJobId);
        }
        console.debug('Report has completed successfully');
        return reportJobId;
    }
    async downloadReportToFile(reportJobId, exportFormat, outfile, options = {}) {
        const service = await this.getReportService();
        const includeTotalsRow = options.includeTotalsRow !== undefined
            ? options.includeTotalsRow
            : exportFormat !== 'CSV_DUMP';
        const opts = {
            exportFormat,
            includeReportProperties: options.includeReportProperties || false,
            includeTotalsRow,
            useGzipCompression: options.useGzipCompression !== false,
        };
        const result = await service.getReportDownloadUrlWithOptionsAsync(reportJobId, opts);
        const reportUrl = result[0];
        console.info(`Report job ID: ${reportJobId}, ${JSON.stringify(opts)}`);
        console.info(`Report URL: ${reportUrl}`);
        const response = await axios_1.default.get(reportUrl, {
            responseType: 'stream',
            proxy: this.adManagerClient.proxyConfig.proxies,
        });
        response.data.pipe(outfile);
        return new Promise((resolve, reject) => {
            outfile.on('finish', resolve);
            outfile.on('error', reject);
        });
    }
}
exports.DataDownloader = DataDownloader;
//# sourceMappingURL=ad-manager.js.map