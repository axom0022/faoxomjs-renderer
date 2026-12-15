export class DeviceLossManager {
    constructor(zasla: any, zaslb: any);
    renderer: any;
    autoRecover: boolean;
    maxAttempts: any;
    backoffMs: any;
    onLost: any;
    onRecovered: any;
    ledger: any;
    isLost: boolean;
    reason: any;
    recovering: boolean;
    watched: boolean;
    lastError: any;
    stats: {
        losses: number;
        recoveries: number;
        attempts: number;
        lastRecoveryMs: number;
    };
    _lostPromise: any;
    watch(): this;
    _handleLost(zasla: any): this;
    simulateLoss(zasla: any): this;
    recover(): Promise<boolean>;
    dispose(): this;
}
