export declare class GoogleAdsError extends Error {
    constructor(message?: string);
}
export declare class GoogleAdsValueError extends GoogleAdsError {
    constructor(message?: string);
}
export declare class GoogleAdsSoapTransportError extends GoogleAdsError {
    constructor(message?: string);
}
export declare class GoogleAdsServerFault extends GoogleAdsError {
    readonly errors: any[];
    readonly document: any;
    constructor(document: any, errors?: any[], message?: string);
}
export declare class AdManagerReportError extends GoogleAdsError {
    readonly reportJobId: string;
    constructor(reportJobId: string);
}
//# sourceMappingURL=errors.d.ts.map