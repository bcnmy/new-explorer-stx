import React, { useEffect, useState } from 'react';
import { 
  Activity, 
  AlertTriangle, 
  ArrowUpCircle, 
  ChevronDown, 
  ChevronUp, 
  Clock, 
  Server, 
  Database, 
  Cpu, 
  Zap, 
  Layers,
  Coins
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChainIcon } from '../components/ChainIcon';
import type { NetworkHealthResponse, SupportedChain, HealthModule } from '../types';

export const NetworkHealth = () => {
  const [data, setData] = useState<NetworkHealthResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());

  useEffect(() => {
    const fetchData = async () => {
      try {
        const isDev = import.meta.env.DEV;
        const url = isDev ? '/api/biconomy/v1/info' : 'https://network.biconomy.io/v1/info';
        console.log('Fetching network health data from:', url);
        const response = await fetch(url);
        console.log('Response status:', response.status);
        if (!response.ok) {
          throw new Error('Failed to fetch network health data');
        }
        const jsonData = await response.json();
        console.log('Data received:', jsonData);
        setData(jsonData);
      } catch (err) {
        console.error('Error fetching data:', err);
        setError(err instanceof Error ? err.message : 'An unknown error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 30000); // Poll every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const toggleRow = (chainId: string) => {
    const newExpandedRows = new Set(expandedRows);
    if (newExpandedRows.has(chainId)) {
      newExpandedRows.delete(chainId);
    } else {
      newExpandedRows.add(chainId);
    }
    setExpandedRows(newExpandedRows);
  };

  if (loading && !data) {
    return (
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="flex items-center justify-center min-h-[400px]"
      >
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="rounded-full h-8 w-8 border-b-2 border-primary"
        />
      </motion.div>
    );
  }

  if (error) {
    return (
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="flex items-center justify-center min-h-[400px] text-red-500"
      >
        <AlertTriangle className="w-6 h-6 mr-2" />
        {error}
      </motion.div>
    );
  }

  if (!data) return null;

  const totalChains = data.supportedChains.length;
  const healthyChains = data.supportedChains.filter(c => c.healthCheck.status === 'healthy').length;
  const healthPercentage = totalChains > 0 ? (healthyChains / totalChains) * 100 : 0;

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    },
    exit: { opacity: 0 }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  const listContainerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05
      }
    }
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial={false}
      animate="visible"
      className="space-y-6"
    >
      
      {/* Page Header */}
        <div>
          <h2 className="text-base sm:text-lg font-bold text-gray-800 dark:text-white flex items-center gap-2 sm:gap-3 transition-colors">
             <div className="w-7 h-7 sm:w-8 sm:h-8 bg-orange-100 dark:bg-orange-900/30 rounded-lg flex items-center justify-center transition-colors shrink-0">
               <Activity className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-primary" />
             </div>
             Network Status
          </h2>
        </div>
        
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-3">
           <div className={`px-2.5 sm:px-3 py-1.5 rounded-md border flex items-center gap-2 transition-colors ${
             healthyChains === totalChains 
               ? 'bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800' 
               : 'bg-yellow-50 border-yellow-200 dark:bg-yellow-900/20 dark:border-yellow-800'
           }`}>
              <span className={`w-1.5 h-1.5 rounded-full animate-pulse shrink-0 ${
                healthyChains === totalChains ? 'bg-green-500' : 'bg-yellow-500'
              }`}></span>
              <span className={`text-[10px] font-bold uppercase tracking-wider ${
                healthyChains === totalChains ? 'text-green-700 dark:text-green-300' : 'text-yellow-700 dark:text-yellow-300'
              }`}>
                {healthyChains === totalChains ? 'All Systems Operational' : 'Partial Outage'}
              </span>
           </div>
           <div className="text-[10px] font-mono text-gray-400 dark:text-gray-500">
             Last updated: {new Date(data.timestamp).toLocaleTimeString()}
           </div>
        </div>

      {/* Stats Overview */}
      <motion.div variants={containerVariants} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
         <motion.div variants={itemVariants} className="bg-white/70 dark:bg-gray-900/70 backdrop-blur-md p-4 sm:p-5 rounded-lg border border-gray-100/50 dark:border-gray-800 transition-colors">
            <div className="text-[10px] font-bold text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-widest transition-colors">Total Chains</div>
            <div className="text-xl sm:text-2xl font-bold text-gray-800 dark:text-white transition-colors">{totalChains}</div>
            <div className="mt-2 flex items-center text-xs text-gray-400 dark:text-gray-500 font-medium transition-colors">
               <Layers className="w-3 h-3 mr-1 shrink-0" />
               <span className="truncate">Supported Networks</span>
            </div>
         </motion.div>
         <motion.div variants={itemVariants} className="bg-white/70 dark:bg-gray-900/70 backdrop-blur-md p-4 sm:p-5 rounded-lg border border-gray-100/50 dark:border-gray-800 transition-colors">
            <div className="text-[10px] font-bold text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-widest transition-colors">Healthy Chains</div>
            <div className="text-xl sm:text-2xl font-bold text-gray-800 dark:text-white transition-colors">{healthyChains}/{totalChains}</div>
            <div className="mt-2 flex items-center text-xs text-gray-400 dark:text-gray-500 transition-colors">
               <Activity className="w-3 h-3 mr-1 shrink-0" />
               <span className="truncate">Operating Normally</span>
            </div>
         </motion.div>
         <motion.div variants={itemVariants} className="bg-white dark:bg-gray-900 p-4 sm:p-5 rounded-lg border border-gray-100/50 dark:border-gray-800 transition-colors sm:col-span-2 md:col-span-1">
            <div className="text-[10px] font-bold text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-widest transition-colors">System Health</div>
            <div className="text-xl sm:text-2xl font-bold text-gray-800 dark:text-white transition-colors">{healthPercentage.toFixed(2)}%</div>
            <div className="mt-2 sm:mt-3 w-full bg-gray-100 dark:bg-gray-800 rounded-full h-1 overflow-hidden transition-colors">
               <motion.div 
                 initial={{ width: 0 }}
                 animate={{ width: `${healthPercentage}%` }}
                 transition={{ duration: 1, ease: "easeOut", delay: 0.5 }}
                 className={`h-full rounded-full ${healthPercentage === 100 ? 'bg-green-500' : 'bg-yellow-500'}`} 
               ></motion.div>
            </div>
         </motion.div>
      </motion.div>

      {/* Chain List */}
      <motion.div variants={listContainerVariants} className="bg-white/70 dark:bg-gray-900/70 backdrop-blur-md rounded-lg border border-gray-100/50 dark:border-gray-800 overflow-hidden transition-colors">
        <div className="px-4 sm:px-5 md:px-6 py-3 sm:py-4 border-b border-gray-100/50 dark:border-gray-800 flex items-center justify-between transition-colors">
           <h3 className="text-sm font-bold text-gray-800 dark:text-white transition-colors">Active Networks</h3>
           <div className="text-[10px] font-bold text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-800/50 px-2 sm:px-2.5 py-1 rounded-md border border-gray-100/50 dark:border-gray-800 transition-colors shrink-0">{totalChains} Chains</div>
        </div>

        <div className="divide-y divide-gray-50 dark:divide-gray-800 transition-colors">
           {/* Table Header */}
           <div className="grid grid-cols-12 px-4 sm:px-5 md:px-6 py-2 sm:py-3 bg-gray-50 dark:bg-gray-800/30 text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest border-b border-gray-100/50 dark:border-gray-800 transition-colors">
              <div className="col-span-6 sm:col-span-5 md:col-span-4">Network</div>
              <div className="col-span-3 hidden md:block">Last Checked</div>
              <div className="col-span-4 sm:col-span-4 md:col-span-3">Modules</div>
              <div className="col-span-2 sm:col-span-3 md:col-span-2 text-right">Status</div>
           </div>

           {/* Table Rows */}
           {data.supportedChains.map((chain) => {
             const isExpanded = expandedRows.has(chain.chainId);
             const gasTokenData = data.supportedGasTokens.find(t => t.chainId === chain.chainId);
             
             return (
               <React.Fragment key={chain.chainId}>
                 <motion.div 
                   variants={itemVariants}
                   className={`grid grid-cols-12 px-4 sm:px-5 md:px-6 py-3 sm:py-4 items-center hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors cursor-pointer ${isExpanded ? 'bg-gray-50 dark:bg-gray-800/50' : ''}`}
                   onClick={() => toggleRow(chain.chainId)}
                 >
                    <div className="col-span-6 sm:col-span-5 md:col-span-4 flex items-center gap-2 sm:gap-3 min-w-0">
                       <div className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center shrink-0">
                          <ChainIcon name={chain.name} size="lg" />
                       </div>
                       <div className="min-w-0 flex-1">
                          <div className="font-semibold text-xs sm:text-sm text-gray-800 dark:text-gray-200 transition-colors truncate">{chain.name}</div>
                          <div className="text-[10px] text-gray-400 dark:text-gray-500 font-mono transition-colors">ID: {chain.chainId}</div>
                       </div>
                    </div>
                    <div className="col-span-3 hidden md:flex items-center text-xs text-gray-500 dark:text-gray-400 font-mono">
                       <Clock className="w-3 h-3 mr-1.5 opacity-70 shrink-0" />
                       <span className="truncate">{new Date(chain.healthCheck.lastChecked).toLocaleTimeString()}</span>
                    </div>
                    <div className="col-span-4 sm:col-span-4 md:col-span-3 flex items-center gap-1 sm:gap-1.5 flex-wrap min-w-0">
                       {chain.healthCheck.modules.map((module, idx) => (
                         <div 
                           key={idx} 
                           className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full shrink-0 ${
                             module.data.status === 'healthy' ? 'bg-green-500' : 'bg-red-500'
                           }`}
                           title={`${module.type}: ${module.data.status}`}
                         />
                       ))}
                       <span className="text-[10px] text-gray-400 ml-0.5 sm:ml-1 shrink-0">
                         {chain.healthCheck.modules.filter(m => m.data.status === 'healthy').length}/{chain.healthCheck.modules.length}
                       </span>
                    </div>
                   <div className="col-span-2 sm:col-span-3 md:col-span-2 flex justify-end items-center gap-2 sm:gap-3 shrink-0">
                      <StatusBadge status={chain.healthCheck.status} />
                      <motion.div
                        animate={{ rotate: isExpanded ? 180 : 0 }}
                        transition={{ duration: 0.2 }}
                        className="text-gray-400"
                      >
                        <ChevronDown className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      </motion.div>
                   </div>
                 </motion.div>

                 {/* Expanded Content */}
                 <AnimatePresence>
                   {isExpanded && (
                     <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: "easeInOut" }}
                        className="col-span-12 overflow-hidden bg-gray-50 dark:bg-gray-800/20 border-t border-gray-100/50 dark:border-gray-800 transition-colors text-sm"
                     >
                       <div className="px-4 sm:px-5 md:px-6 py-4 sm:py-5 md:py-6">
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 md:gap-6">
                           
                           {/* Health Modules Detail */}
                           <div className="space-y-2 sm:space-y-3">
                             <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2 sm:mb-3 flex items-center gap-2">
                               <Activity className="w-3 h-3 shrink-0" />
                               Module Health
                             </h4>
                             <div className="grid grid-cols-1 gap-2">
                               {chain.healthCheck.modules.map((module, idx) => (
                                 <div key={idx} className="flex items-center justify-between p-2 sm:p-2.5 rounded bg-white/70 dark:bg-gray-900/70 backdrop-blur-md border border-gray-100 dark:border-gray-800">
                                   <div className="flex items-center gap-2 min-w-0">
                                     {getModuleIcon(module.type)}
                                     <span className="capitalize text-xs font-medium text-gray-700 dark:text-gray-300 truncate">{module.type}</span>
                                   </div>
                                   <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                                     {module.type === 'node' && module.data.master?.active && (
                                       <span className="text-[10px] bg-blue-50 dark:bg-blue-900/20 text-blue-600 px-1.5 py-0.5 rounded border border-blue-100 dark:border-blue-900/30 whitespace-nowrap">Master Active</span>
                                     )}
                                     <StatusBadge status={module.data.status} size="xs" />
                                   </div>
                                 </div>
                               ))}
                             </div>
                           </div>

                           {/* Supported Tokens */}
                           {gasTokenData && (
                             <div className="space-y-2 sm:space-y-3">
                               <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2 sm:mb-3 flex items-center gap-2">
                                 <Coins className="w-3 h-3 shrink-0" />
                                 Supported Gas Tokens
                               </h4>
                               <div className="grid grid-cols-1 gap-2 max-h-[250px] sm:max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                                 {gasTokenData.paymentTokens.map((token, idx) => (
                                   <div key={idx} className="flex items-center justify-between p-2 sm:p-2.5 rounded bg-white/70 dark:bg-gray-900/70 backdrop-blur-md border border-gray-100 dark:border-gray-800">
                                     <div className="flex items-center gap-2 min-w-0">
                                       <div className="w-6 h-6 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-[10px] font-bold text-gray-500 shrink-0">
                                         {token.symbol[0]}
                                       </div>
                                       <div className="min-w-0">
                                         <div className="text-xs font-bold text-gray-700 dark:text-gray-300 truncate">{token.symbol}</div>
                                         <div className="text-[10px] text-gray-400 truncate">{token.name}</div>
                                       </div>
                                     </div>
                                     {token.permitEnabled && (
                                       <span className="text-[10px] bg-purple-50 dark:bg-purple-900/20 text-purple-600 px-1.5 py-0.5 rounded border border-purple-100 dark:border-purple-900/30 shrink-0 whitespace-nowrap">Permit</span>
                                     )}
                                   </div>
                                 ))}
                               </div>
                               <div className="mt-2 text-[10px] text-gray-400 flex items-center gap-1">
                                 <Zap className="w-3 h-3 shrink-0" />
                                 <span className="break-words">{gasTokenData.isArbitraryPaymentTokensSupported ? 'Arbitrary payment tokens supported' : 'Only listed tokens supported'}</span>
                               </div>
                             </div>
                           )}

                         </div>
                       </div>
                     </motion.div>
                   )}
                 </AnimatePresence>
               </React.Fragment>
             );
           })}
        </div>
      </motion.div>
    </motion.div>
  );
};

const StatusBadge = ({ status, size = 'sm' }: { status: string, size?: 'xs' | 'sm' }) => {
  const isHealthy = status === 'healthy';
  const sizeClasses = size === 'xs' ? 'px-2 py-0.5 text-[0.6rem]' : 'px-3 py-1 text-[0.65rem]';
  const iconSize = size === 'xs' ? 'w-2 h-2' : 'w-3 h-3'; // Fixed icon size
  
  return (
    <span className={`inline-flex items-center ${sizeClasses} rounded-full font-bold uppercase tracking-wide transition-colors ${
      isHealthy 
        ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 ring-1 ring-inset ring-green-600/20 dark:ring-green-400/20' 
        : 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-300 ring-1 ring-inset ring-yellow-600/20 dark:ring-yellow-400/20'
    }`}>
      {isHealthy ? <span className={`w-1.5 h-1.5 rounded-full bg-green-500 mr-1.5`}></span> : <AlertTriangle className={`${iconSize} mr-1`} />}
      {status}
    </span>
  );
};

const getModuleIcon = (type: string) => {
  switch (type) {
    case 'chain': return <Layers className="w-3 h-3 text-gray-400" />;
    case 'simulator': return <Cpu className="w-3 h-3 text-gray-400" />;
    case 'executor': return <Zap className="w-3 h-3 text-gray-400" />;
    case 'node': return <Server className="w-3 h-3 text-gray-400" />;
    case 'workers': return <Activity className="w-3 h-3 text-gray-400" />;
    case 'redis': return <Database className="w-3 h-3 text-gray-400" />;
    default: return <Activity className="w-3 h-3 text-gray-400" />;
  }
};
