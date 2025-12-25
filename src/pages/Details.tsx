import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ChainIcon } from '../components/ChainIcon';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowLeft, Copy, CheckCircle, Clock, Layers, ArrowRight, 
  ShieldCheck, XCircle, AlertTriangle, ExternalLink, 
  ChevronDown, ChevronUp, Coins, Fuel, Wallet, Hash,
  Zap, FileText, Key, Cpu, Activity, Database, Code,
  Loader2
} from 'lucide-react';

// ==================== TYPES ====================

interface NativeTokenTransfer {
  fromAddress: string;
  toAddress: string;
  amount: string;
  chainId: string;
}

interface ERC20TokenTransfer {
  tokenAddress: string;
  fromAddress: string;
  toAddress: string;
  amount: string;
  name: string;
  symbol: string;
  decimals: number;
  chainId: string;
}

interface AssetTransfers {
  nativeTokenTransfers: NativeTokenTransfer[];
  erc20TokenTransfers: ERC20TokenTransfer[];
}

interface StateTransitions {
  assetTransfers: AssetTransfers;
}

interface UserOp {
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

interface UserOperation {
  userOp: UserOp;
  userOpHash: string;
  meeUserOpHash: string;
  lowerBoundTimestamp: number;
  upperBoundTimestamp: number;
  maxGasLimit: string;
  maxFeePerGas: string;
  chainId: string;
  shortEncoding: boolean;
  metadata: unknown[];
  stateTransitions?: StateTransitions;
  simulationFinishedAt?: number;
  isConfirmed: boolean;
  executionStatus: 'MINED_SUCCESS' | 'MINED_FAIL' | 'FAILED' | 'PENDING';
  executionData?: string;
  actualGasCost?: string;
  executionError?: string;
  revertError?: string;
  miningTimestamp?: number;
  minedTimestamp?: number;
  isCleanUpUserOp?: boolean;
  simulationTransactionData?: {
    from: string;
    to: string;
    data: string;
    value: string;
    timestamp: number;
    blockNumber: string;
  };
}

interface PaymentInfo {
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
  sponsorshipUrl?: string;
  tokenAmount: string;
  tokenWeiAmount: string;
  tokenValue: string;
  gasFee: string;
  orchestrationFee: string;
}

interface TransactionDetails {
  itxHash: string;
  node: string;
  commitment: string;
  paymentInfo: PaymentInfo;
  userOps: UserOperation[];
}

// ==================== CONSTANTS ====================

const CHAIN_INFO: Record<string, { name: string; color: string; bgColor: string; explorer: string }> = {
  '1': { name: 'Ethereum', color: 'text-blue-600 dark:text-blue-400', bgColor: 'bg-blue-50 dark:bg-blue-900/20', explorer: 'https://etherscan.io' },
  '10': { name: 'Optimism', color: 'text-red-500 dark:text-red-400', bgColor: 'bg-red-50 dark:bg-red-900/20', explorer: 'https://optimistic.etherscan.io' },
  '56': { name: 'BNB Chain', color: 'text-yellow-600 dark:text-yellow-400', bgColor: 'bg-yellow-50 dark:bg-yellow-900/20', explorer: 'https://bscscan.com' },
  '100': { name: 'Gnosis', color: 'text-teal-600 dark:text-teal-400', bgColor: 'bg-teal-50 dark:bg-teal-900/20', explorer: 'https://gnosisscan.io' },
  '130': { name: 'Unichain', color: 'text-pink-600 dark:text-pink-400', bgColor: 'bg-pink-50 dark:bg-pink-900/20', explorer: 'https://unichain.blockscout.com' },
  '137': { name: 'Polygon', color: 'text-purple-600 dark:text-purple-400', bgColor: 'bg-purple-50 dark:bg-purple-900/20', explorer: 'https://polygonscan.com' },
  '143': { name: 'Monad', color: 'text-purple-600 dark:text-purple-400', bgColor: 'bg-purple-50 dark:bg-purple-900/20', explorer: 'https://explorer.monad.xyz' },
  '146': { name: 'Sonic', color: 'text-orange-600 dark:text-orange-400', bgColor: 'bg-orange-50 dark:bg-orange-900/20', explorer: 'https://explorer.sonic.fantom.network' },
  '480': { name: 'World Chain', color: 'text-gray-600 dark:text-gray-400', bgColor: 'bg-gray-50 dark:bg-gray-900/20', explorer: 'https://worldscan.org' },
  '999': { name: 'HyperEVM', color: 'text-indigo-600 dark:text-indigo-400', bgColor: 'bg-indigo-50 dark:bg-indigo-900/20', explorer: 'https://hyperevmscan.io' },
  '1135': { name: 'Lisk', color: 'text-blue-600 dark:text-blue-400', bgColor: 'bg-blue-50 dark:bg-blue-900/20', explorer: 'https://blockscout.lisk.com' },
  '1329': { name: 'Sei', color: 'text-red-600 dark:text-red-400', bgColor: 'bg-red-50 dark:bg-red-900/20', explorer: 'https://seitrace.com' },
  '8453': { name: 'Base', color: 'text-blue-500 dark:text-blue-400', bgColor: 'bg-blue-50 dark:bg-blue-900/20', explorer: 'https://basescan.org' },
  '9745': { name: 'Plasma', color: 'text-purple-600 dark:text-purple-400', bgColor: 'bg-purple-50 dark:bg-purple-900/20', explorer: 'https://plasmascan.to' },
  '33139': { name: 'ApeChain', color: 'text-blue-600 dark:text-blue-400', bgColor: 'bg-blue-50 dark:bg-blue-900/20', explorer: 'https://apescan.io' },
  '42161': { name: 'Arbitrum', color: 'text-sky-600 dark:text-sky-400', bgColor: 'bg-sky-50 dark:bg-sky-900/20', explorer: 'https://arbiscan.io' },
  '43114': { name: 'Avalanche', color: 'text-red-600 dark:text-red-400', bgColor: 'bg-red-50 dark:bg-red-900/20', explorer: 'https://snowtrace.io' },
  '84532': { name: 'Base Sepolia', color: 'text-blue-500 dark:text-blue-400', bgColor: 'bg-blue-50 dark:bg-blue-900/20', explorer: 'https://sepolia.basescan.org' },
  '534352': { name: 'Scroll', color: 'text-amber-600 dark:text-amber-400', bgColor: 'bg-amber-50 dark:bg-amber-900/20', explorer: 'https://scrollscan.com' },
  '747474': { name: 'Katana', color: 'text-orange-600 dark:text-orange-400', bgColor: 'bg-orange-50 dark:bg-orange-900/20', explorer: 'https://katanascan.com' },
};

const getChainInfo = (chainId: string) => {
  return CHAIN_INFO[chainId] || { name: `Chain ${chainId}`, color: 'text-gray-600 dark:text-gray-400', bgColor: 'bg-gray-50 dark:bg-gray-800', explorer: '' };
};

const STATUS_CONFIG = {
  'MINED_SUCCESS': { 
    label: 'Success', 
    color: 'text-emerald-700 dark:text-emerald-300', 
    bgColor: 'bg-emerald-50 dark:bg-emerald-900/20', 
    borderColor: 'border-emerald-200 dark:border-emerald-800',
    icon: CheckCircle 
  },
  'MINED_FAIL': { 
    label: 'Failed', 
    color: 'text-red-700 dark:text-red-300', 
    bgColor: 'bg-red-50 dark:bg-red-900/20', 
    borderColor: 'border-red-200 dark:border-red-800',
    icon: XCircle 
  },
  'FAILED': { 
    label: 'Failed', 
    color: 'text-red-700 dark:text-red-300', 
    bgColor: 'bg-red-50 dark:bg-red-900/20', 
    borderColor: 'border-red-200 dark:border-red-800',
    icon: XCircle 
  },
  'PENDING': { 
    label: 'Pending', 
    color: 'text-amber-700 dark:text-amber-300', 
    bgColor: 'bg-amber-50 dark:bg-amber-900/20', 
    borderColor: 'border-amber-200 dark:border-amber-800',
    icon: Loader2 
  },
};

// ==================== UTILITIES ====================

const truncateAddress = (address: string, startChars = 6, endChars = 4) => {
  if (!address) return '';
  if (address.length <= startChars + endChars) return address;
  return `${address.slice(0, startChars)}...${address.slice(-endChars)}`;
};

const formatTimestamp = (timestamp: number) => {
  if (!timestamp) return 'N/A';
  const date = new Date(timestamp);
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
};

const formatTokenAmount = (amount: string, decimals: number = 18) => {
  const value = BigInt(amount);
  const divisor = BigInt(10 ** decimals);
  const intPart = value / divisor;
  const fracPart = value % divisor;
  const fracStr = fracPart.toString().padStart(decimals, '0').slice(0, 6);
  return `${intPart}.${fracStr}`.replace(/\.?0+$/, '') || '0';
};

const formatGasCost = (wei: string) => {
  const eth = Number(wei) / 1e18;
  if (eth < 0.0001) return `${(eth * 1e6).toFixed(4)} μETH`;
  if (eth < 0.01) return `${(eth * 1e3).toFixed(4)} mETH`;
  return `${eth.toFixed(6)} ETH`;
};

const copyToClipboard = async (text: string) => {
  await navigator.clipboard.writeText(text);
};

const getOverallStatus = (userOps: UserOperation[]) => {
  const hasSuccess = userOps.some(op => op.executionStatus === 'MINED_SUCCESS');
  const hasFailed = userOps.some(op => op.executionStatus === 'MINED_FAIL' || op.executionStatus === 'FAILED');
  const hasPending = userOps.some(op => op.executionStatus === 'PENDING');
  
  if (hasPending) return 'PENDING';
  if (hasFailed && !hasSuccess) return 'FAILED';
  if (hasFailed && hasSuccess) return 'MINED_FAIL'; // Partial success
  return 'MINED_SUCCESS';
};

// ==================== API CONFIGURATION ====================

const API_BASE_URL = 'https://network.biconomy.io/v1/explorer';
const API_KEY = 'mee_HyAhKoEgRJLxW6QrMasGW';

const fetchTransactionDetails = async (hash: string): Promise<TransactionDetails> => {
  const response = await fetch(`${API_BASE_URL}/${hash}`, {
    method: 'GET',
    headers: {
      'Accept': 'application/json',
      'X-API-KEY': API_KEY,
    },
  });

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error('Transaction not found');
    }
    throw new Error(`API error: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();
  return data as TransactionDetails;
};

// ==================== COMPONENTS ====================

const CopyButton = ({ text }: { text: string }) => {
  const [copied, setCopied] = useState(false);
  
  const handleCopy = async () => {
    await copyToClipboard(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button 
      onClick={handleCopy}
      className="p-1 hover:bg-gray-100 rounded text-gray-400 hover:text-gray-600 transition-all"
      title={copied ? 'Copied!' : 'Copy'}
    >
      {copied ? <CheckCircle className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
    </button>
  );
};

const StatusBadge = ({ status, size = 'md' }: { status: keyof typeof STATUS_CONFIG; size?: 'sm' | 'md' }) => {
  const config = STATUS_CONFIG[status];
  const Icon = config.icon;
  const sizeClasses = size === 'sm' ? 'px-3 py-1 text-[0.65rem]' : 'px-4 py-1.5 text-xs';
  
  return (
    <div className={`inline-flex items-center gap-1.5 ${sizeClasses} ${config.bgColor} ${config.color} rounded-full font-bold uppercase tracking-wide border ${config.borderColor}`}>
      <Icon className={`${size === 'sm' ? 'w-3 h-3' : 'w-3.5 h-3.5'} ${status === 'PENDING' ? 'animate-spin' : ''}`} />
      <span>{config.label}</span>
    </div>
  );
};

const ChainBadge = ({ chainId }: { chainId: string }) => {
  const info = getChainInfo(chainId);
  return (
    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${info.bgColor} ${info.color} border border-transparent gap-1.5 ring-1 ring-inset ring-black/5`}>
      <ChainIcon name={info.name} size="xs" />
      {info.name}
    </span>
  );
};

