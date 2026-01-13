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
 * Errors used by the Google Ads Client Library.
 */

/**
 * Parent class of all errors raised by this library.
 */
export class GoogleAdsError extends Error {
  constructor(message?: string) {
    super(message);
    this.name = 'GoogleAdsError';
    Object.setPrototypeOf(this, GoogleAdsError.prototype);
  }
}

/**
 * Error indicating that the user input for a function was invalid.
 */
export class GoogleAdsValueError extends GoogleAdsError {
  constructor(message?: string) {
    super(message);
    this.name = 'GoogleAdsValueError';
    Object.setPrototypeOf(this, GoogleAdsValueError.prototype);
  }
}

/**
 * SOAP transport error.
 */
export class GoogleAdsSoapTransportError extends GoogleAdsError {
  constructor(message?: string) {
    super(message);
    this.name = 'GoogleAdsSoapTransportError';
    Object.setPrototypeOf(this, GoogleAdsSoapTransportError.prototype);
  }
}

/**
 * Server fault error with detailed error information.
 */
export class GoogleAdsServerFault extends GoogleAdsError {
  public readonly errors: any[];
  public readonly document: any;

  constructor(document: any, errors: any[] = [], message?: string) {
    super(message || 'Server Error');
    this.name = 'GoogleAdsServerFault';
    this.errors = errors;
    this.document = document;
    Object.setPrototypeOf(this, GoogleAdsServerFault.prototype);
  }
}

/**
 * Error indicating that an Ad Manager report download request failed.
 */
export class AdManagerReportError extends GoogleAdsError {
  public readonly reportJobId: string;

  constructor(reportJobId: string) {
    super(
      `Ad Manager report job failed. The ID of the failed report is: ${reportJobId}`
    );
    this.name = 'AdManagerReportError';
    this.reportJobId = reportJobId;
    Object.setPrototypeOf(this, AdManagerReportError.prototype);
  }
}
