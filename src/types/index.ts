export interface NativeTokenTransfer {
  fromAddress: string;
  toAddress: string;
  amount: string;
  chainId: string;
}

export interface Erc20TokenTransfer extends NativeTokenTransfer {
  tokenAddress: string;
  name: string;
  symbol: string;
  decimals: number;
}

export interface AssetTransfers {
  nativeTokenTransfers: NativeTokenTransfer[];
  erc20TokenTransfers: Erc20TokenTransfer[];
}

export interface StateTransitions {
  assetTransfers: AssetTransfers;
}

export interface UserOpData {
  sender: string;
  nonce: string;
  initCode: string;
  callData: string;
  accountGasLimits: string;
  gasFees: string;
  paymasterAndData: string;
  preVerificationGas: string;
  signature: string;
}

export interface UserOp {
  userOp: UserOpData;
  userOpHash: string;
  meeUserOpHash: string;
  lowerBoundTimestamp: number;
  upperBoundTimestamp: number;
  maxGasLimit: string;
  maxFeePerGas: string;
  chainId: string;
  isCleanUpUserOp?: boolean;
  shortEncoding: boolean;
  metadata: any[];
  stateTransitions?: StateTransitions;
  simulationFinishedAt?: number;
  isConfirmed: boolean;
  executionStatus: 'MINED_SUCCESS' | 'MINED_FAIL' | 'FAILED' | 'PENDING';
  executionData?: string;
  actualGasCost?: string;
  miningTimestamp?: number;
  minedTimestamp?: number;
  executionError?: string;
  revertError?: string;
  simulationTransactionData?: any;
  transactionHash?: string;
  blockNumber?: string;
}

export interface PaymentInfo {
  sender: string;
  initCode: string;
  nonce: string;
  token: string;
  chainId: string;
  verificationGasLimit: string;
  eoa: string;
  shortEncoding: boolean;
  callGasLimit: string;
  sponsored: boolean;
  sponsorshipUrl: string;
  tokenAmount: string;
  tokenWeiAmount: string;
  tokenValue: string;
  gasFee: string;
  orchestrationFee: string;
}

export interface TransactionDetails {
  itxHash: string;
  node: string;
  commitment: string;
  paymentInfo: PaymentInfo;
  userOps: UserOp[];
}

// Network Health Types - Updated
export interface HealthModule {
  type: string;
  data: {
    status: 'healthy' | 'unhealthy' | 'degraded';
    [key: string]: any;
  };
}

export interface ChainHealthCheck {
  status: 'healthy' | 'unhealthy' | 'degraded';
  lastChecked: number;
  modules: HealthModule[];
}

export interface SupportedChain {
  chainId: string;
  name: string;
  healthCheck: ChainHealthCheck;
}

export interface PaymentToken {
  name: string;
  address: string;
  symbol: string;
  decimals: number;
  permitEnabled: boolean;
}

export interface SupportedGasToken {
  chainId: string;
  paymentTokens: PaymentToken[];
  isArbitraryPaymentTokensSupported: boolean;
}

export interface NetworkHealthResponse {
  version: string;
  node: string;
  supportedChains: SupportedChain[];
  supportedGasTokens: SupportedGasToken[];
  timestamp: number;
}