const AddressDisplay = ({ 
  address, 
  chainId, 
  label,
  smartAccountAddress,
  eoaOwnerAddress,
  nodeAddress,
  className
}: { 
  address: string; 
  chainId?: string; 
  label?: string;
  smartAccountAddress?: string;
  eoaOwnerAddress?: string;
  nodeAddress?: string;
  className?: string;
}) => {
  const chainInfo = chainId ? getChainInfo(chainId) : null;
  const explorerUrl = chainInfo?.explorer ? `${chainInfo.explorer}/address/${address}` : null;
  
  const isSmartAccount = smartAccountAddress && address.toLowerCase() === smartAccountAddress.toLowerCase();
  const isEoaOwner = eoaOwnerAddress && address.toLowerCase() === eoaOwnerAddress.toLowerCase();
  const isNode = nodeAddress && address.toLowerCase() === nodeAddress.toLowerCase();
  const isEntryPoint = address.toLowerCase() === '0x0000000071727de22e5e9d8baf0edac6f37da032';
  
  return (
    <div className={`flex flex-col sm:flex-row items-start sm:items-center gap-1.5 sm:gap-2 ${className || ''}`}>
      {label && <span className="text-[10px] sm:text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide font-bold whitespace-nowrap">{label}</span>}
      <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 flex-1">
        <span className="font-mono text-[10px] sm:text-xs text-gray-600 dark:text-gray-300 bg-gray-50/80 dark:bg-gray-800/50 px-2 sm:px-3 py-1 sm:py-1.5 rounded-full border border-gray-200 dark:border-gray-700 transition-colors hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center gap-1.5 sm:gap-2 min-w-0">
          <span className="truncate">{truncateAddress(address, 4, 3)}</span>
          {isSmartAccount && (
            <span className="bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-1 sm:px-1.5 py-0.5 rounded text-[9px] sm:text-[10px] font-bold border border-blue-200 dark:border-blue-800 shrink-0">
              SCA
            </span>
          )}
          {isEoaOwner && (
            <span className="bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 px-1 sm:px-1.5 py-0.5 rounded text-[9px] sm:text-[10px] font-bold border border-purple-200 dark:border-purple-800 shrink-0">
              EOA
            </span>
          )}
          {isNode && (
            <span className="bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 px-1 sm:px-1.5 py-0.5 rounded text-[9px] sm:text-[10px] font-bold border border-gray-200 dark:border-gray-700 shrink-0">
              Node
            </span>
          )}
          {isEntryPoint && (
            <span className="bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 px-1 sm:px-1.5 py-0.5 rounded text-[9px] sm:text-[10px] font-bold border border-amber-200 dark:border-amber-800 shrink-0">
              EP
            </span>
          )}
        </span>
        <CopyButton text={address} />
        {explorerUrl && (
          <a 
            href={explorerUrl} 
            target="_blank" 
            rel="noopener noreferrer"
            className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 transition-all shrink-0"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        )}
      </div>
    </div>
  );
};

const AssetTransferTable = ({ 
  transfers,
  smartAccountAddress,
  eoaOwnerAddress,
  nodeAddress
}: { 
  transfers: AssetTransfers;
  smartAccountAddress?: string;
  eoaOwnerAddress?: string;
  nodeAddress?: string;
}) => {
  const allTransfers = [
    ...transfers.erc20TokenTransfers.map(t => ({ ...t, type: 'erc20' as const })),
    ...transfers.nativeTokenTransfers.map(t => ({ ...t, type: 'native' as const }))
  ];

  if (allTransfers.length === 0) return null;

  return (
    <div className="bg-white/70 dark:bg-gray-900/70 backdrop-blur-md rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex items-center gap-2">
        <Coins className="w-4 h-4 text-emerald-500 dark:text-emerald-400" />
        <h4 className="text-xs font-bold text-gray-500 dark:text-gray-400">ASSET TRANSFERS</h4>
      </div>
      <div className="overflow-x-auto -mx-4 sm:mx-0">
        <div className="inline-block min-w-full align-middle">
          <div className="overflow-hidden">
            <table className="min-w-full divide-y divide-gray-100 dark:divide-gray-800">
              <thead className="bg-gray-50 dark:bg-gray-800/50">
                <tr>
                  <th scope="col" className="px-3 sm:px-4 md:px-6 py-2 sm:py-3 text-left text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">From</th>
                  <th scope="col" className="px-3 sm:px-4 md:px-6 py-2 sm:py-3 text-left text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">To</th>
                  <th scope="col" className="px-3 sm:px-4 md:px-6 py-2 sm:py-3 text-left text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Chain</th>
                  <th scope="col" className="px-3 sm:px-4 md:px-6 py-2 sm:py-3 text-left text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Amount</th>
                </tr>
              </thead>
              <tbody className="bg-white/70 dark:bg-gray-900/70 divide-y divide-gray-100 dark:divide-gray-800">
                {allTransfers.map((transfer, i) => {
                  const isERC20 = transfer.type === 'erc20';
                  const erc20 = transfer as ERC20TokenTransfer;
                  const chainInfo = getChainInfo(transfer.chainId);

                  return (
                    <tr key={i} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                      <td className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 whitespace-nowrap">
                        <AddressDisplay 
                          address={transfer.fromAddress} 
                          smartAccountAddress={smartAccountAddress}
                          eoaOwnerAddress={eoaOwnerAddress}
                          nodeAddress={nodeAddress}
                        />
                      </td>
                      <td className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 whitespace-nowrap">
                        <AddressDisplay 
                          address={transfer.toAddress}
                          smartAccountAddress={smartAccountAddress}
                          eoaOwnerAddress={eoaOwnerAddress}
                          nodeAddress={nodeAddress}
                        />
                      </td>
                      <td className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 whitespace-nowrap">
                         <ChainBadge chainId={transfer.chainId} />
                      </td>
                      <td className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                            <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center shrink-0 ${chainInfo.bgColor} border border-white dark:border-gray-800 ring-1 ring-gray-100 dark:ring-gray-700`}>
                                <Coins className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${chainInfo.color}`} />
                            </div>
                            <div className="flex flex-col min-w-0">
                                <span className="text-xs sm:text-sm font-bold text-gray-900 dark:text-white truncate">
                                    {isERC20 ? formatTokenAmount(transfer.amount, erc20.decimals) : formatGasCost(transfer.amount)}
                                </span>
                                <span className="text-[10px] sm:text-xs text-gray-500 dark:text-gray-400 font-medium">
                                    {isERC20 ? erc20.symbol : 'Native Token'}
                                </span>
                            </div>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

const DetailItem = ({ label, value, icon: Icon, mono = false, copyValue, subValue, className }: { label: string, value: React.ReactNode, icon?: any, mono?: boolean, copyValue?: string, subValue?: string, className?: string }) => (
  <div className={`flex flex-col gap-1.5 ${className}`}>
    <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider font-bold text-gray-400 dark:text-gray-500">
      {Icon && <Icon className="w-3 h-3" />}
      {label}
    </div>
    <div className="flex items-center gap-2 max-w-full">
      <div className={`text-sm text-gray-600 dark:text-gray-300 font-semibold ${mono ? 'font-mono text-[13px]' : ''} truncate`}>
        {value}
      </div>
      {copyValue && <CopyButton text={copyValue} />}
    </div>
    {subValue && <div className="text-xs text-gray-500 dark:text-gray-400 font-medium">{subValue}</div>}
  </div>
);

const GasPaymentUserOp = ({
  userOp,
  smartAccountAddress,
  eoaOwnerAddress,
  nodeAddress
}: {
  userOp: UserOperation;
  smartAccountAddress?: string;
  eoaOwnerAddress?: string;
  nodeAddress?: string;
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const chainInfo = getChainInfo(userOp.chainId);
  
  const transfers = userOp.stateTransitions?.assetTransfers;
  const hasTransfers = transfers && (transfers.nativeTokenTransfers.length > 0 || transfers.erc20TokenTransfers.length > 0);

  return (
    <div className="w-full">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-4 sm:px-5 md:px-6 py-3 sm:py-4 flex items-center justify-between hover:bg-gray-50/50 dark:hover:bg-gray-800/50 transition-colors"
      >
        <div className="flex items-center gap-2 sm:gap-3 md:gap-4 min-w-0 flex-1">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-amber-50 dark:bg-amber-900/30 flex items-center justify-center shrink-0">
              <Fuel className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-600 dark:text-amber-400" />
            </div>
            <div className="text-xs sm:text-sm font-bold text-gray-800 dark:text-white truncate">Gas Payment Operation</div>
          </div>

          <div className="hidden sm:flex items-center gap-2 sm:gap-3 shrink-0">
            <ChainBadge chainId={userOp.chainId} />
            <StatusBadge status={userOp.executionStatus} size="sm" />
          </div>

          {userOp.executionData ? (
            <div className="hidden lg:flex items-center gap-2 shrink-0">
              <span className="font-mono text-xs text-gray-500 dark:text-gray-400">{truncateAddress(userOp.executionData, 8, 6)}</span>
              <a 
                href={`${chainInfo.explorer}/tx/${userOp.executionData}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 transition-all"
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          ) : userOp.executionStatus === 'PENDING' ? (
            <div className="hidden lg:flex items-center gap-2 text-xs text-gray-400 dark:text-gray-500 italic shrink-0">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Pending...
            </div>
          ) : null}
        </div>
        <div className="flex items-center gap-2 sm:gap-4 shrink-0 ml-2">
          <motion.div
            animate={{ rotate: isExpanded ? 180 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <ChevronDown className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400 dark:text-gray-500" />
          </motion.div>
        </div>
      </button>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="px-4 sm:px-5 md:px-6 pb-4 sm:pb-5 md:pb-6 bg-gray-50 dark:bg-gray-800/30 border-t border-gray-100 dark:border-gray-800">
              <div className="pt-3 sm:pt-4 space-y-3 sm:space-y-4">
                
                {/* Error Banner */}
                {userOp.executionStatus !== 'MINED_SUCCESS' && (userOp.executionError || userOp.revertError) && (
                  <div className="p-3 sm:p-4 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/30 rounded-lg sm:rounded-xl flex items-start gap-2 sm:gap-3">
                    <div className="p-1.5 sm:p-2 bg-red-100 dark:bg-red-900/40 rounded-full shrink-0">
                      <AlertTriangle className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-red-600 dark:text-red-400" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-xs sm:text-sm font-bold text-red-800 dark:text-red-300 mb-1">Execution Failed</h4>
                      {userOp.executionError && (
                        <div className="text-xs sm:text-sm text-red-700 dark:text-red-300 mb-1 break-words">{userOp.executionError}</div>
                      )}
                      {userOp.revertError && (
                        <div className="text-xs text-red-600 dark:text-red-400 font-mono bg-red-100/50 dark:bg-red-900/30 px-2 py-1 rounded break-all">{userOp.revertError}</div>
                      )}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 sm:gap-4">
                  {/* Column 1: Core Info */}
                  <div className="bg-white/70 dark:bg-gray-900/70 backdrop-blur-md p-3 sm:p-4 rounded-lg sm:rounded-xl border border-gray-200 dark:border-gray-800">
                    <h4 className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-2 sm:mb-3 flex items-center gap-2 border-b border-gray-100 dark:border-gray-800 pb-2">
                      <Wallet className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-500 dark:text-blue-400" />
                      ACCOUNT DETAILS
                    </h4>
                    <div className="space-y-3 sm:space-y-4">
                      <DetailItem 
                        label="Sender Address" 
                        value={
                          <AddressDisplay 
                            address={userOp.userOp.sender}
                            smartAccountAddress={smartAccountAddress}
                            eoaOwnerAddress={eoaOwnerAddress}
                            nodeAddress={nodeAddress}
                          />
                        }
                        icon={Wallet}
                      />
                      <DetailItem 
                        label="UserOp Hash" 
                        value={truncateAddress(userOp.userOpHash, 10, 8)} 
                        copyValue={userOp.userOpHash}
                        icon={Hash}
                        mono
                      />
                      <DetailItem 
                        label="Nonce" 
                        value={userOp.userOp.nonce}
                        copyValue={userOp.userOp.nonce}
                        icon={Hash}
                        mono
                        className="overflow-hidden"
                      />
                    </div>
                  </div>

                  {/* Column 2: Gas & Finance */}
                  <div className="bg-white/70 dark:bg-gray-900/70 backdrop-blur-md p-3 sm:p-4 rounded-lg sm:rounded-xl border border-gray-200 dark:border-gray-800">
                    <h4 className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-2 sm:mb-3 flex items-center gap-2 border-b border-gray-100 dark:border-gray-800 pb-2">
                      <Zap className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-500 dark:text-amber-400" />
                      GAS & EXECUTION
                    </h4>
                    <div className="space-y-3 sm:space-y-4">
                      <div className="grid grid-cols-2 gap-2 sm:gap-3">
                        <DetailItem 
                          label="Gas Used" 
                          value={userOp.actualGasCost ? formatGasCost(userOp.actualGasCost) : '-'}
                          icon={Fuel}
                        />
                        <DetailItem 
                          label="Gas Limit" 
                          value={parseInt(userOp.maxGasLimit).toLocaleString()}
                          icon={Activity}
                        />
                      </div>
                      <DetailItem 
                        label="Max Fee Per Gas" 
                        value={`${parseInt(userOp.maxFeePerGas).toLocaleString()} wei`}
                        icon={Coins}
                      />
                      <DetailItem 
                        label="Paymaster" 
                        value={userOp.userOp.paymasterAndData && userOp.userOp.paymasterAndData !== '0x' ? (
                          <span className="inline-flex items-center gap-1.5 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 rounded text-xs font-bold border border-emerald-100 dark:border-emerald-900/30">
                            <ShieldCheck className="w-3 h-3" />
                            Sponsored
                          </span>
                        ) : 'Self-Funded'}
                      />
                    </div>
                  </div>

                  {/* Column 3: Timing & Meta */}
                  <div className="bg-white/70 dark:bg-gray-900/70 backdrop-blur-md p-3 sm:p-4 rounded-lg sm:rounded-xl border border-gray-200 dark:border-gray-800">
                    <h4 className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-2 sm:mb-3 flex items-center gap-2 border-b border-gray-100 dark:border-gray-800 pb-2">
                      <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-purple-500 dark:text-purple-400" />
                      TIMING & STATUS
                    </h4>
                    <div className="space-y-3 sm:space-y-4">
                      <DetailItem 
                        label="Mined At" 
                        value={userOp.minedTimestamp ? formatTimestamp(userOp.minedTimestamp) : (
                          <span className="flex items-center gap-1.5">
                            <Loader2 className="w-3 h-3 animate-spin" />
                            Pending
                          </span>
                        )}
                        icon={Clock}
                      />
                      <DetailItem 
                        label="Valid After" 
                        value={userOp.lowerBoundTimestamp ? formatTimestamp(userOp.lowerBoundTimestamp * 1000) : 'Immediate'}
                        icon={ArrowRight}
                      />
                      <DetailItem 
                        label="Valid Until" 
                        value={userOp.upperBoundTimestamp ? formatTimestamp(userOp.upperBoundTimestamp * 1000) : 'No Expiry'}
                        icon={Clock}
                      />
                    </div>
                  </div>
                </div>

                {/* Asset Transfers */}
                {hasTransfers && (
                  <AssetTransferTable 
                    transfers={transfers}
                    smartAccountAddress={smartAccountAddress}
                    eoaOwnerAddress={eoaOwnerAddress}
                    nodeAddress={nodeAddress}
                  />
                )}

                {/* Developer Details */}
                <details className="group bg-white/70 dark:bg-gray-900/70 backdrop-blur-md rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
                  <summary className="flex items-center justify-between p-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                    <div className="flex items-center gap-2 text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                      <Code className="w-4 h-4" />
                      Developer Details & Call Data
                    </div>
                    <ChevronDown className="w-4 h-4 text-gray-400 dark:text-gray-500 group-open:rotate-180 transition-transform" />
                  </summary>
                  <div className="p-4 border-t border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <div className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-1">Call Data</div>
                        <div className="bg-gray-800 rounded-lg p-3 overflow-x-auto">
                          <code className="text-xs font-mono text-gray-400 break-all whitespace-pre-wrap">{userOp.userOp.callData}</code>
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-1">Signature</div>
                        <div className="bg-gray-800 rounded-lg p-3 overflow-x-auto">
                          <code className="text-xs font-mono text-gray-400 break-all whitespace-pre-wrap">{userOp.userOp.signature}</code>
                        </div>
                      </div>
                    </div>
                    <div className="pt-2">
                      <div className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-1">Full JSON Object</div>
                      <div className="bg-gray-100 dark:bg-gray-900 rounded-lg p-3 overflow-x-auto border border-gray-200 dark:border-gray-800">
                        <pre className="text-xs font-mono text-gray-600 dark:text-gray-300">{JSON.stringify(userOp, null, 2)}</pre>
                      </div>
                    </div>
                  </div>
                </details>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const UserOpRow = ({ 
  userOp, 
  index,
  smartAccountAddress,
  eoaOwnerAddress,
  nodeAddress
}: { 
  userOp: UserOperation; 
  index: number;
  smartAccountAddress?: string;
  eoaOwnerAddress?: string;
  nodeAddress?: string;
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const chainInfo = getChainInfo(userOp.chainId);
  
  const transfers = userOp.stateTransitions?.assetTransfers;
  const hasTransfers = transfers && (transfers.nativeTokenTransfers.length > 0 || transfers.erc20TokenTransfers.length > 0);
  
  const getRowBgClass = () => {
    if (isExpanded) return 'bg-gray-50 dark:bg-gray-800';
    switch (userOp.executionStatus) {
      case 'MINED_SUCCESS':
        return 'bg-emerald-50/30 hover:bg-emerald-50/60 dark:bg-emerald-900/10 dark:hover:bg-emerald-900/20';
      case 'MINED_FAIL':
      case 'FAILED':
        return 'bg-red-50/30 hover:bg-red-50/60 dark:bg-red-900/10 dark:hover:bg-red-900/20';
      case 'PENDING':
        return 'bg-amber-50/30 hover:bg-amber-50/60 dark:bg-amber-900/10 dark:hover:bg-amber-900/20';
      default:
        return 'hover:bg-gray-50 dark:hover:bg-gray-800/50';
    }
  };
  
  return (
    <React.Fragment>
      <tr 
        className={`transition-colors cursor-pointer border-b border-gray-100 dark:border-gray-800 ${getRowBgClass()}`}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <td className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 whitespace-nowrap">
          {userOp.executionData ? (
            <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
              <span className="font-mono text-xs sm:text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-medium truncate">
                {truncateAddress(userOp.executionData, 6, 4)}
              </span>
              <CopyButton text={userOp.executionData} />
              {chainInfo.explorer && (
                <a 
                  href={`${chainInfo.explorer}/tx/${userOp.executionData}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 transition-all shrink-0"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          ) : userOp.executionStatus === 'PENDING' ? (
            <div className="flex items-center gap-2 text-gray-400 dark:text-gray-500 text-xs sm:text-sm italic">
              <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
              <span>Pending...</span>
            </div>
          ) : (
            <span className="text-gray-400 dark:text-gray-500 text-xs sm:text-sm italic">-</span>
          )}
        </td>
        <td className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 whitespace-nowrap hidden sm:table-cell">
          <div className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 font-medium">
            {userOp.minedTimestamp ? formatTimestamp(userOp.minedTimestamp) : '-'}
          </div>
        </td>
        <td className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 whitespace-nowrap">
          <StatusBadge status={userOp.executionStatus} size="sm" />
        </td>
        <td className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 whitespace-nowrap hidden md:table-cell">
          <ChainBadge chainId={userOp.chainId} />
        </td>
        <td className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 whitespace-nowrap text-right">
          <motion.div
            animate={{ rotate: isExpanded ? 180 : 0 }}
            transition={{ duration: 0.2 }}
            className="inline-block"
          >
             <ChevronDown className="w-4 h-4 text-gray-400 dark:text-gray-500" />
          </motion.div>
        </td>
      </tr>
      
      <AnimatePresence>
        {isExpanded && (
          <motion.tr
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <td colSpan={5} className="p-0 border-b border-gray-200 dark:border-gray-700">
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
                className="overflow-hidden"
              >
                <div className="bg-gray-50 dark:bg-gray-800/50 p-4 sm:p-5 md:p-6 border border-gray-100 dark:border-gray-800">
                  
                  {/* Error Banner */}
                  {userOp.executionStatus !== 'MINED_SUCCESS' && (userOp.executionError || userOp.revertError) && (
                    <div className="mb-4 sm:mb-5 md:mb-6 p-3 sm:p-4 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/30 rounded-lg sm:rounded-xl flex items-start gap-2 sm:gap-3">
                      <div className="p-1.5 sm:p-2 bg-red-100 dark:bg-red-900/40 rounded-full shrink-0">
                        <AlertTriangle className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-red-600 dark:text-red-400" />
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-xs sm:text-sm font-bold text-red-800 dark:text-red-300 mb-1">Execution Failed</h4>
                        {userOp.executionError && (
                          <div className="text-xs sm:text-sm text-red-700 dark:text-red-300 mb-1 break-words">{userOp.executionError}</div>
                        )}
                        {userOp.revertError && (
                          <div className="text-xs text-red-600 dark:text-red-400 font-mono bg-red-100/50 dark:bg-red-900/30 px-2 py-1 rounded break-all">{userOp.revertError}</div>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5 md:gap-6">
                    {/* Column 1: Core Info */}
                    <div className="space-y-4 sm:space-y-5 md:space-y-6">
                      <div className="bg-white/70 dark:bg-gray-900/70 backdrop-blur-md p-4 sm:p-5 rounded-lg sm:rounded-xl border border-gray-200 dark:border-gray-800 h-full">
                        <h4 className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-3 sm:mb-4 flex items-center gap-2 border-b border-gray-100 dark:border-gray-800 pb-2">
                          <Wallet className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-500 dark:text-blue-400" />
                          ACCOUNT DETAILS
                        </h4>
                        <div className="space-y-4 sm:space-y-5">
                          <DetailItem 
                            label="Sender Address" 
                            value={
                              <AddressDisplay 
                                address={userOp.userOp.sender}
                                smartAccountAddress={smartAccountAddress}
                                eoaOwnerAddress={eoaOwnerAddress}
                                nodeAddress={nodeAddress}
                              />
                            }
                            icon={Wallet}
                          />
                          <DetailItem 
                            label="UserOp Hash" 
                            value={truncateAddress(userOp.userOpHash, 10, 8)} 
                            copyValue={userOp.userOpHash}
                            icon={Hash}
                            mono
                          />
                           <DetailItem 
                            label="Nonce" 
                            value={userOp.userOp.nonce}
                            copyValue={userOp.userOp.nonce}
                            icon={Hash}
                            mono
                            className="overflow-hidden"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Column 2: Gas & Finance */}
                    <div className="space-y-4 sm:space-y-5 md:space-y-6">
                      <div className="bg-white/70 dark:bg-gray-900/70 backdrop-blur-md p-4 sm:p-5 rounded-lg sm:rounded-xl border border-gray-200 dark:border-gray-800 h-full">
                        <h4 className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-3 sm:mb-4 flex items-center gap-2 border-b border-gray-100 dark:border-gray-800 pb-2">
                          <Zap className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-500 dark:text-amber-400" />
                          GAS & EXECUTION
                        </h4>
                        <div className="space-y-4 sm:space-y-5">
                          <div className="grid grid-cols-2 gap-3 sm:gap-4">
                            <DetailItem 
                              label="Gas Used" 
                              value={userOp.actualGasCost ? formatGasCost(userOp.actualGasCost) : '-'}
                              icon={Fuel}
                            />
                             <DetailItem 
                              label="Gas Limit" 
                              value={parseInt(userOp.maxGasLimit).toLocaleString()}
                              icon={Activity}
                            />
                          </div>
                          <DetailItem 
                            label="Max Fee Per Gas" 
                            value={`${parseInt(userOp.maxFeePerGas).toLocaleString()} wei`}
                            icon={Coins}
                          />
                          <DetailItem 
                            label="Paymaster" 
                            value={userOp.userOp.paymasterAndData && userOp.userOp.paymasterAndData !== '0x' ? (
                                <span className="inline-flex items-center gap-1.5 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 rounded text-xs font-bold border border-emerald-100 dark:border-emerald-900/30">
                                    <ShieldCheck className="w-3 h-3" />
                                    Sponsored
                                </span>
                            ) : 'Self-Funded'}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Column 3: Timing & Meta */}
                    <div className="space-y-4 sm:space-y-5 md:space-y-6">
                      <div className="bg-white/70 dark:bg-gray-900/70 backdrop-blur-md p-4 sm:p-5 rounded-lg sm:rounded-xl border border-gray-200 dark:border-gray-800 h-full">
                        <h4 className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-3 sm:mb-4 flex items-center gap-2 border-b border-gray-100 dark:border-gray-800 pb-2">
                          <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-purple-500 dark:text-purple-400" />
                          TIMING & STATUS
                        </h4>
                        <div className="space-y-4 sm:space-y-5">
                           <DetailItem 
                            label="Mined At" 
                            value={userOp.minedTimestamp ? formatTimestamp(userOp.minedTimestamp) : (
                              <span className="flex items-center gap-1.5">
                                <Loader2 className="w-3 h-3 animate-spin" />
                                Pending
                              </span>
                            )}
                            icon={Clock}
                          />
                           <DetailItem 
                            label="Valid After" 
                            value={userOp.lowerBoundTimestamp ? formatTimestamp(userOp.lowerBoundTimestamp * 1000) : 'Immediate'}
                            icon={ArrowRight}
                          />
                           <DetailItem 
                            label="Valid Until" 
                            value={userOp.upperBoundTimestamp ? formatTimestamp(userOp.upperBoundTimestamp * 1000) : 'No Expiry'}
                            icon={Clock}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Asset Transfers - Full Width */}
                  {hasTransfers && (
                    <div className="mt-4 sm:mt-5 md:mt-6">
                      <AssetTransferTable 
                        transfers={transfers}
                        smartAccountAddress={smartAccountAddress}
                        eoaOwnerAddress={eoaOwnerAddress}
                        nodeAddress={nodeAddress}
                      />
                    </div>
                  )}

                  {/* Developer / Raw Data Section */}
                  <div className="mt-4 sm:mt-5 md:mt-6">
                     <details className="group bg-white/70 dark:bg-gray-900/70 backdrop-blur-md rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
                        <summary className="flex items-center justify-between p-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                           <div className="flex items-center gap-2 text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                              <Code className="w-4 h-4" />
                              Developer Details & Call Data
                           </div>
                           <ChevronDown className="w-4 h-4 text-gray-400 dark:text-gray-500 group-open:rotate-180 transition-transform" />
                        </summary>
                        <div className="p-4 border-t border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800 space-y-4">
                           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                 <div className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-1">Call Data</div>
                                 <div className="bg-gray-800 rounded-lg p-3 overflow-x-auto">
                                    <code className="text-xs font-mono text-gray-400 break-all whitespace-pre-wrap">{userOp.userOp.callData}</code>
                                 </div>
                              </div>
                              <div>
                                 <div className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-1">Signature</div>
                                 <div className="bg-gray-800 rounded-lg p-3 overflow-x-auto">
                                    <code className="text-xs font-mono text-gray-400 break-all whitespace-pre-wrap">{userOp.userOp.signature}</code>
                                 </div>
                              </div>
                           </div>
                           <div className="pt-2">
                              <div className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-1">Full JSON Object</div>
                              <div className="bg-gray-100 dark:bg-gray-900 rounded-lg p-3 overflow-x-auto border border-gray-200 dark:border-gray-800">
                                 <pre className="text-xs font-mono text-gray-600 dark:text-gray-300">{JSON.stringify(userOp, null, 2)}</pre>
                              </div>
                           </div>
                        </div>
                     </details>
                  </div>

                </div>
              </motion.div>
            </td>
          </motion.tr>
        )}
      </AnimatePresence>
    </React.Fragment>
  );
};

// ==================== MAIN COMPONENT ====================

export const Details = () => {
  const { hash } = useParams<{ hash: string }>();
  const [data, setData] = useState<TransactionDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    let timeoutId: ReturnType<typeof setTimeout>;

    const fetchData = async (isPolling = false) => {
      if (!isPolling) {
        setLoading(true);
        setError(null);
      }
      
      try {
        const result = await fetchTransactionDetails(hash!);
        if (!isMounted) return;

        setData(result);
        
        // Check if any userOp is pending
        const hasPending = result.userOps.some(op => op.executionStatus === 'PENDING');
        
        if (hasPending) {
          timeoutId = setTimeout(() => fetchData(true), 300);
        }
      } catch (err) {
        if (!isMounted) return;
        const errorMessage = err instanceof Error ? err.message : 'Failed to fetch transaction details';
        
        if (!isPolling) {
          setError(errorMessage);
        } else {
          // If polling fails, retry after a longer delay
          timeoutId = setTimeout(() => fetchData(true), 3000);
        }
        console.error(err);
      } finally {
        if (!isPolling && isMounted) {
          setLoading(false);
        }
      }
    };

    if (hash) {
      fetchData();
    }

    return () => {
      isMounted = false;
      clearTimeout(timeoutId);
    };
  }, [hash]);

  if (loading) {
    return (
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="flex flex-col items-center justify-center py-24"
      >
        <div className="relative w-16 h-16 mb-4">
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
            className="w-full h-full border-4 border-gray-200 dark:border-gray-800 border-t-primary rounded-full"
          />
        </div>
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="flex flex-col items-center"
        >
          <div className="h-6 w-48 bg-gray-200 dark:bg-gray-800 rounded-lg mb-2 animate-pulse"></div>
          <div className="h-4 w-64 bg-gray-100 dark:bg-gray-800 rounded-lg animate-pulse"></div>
        </motion.div>
      </motion.div>
    );
  }

  if (error || !data) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0 }}
        className="flex flex-col items-center justify-center py-24"
      >
        <XCircle className="w-16 h-16 text-red-400 mb-4" />
        <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-2">Transaction Not Found</h2>
        <p className="text-gray-500 dark:text-gray-400 mb-6">{error || 'Unable to load transaction details'}</p>
        <Link 
          to="/" 
          className="inline-flex items-center px-4 py-2 bg-primary text-white rounded-full font-medium hover:bg-primary-hover transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Search
        </Link>
      </motion.div>
    );
  }

  const overallStatus = getOverallStatus(data.userOps);
  const paymentChainInfo = getChainInfo(data.paymentInfo.chainId);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    },
    exit: {
      opacity: 0
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="space-y-6"
    >
      {/* Back Button */}
      <motion.div variants={itemVariants}>
        <Link 
          to="/" 
          className="inline-flex items-center text-xs font-semibold text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors bg-white/70 dark:bg-gray-900/70 backdrop-blur-md px-2.5 sm:px-3 py-1.5 rounded-md border border-gray-100 dark:border-gray-800 hover:border-gray-200 dark:hover:border-gray-700"
        >
          <ArrowLeft className="w-3.5 h-3.5 mr-1 sm:mr-1.5" />
          <span className="hidden sm:inline">Back to Search</span>
          <span className="sm:hidden">Back</span>
        </Link>
      </motion.div>

      {/* Main Card */}
      <motion.div variants={itemVariants} className="bg-white/70 dark:bg-gray-900/70 backdrop-blur-md rounded-xl border border-gray-100 dark:border-gray-800 overflow-hidden">
        {/* Header Section */}
        <div className={`p-4 sm:p-5 md:p-6 pb-4 sm:pb-5 border-b border-gray-100 dark:border-gray-800 ${
          overallStatus === 'MINED_SUCCESS' ? 'bg-emerald-50/30 dark:bg-emerald-900/10' : 
          overallStatus === 'PENDING' ? 'bg-amber-50/30 dark:bg-amber-900/10' : 'bg-red-50/30 dark:bg-red-900/10'
        }`}>
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 sm:gap-6">
            <div className="flex items-start gap-3 sm:gap-4 min-w-0">
              <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-lg flex items-center justify-center shrink-0 ${
                overallStatus === 'MINED_SUCCESS' ? 'bg-emerald-100/50 dark:bg-emerald-900/30' : 
                overallStatus === 'PENDING' ? 'bg-amber-100/50 dark:bg-amber-900/30' : 'bg-red-100/50 dark:bg-red-900/30'
              }`}>
                {overallStatus === 'MINED_SUCCESS' ? (
                  <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-600 dark:text-emerald-400" />
                ) : overallStatus === 'PENDING' ? (
                  <Clock className="w-5 h-5 sm:w-6 sm:h-6 text-amber-600 dark:text-amber-400" />
                ) : (
                  <AlertTriangle className="w-5 h-5 sm:w-6 sm:h-6 text-red-600 dark:text-red-400" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-sm sm:text-base md:text-lg font-bold text-gray-800 dark:text-white tracking-tight font-mono break-all sm:break-normal">{truncateAddress(data.itxHash, 8, 6)}</h2>
                <div className="flex items-center mt-1 gap-2 flex-wrap">
                  <span className="text-[10px] text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wider">
                    Supertransaction Hash
                  </span>
                  <CopyButton text={data.itxHash} />
                </div>
              </div>
            </div>
            
            <div className="flex items-center justify-between sm:justify-end gap-3 sm:gap-4">
              <div className="text-right sm:hidden lg:block">
                <div className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Total Cost</div>
                <div className="text-base sm:text-lg font-bold text-gray-800 dark:text-white">${data.paymentInfo.tokenValue}</div>
              </div>
              <StatusBadge status={overallStatus} />
            </div>
          </div>
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-gray-100/50 dark:divide-gray-800 bg-gray-50 dark:bg-gray-800/30">
          <div className="p-4 sm:p-5">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className={`w-8 h-8 sm:w-9 sm:h-9 rounded-lg flex items-center justify-center shrink-0 ${paymentChainInfo.bgColor}`}>
                <Layers className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${paymentChainInfo.color}`} />
              </div>
              <div className="min-w-0">
                <div className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Payment Chain</div>
                <div className="text-xs sm:text-sm font-bold text-gray-800 dark:text-white truncate">{paymentChainInfo.name}</div>
              </div>
            </div>
          </div>
          
          <div className="p-4 sm:p-5">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-purple-50 dark:bg-purple-900/30 flex items-center justify-center shrink-0">
                <Fuel className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-purple-600 dark:text-purple-400" />
              </div>
              <div className="min-w-0">
                <div className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Gas Fee</div>
                <div className="text-xs sm:text-sm font-bold text-gray-800 dark:text-white">${data.paymentInfo.gasFee}</div>
              </div>
            </div>
          </div>
          
          <div className="p-4 sm:p-5">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-orange-50 dark:bg-orange-900/30 flex items-center justify-center shrink-0">
                <Coins className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-orange-600 dark:text-orange-400" />
              </div>
              <div className="min-w-0">
                <div className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Orchestration Fee</div>
                <div className="text-xs sm:text-sm font-bold text-gray-800 dark:text-white">${data.paymentInfo.orchestrationFee}</div>
              </div>
            </div>
          </div>
          
          <div className="p-4 sm:p-5">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-emerald-50 dark:bg-emerald-900/30 flex items-center justify-center shrink-0">
                <CheckCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div className="min-w-0">
                <div className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Sponsored</div>
                <div className="text-xs sm:text-sm font-bold text-gray-800 dark:text-white">{data.paymentInfo.sponsored ? 'Yes' : 'No'}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Combined Accounts & Node Section */}
        <div className="p-4 sm:p-5 md:p-6 border-t border-gray-100 dark:border-gray-800 bg-white/70 dark:bg-gray-900/70 backdrop-blur-md overflow-hidden">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 sm:gap-6 overflow-x-auto scrollbar-none">
            <AddressDisplay 
              label="Smart Account"
              address={data.paymentInfo.sender} 
              chainId={data.paymentInfo.chainId} 
              smartAccountAddress={data.paymentInfo.sender}
              eoaOwnerAddress={data.paymentInfo.eoa}
              className="shrink-0"
            />
            <AddressDisplay 
              label="EOA Owner"
              address={data.paymentInfo.eoa} 
              chainId={data.paymentInfo.chainId} 
              smartAccountAddress={data.paymentInfo.sender}
              eoaOwnerAddress={data.paymentInfo.eoa}
              className="shrink-0"
            />
            <AddressDisplay 
              label="Executed by Node"
              address={data.node} 
              chainId={data.paymentInfo.chainId}
              smartAccountAddress={data.paymentInfo.sender}
              eoaOwnerAddress={data.paymentInfo.eoa}
              nodeAddress={data.node}
              className="shrink-0"
            />
          </div>
        </div>
      </motion.div>

      {/* Gas Payment UserOp - Separate Card */}
      {data.userOps.length > 0 && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white/70 dark:bg-gray-900/70 backdrop-blur-md rounded-xl border border-gray-100 dark:border-gray-800 overflow-hidden"
        >
          <GasPaymentUserOp 
            userOp={data.userOps[0]}
            smartAccountAddress={data.paymentInfo.sender}
            eoaOwnerAddress={data.paymentInfo.eoa}
            nodeAddress={data.node}
          />
        </motion.div>
      )}

      {/* User Operations */}
      {data.userOps.length > 1 && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white/70 dark:bg-gray-900/70 backdrop-blur-md rounded-xl border border-gray-100 dark:border-gray-800 overflow-hidden"
        >
          <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-gray-800 dark:text-white">User Operations</h3>
              <span className="text-[10px] font-bold text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 px-2.5 py-1 rounded-full border border-gray-200 dark:border-gray-700">
                {data.userOps.length - 1} Operations
              </span>
            </div>
          </div>
          
          <div className="overflow-x-auto -mx-4 sm:mx-0">
            <div className="inline-block min-w-full align-middle">
              <div className="overflow-hidden">
                <table className="min-w-full divide-y divide-gray-100 dark:divide-gray-800">
                  <thead className="bg-gray-50 dark:bg-gray-800/50">
                    <tr>
                      <th scope="col" className="px-3 sm:px-4 md:px-6 py-2 sm:py-3 text-left text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Transaction Hash</th>
                      <th scope="col" className="px-3 sm:px-4 md:px-6 py-2 sm:py-3 text-left text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest hidden sm:table-cell">Mined Time</th>
                      <th scope="col" className="px-3 sm:px-4 md:px-6 py-2 sm:py-3 text-left text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Status</th>
                      <th scope="col" className="px-3 sm:px-4 md:px-6 py-2 sm:py-3 text-left text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest hidden md:table-cell">Chain</th>
                      <th scope="col" className="relative px-3 sm:px-4 md:px-6 py-2 sm:py-3">
                        <span className="sr-only">Expand</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white/70 dark:bg-gray-900/70 divide-y divide-gray-100 dark:divide-gray-800">
                    {data.userOps.slice(1).map((userOp, index) => (
                      <UserOpRow 
                        key={userOp.userOpHash} 
                        userOp={userOp} 
                        index={index + 1} 
                        smartAccountAddress={data.paymentInfo.sender}
                        eoaOwnerAddress={data.paymentInfo.eoa}
                        nodeAddress={data.node}
                      />
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};
