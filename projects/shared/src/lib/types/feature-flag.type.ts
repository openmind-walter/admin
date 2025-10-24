export type FeatureFlag = {
    NAME: string;
    IS_ENABLED: boolean;
};

export type FeatureFlags = {
    cashOut: boolean;
    cashOutDebuggerTable: boolean;
    bookmaker: boolean;
    betEdit: boolean;
    inPlayMarketIdDebugger: boolean;
    openBetsRefId: boolean;
    openBetsBetId: boolean;
    exposureCalculation: boolean;
    openBetsCopy: boolean;
    enableDashboard: boolean;
    enableFeatureFlag: boolean;
    enableResettlement: boolean;
    resettleBets: boolean;
    showProvider: boolean;
    enableOperators: boolean;
    enableStaticRisk: boolean;
    enableStaticCommission: boolean;
    isApiReportVersioningEnabled: boolean;
    homeV2: boolean;
};

type _FeatureFlagKeys = keyof FeatureFlags;

export type FeatureFlagKeys = {
    [K in _FeatureFlagKeys]: K;
}[_FeatureFlagKeys];
