"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdManagerReportError = exports.GoogleAdsServerFault = exports.GoogleAdsSoapTransportError = exports.GoogleAdsValueError = exports.GoogleAdsError = void 0;
class GoogleAdsError extends Error {
    constructor(message) {
        super(message);
        this.name = 'GoogleAdsError';
        Object.setPrototypeOf(this, GoogleAdsError.prototype);
    }
}
exports.GoogleAdsError = GoogleAdsError;
class GoogleAdsValueError extends GoogleAdsError {
    constructor(message) {
        super(message);
        this.name = 'GoogleAdsValueError';
        Object.setPrototypeOf(this, GoogleAdsValueError.prototype);
    }
}
exports.GoogleAdsValueError = GoogleAdsValueError;
class GoogleAdsSoapTransportError extends GoogleAdsError {
    constructor(message) {
        super(message);
        this.name = 'GoogleAdsSoapTransportError';
        Object.setPrototypeOf(this, GoogleAdsSoapTransportError.prototype);
    }
}
exports.GoogleAdsSoapTransportError = GoogleAdsSoapTransportError;
class GoogleAdsServerFault extends GoogleAdsError {
    constructor(document, errors = [], message) {
        super(message || 'Server Error');
        this.name = 'GoogleAdsServerFault';
        this.errors = errors;
        this.document = document;
        Object.setPrototypeOf(this, GoogleAdsServerFault.prototype);
    }
}
exports.GoogleAdsServerFault = GoogleAdsServerFault;
class AdManagerReportError extends GoogleAdsError {
    constructor(reportJobId) {
        super(`Ad Manager report job failed. The ID of the failed report is: ${reportJobId}`);
        this.name = 'AdManagerReportError';
        this.reportJobId = reportJobId;
        Object.setPrototypeOf(this, AdManagerReportError.prototype);
    }
}
exports.AdManagerReportError = AdManagerReportError;
//# sourceMappingURL=errors.js.map