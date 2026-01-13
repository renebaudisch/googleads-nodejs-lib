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
 * Client library for the Ad Manager API.
 */

import * as soap from 'soap';
import * as path from 'path';
import * as os from 'os';
import axios from 'axios';
import { DateTime } from 'luxon';
import {
  CommonClient,
  ProxyConfig,
  loadFromStorage,
  loadFromString,
  generateLibSig,
  HeaderHandler,
  ENABLE_COMPRESSION_KEY,
  CUSTOM_HEADERS_KEY,
} from './common';
import { GoogleOAuth2Client } from './oauth2';
import { GoogleAdsValueError, AdManagerReportError, GoogleAdsServerFault } from './errors';

export const DEFAULT_APPLICATION_NAME = 'INSERT_APPLICATION_NAME_HERE';
export const DEFAULT_ENDPOINT = 'https://ads.google.com';
export const SUGGESTED_PAGE_LIMIT = 500;

const CHUNK_SIZE = 16 * 1024;

const SERVICE_MAP: Record<string, string[]> = {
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

/**
 * Configuration options for AdManagerClient.
 */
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

/**
 * A central location to set headers and create web service clients.
 */
export class AdManagerClient extends CommonClient {
  private static readonly YAML_KEY = 'ad_manager';
  private static readonly REQUIRED_INIT_VALUES = ['application_name'];
  private static readonly OPTIONAL_INIT_VALUES = [
    'network_code',
    ENABLE_COMPRESSION_KEY,
  ];
  private static readonly SOAP_SERVICE_FORMAT = '%s/apis/ads/publisher/%s/%s?wsdl';

  public readonly oauth2Client: GoogleOAuth2Client;
  public readonly applicationName: string;
  public readonly networkCode?: string;
  public readonly cache?: any;
  public readonly customHttpHeaders?: Record<string, string>;
  public readonly proxyConfig: ProxyConfig;
  public readonly timeout: number;
  private readonly headerHandler: AdManagerHeaderHandler;

  constructor(options: AdManagerClientOptions) {
    super();

    if (
      !options.applicationName ||
      options.applicationName.includes(DEFAULT_APPLICATION_NAME)
    ) {
      throw new GoogleAdsValueError(
        `Application name must be set and not contain the default [${DEFAULT_APPLICATION_NAME}]`
      );
    }

    this.oauth2Client = options.oauth2Client;
    this.applicationName = options.enableCompression
      ? `${options.applicationName} (gzip)`
      : options.applicationName;
    this.networkCode = options.networkCode;
    this.cache = options.cache;
    this.customHttpHeaders = options.customHttpHeaders;
    this.proxyConfig = options.proxyConfig || new ProxyConfig();
    this.timeout = options.timeout || 3600000; // 3600 seconds in ms
    this.headerHandler = new AdManagerHeaderHandler(
      this,
      options.enableCompression || false,
      options.customHttpHeaders
    );
  }

  /**
   * Creates an AdManagerClient with information stored in a yaml string.
   */
  static loadFromString(yamlDoc: string): AdManagerClient {
    const config = loadFromString(
      yamlDoc,
      AdManagerClient.YAML_KEY,
      AdManagerClient.REQUIRED_INIT_VALUES,
      AdManagerClient.OPTIONAL_INIT_VALUES
    );
    return new AdManagerClient(config);
  }

  /**
   * Creates an AdManagerClient with information stored in a yaml file.
   */
  static loadFromStorage(filePath?: string): AdManagerClient {
    const yamlPath = filePath || path.join(os.homedir(), 'googleads.yaml');
    const config = loadFromStorage(
      yamlPath,
      AdManagerClient.YAML_KEY,
      AdManagerClient.REQUIRED_INIT_VALUES,
      AdManagerClient.OPTIONAL_INIT_VALUES
    );
    return new AdManagerClient(config);
  }

  /**
   * Creates a service client for the given service.
   */
  async getService(
    serviceName: string,
    version?: string,
    server?: string
  ): Promise<any> {
    const versions = Object.keys(SERVICE_MAP).sort();
    const apiVersion = version || versions[versions.length - 1];
    const endpoint = server || DEFAULT_ENDPOINT;
    const cleanEndpoint = endpoint.endsWith('/') ? endpoint.slice(0, -1) : endpoint;

    const wsdlUrl = `${cleanEndpoint}/apis/ads/publisher/${apiVersion}/${serviceName}?wsdl`;

    if (!SERVICE_MAP[apiVersion]) {
      throw new GoogleAdsValueError(
        `Unrecognized version of the Ad Manager API. Version given: ${apiVersion} ` +
        `Supported versions: ${Object.keys(SERVICE_MAP).join(', ')}`
      );
    }

    if (!SERVICE_MAP[apiVersion].includes(serviceName)) {
      throw new GoogleAdsValueError(
        `Unrecognized service for the Ad Manager API. Service given: ${serviceName} ` +
        `Supported services: ${SERVICE_MAP[apiVersion].join(', ')}`
      );
    }

    try {
      const client = await soap.createClientAsync(wsdlUrl, {
        request: axios,
      });

      // Add SOAP headers
      const soapHeaders = this.headerHandler.getSOAPHeaders();
      client.addSoapHeader(soapHeaders);

      // Add HTTP headers
      const httpHeaders = await this.headerHandler.getHTTPHeaders();
      client.addHttpHeaders(httpHeaders);

      return client;
    } catch (error) {
      throw new GoogleAdsValueError(
        `Failed to create SOAP client for ${serviceName}: ${error}`
      );
    }
  }

  /**
   * Creates a downloader for Ad Manager reports and PQL result sets.
   */
  getDataDownloader(version?: string, server?: string): DataDownloader {
    const versions = Object.keys(SERVICE_MAP).sort();
    const apiVersion = version || versions[versions.length - 1];
    const endpoint = server || DEFAULT_ENDPOINT;
    return new DataDownloader(this, apiVersion, endpoint);
  }
}

/**
 * Handler which sets the headers for an Ad Manager SOAP call.
 */
class AdManagerHeaderHandler implements HeaderHandler {
  private static readonly PRODUCT_SIG = 'DfpApi-Node';

  constructor(
    private adManagerClient: AdManagerClient,
    private enableCompression: boolean,
    private customHttpHeaders?: Record<string, string>
  ) {}

  getSOAPHeaders(): any {
    return {
      RequestHeader: {
        networkCode: this.adManagerClient.networkCode,
        applicationName:
          this.adManagerClient.applicationName +
          generateLibSig(AdManagerHeaderHandler.PRODUCT_SIG),
      },
    };
  }

  async getHTTPHeaders(): Promise<Record<string, string>> {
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

/**
 * Statement builder for PQL queries.
 */
export class StatementBuilder {
  private selectColumns?: string;
  private fromTable?: string;
  private whereClause?: string;
  private orderByColumn?: { column: string; ascending: boolean };
  private limitValue: number = SUGGESTED_PAGE_LIMIT;
  private offsetValue: number = 0;
  private values: Record<string, any> = {};
  private version: string;

  constructor(version?: string) {
    const versions = Object.keys(SERVICE_MAP).sort();
    this.version = version || versions[versions.length - 1];
  }

  select(columns: string): this {
    this.selectColumns = columns;
    return this;
  }

  from(table: string): this {
    this.fromTable = table;
    return this;
  }

  where(clause: string): this {
    this.whereClause = clause;
    return this;
  }

  orderBy(column: string, ascending: boolean = true): this {
    this.orderByColumn = { column, ascending };
    return this;
  }

  limit(limit: number = SUGGESTED_PAGE_LIMIT): this {
    this.limitValue = limit;
    return this;
  }

  offset(value: number): this {
    this.offsetValue = value;
    return this;
  }

  withBindVariable(key: string, value: any): this {
    this.values[key] = value;
    return this;
  }

  toStatement(): any {
    if (this.selectColumns && !this.fromTable) {
      throw new GoogleAdsValueError('FROM clause required with SELECT.');
    }

    if (this.fromTable && !this.selectColumns) {
      throw new GoogleAdsValueError('SELECT clause required with FROM.');
    }

    const query: string[] = [];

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

/**
 * Helper for PQL operations.
 */
export class PQLHelper {
  static getQueryValuesFromDict(
    dict: Record<string, any>,
    version?: string
  ): any[] {
    return Object.entries(dict).map(([key, value]) => ({
      key,
      value: PQLHelper.getValueRepresentation(value, version),
    }));
  }

  static getValueRepresentation(value: any, version?: string): any {
    if (typeof value === 'string') {
      return { value, xsi_type: 'TextValue' };
    } else if (typeof value === 'boolean') {
      return { value, xsi_type: 'BooleanValue' };
    } else if (typeof value === 'number') {
      return { value, xsi_type: 'NumberValue' };
    } else if (value instanceof Date || DateTime.isDateTime(value)) {
      const dt = DateTime.isDateTime(value) ? value : DateTime.fromJSDate(value);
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
    } else if (Array.isArray(value)) {
      if (value.length > 0) {
        const firstType = typeof value[0];
        if (!value.every((v) => typeof v === firstType)) {
          throw new GoogleAdsValueError(
            'Cannot pass more than one type in a set.'
          );
        }
      }
      return {
        xsi_type: 'SetValue',
        values: value.map((v) => PQLHelper.getValueRepresentation(v, version)),
      };
    } else {
      throw new GoogleAdsValueError(
        `Can't represent unknown type: ${typeof value}.`
      );
    }
  }
}

/**
 * A utility that can be used to download reports and PQL result sets.
 */
export class DataDownloader {
  private reportService?: any;
  private pqlService?: any;

  constructor(
    private adManagerClient: AdManagerClient,
    private version: string,
    private server: string
  ) {
    this.server = this.server.endsWith('/') ? this.server.slice(0, -1) : this.server;
  }

  private async getReportService(): Promise<any> {
    if (!this.reportService) {
      this.reportService = await this.adManagerClient.getService(
        'ReportService',
        this.version,
        this.server
      );
    }
    return this.reportService;
  }

  private async getPqlService(): Promise<any> {
    if (!this.pqlService) {
      this.pqlService = await this.adManagerClient.getService(
        'PublisherQueryLanguageService',
        this.version,
        this.server
      );
    }
    return this.pqlService;
  }

  async waitForReport(reportJob: any, pollTimeSeconds: number = 30): Promise<string> {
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
      throw new AdManagerReportError(reportJobId);
    }

    console.debug('Report has completed successfully');
    return reportJobId;
  }

  async downloadReportToFile(
    reportJobId: string,
    exportFormat: string,
    outfile: NodeJS.WritableStream,
    options: {
      includeReportProperties?: boolean;
      includeTotalsRow?: boolean;
      useGzipCompression?: boolean;
    } = {}
  ): Promise<void> {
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

    const result = await service.getReportDownloadUrlWithOptionsAsync(
      reportJobId,
      opts
    );
    const reportUrl = result[0];

    console.info(`Report job ID: ${reportJobId}, ${JSON.stringify(opts)}`);
    console.info(`Report URL: ${reportUrl}`);

    const response = await axios.get(reportUrl, {
      responseType: 'stream',
      proxy: this.adManagerClient.proxyConfig.proxies as any,
    });

    response.data.pipe(outfile);

    return new Promise((resolve, reject) => {
      outfile.on('finish', resolve);
      outfile.on('error', reject);
    });
  }
}
