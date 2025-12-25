import React, { useState } from 'react';

interface ChainIconProps {
  name: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

const CHAIN_SLUGS: Record<string, string> = {
  ethereum: 'ethereum',
  optimism: 'optimism',
  arbitrum: 'arbitrum',
  'bnb smart chain': 'smartchain',
  bsc: 'smartchain',
  gnosis: 'xdai',
  polygon: 'polygon',
  base: 'base',
  avalanche: 'avalanchec',
  sei: 'sei',
  lisk: 'lisk',
};

const OVERRIDE_ICONS: Record<string, string> = {
  unichain: 'https://assets.coingecko.com/coins/images/32857/standard/unichain.png', // Fallback or finding a real one
  monad: 'https://pbs.twimg.com/profile_images/1569727320073236481/g8VwFvK__400x400.jpg',
  sonic: 'https://pbs.twimg.com/profile_images/1699778280654876672/1_u9tP4p_400x400.jpg',
  'world chain': 'https://worldcoin.org/icons/logo-small.svg',
  hyperevm: 'https://pbs.twimg.com/profile_images/1716854581454659584/8Yc5qLg__400x400.jpg',
  apechain: 'https://assets.coingecko.com/coins/images/29729/standard/apecoin.png',
  katana: 'https://assets.coingecko.com/coins/images/22378/standard/ronin.png',
  plasma: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR_DqDqX-z5x5x5x5x5x5x5x5x5x5x5x5x5&s',
};

// Helper to get icon URL
const getIconUrl = (name: string): string => {
  const normalized = name.toLowerCase().trim();
  
  if (OVERRIDE_ICONS[normalized]) {
    return OVERRIDE_ICONS[normalized];
  }
  
  const slug = CHAIN_SLUGS[normalized] || normalized;
  return `https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/${slug}/info/logo.png`;
};

export const ChainIcon: React.FC<ChainIconProps> = ({ name, size = 'md', className = '' }) => {
  const [error, setError] = useState(false);
  
  const sizeClasses = {
    xs: 'w-3.5 h-3.5',
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8',
  };

  if (error) {
    return (
      <div 
        className={`${sizeClasses[size]} ${className} rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-gray-500 dark:text-gray-400 font-bold text-[0.6rem] uppercase transition-colors`}
        title={name}
      >
        {name.substring(0, 2)}
      </div>
    );
  }

  return (
    <img
      src={getIconUrl(name)}
      alt={name}
      className={`${sizeClasses[size]} ${className} rounded-full object-cover`}
      onError={() => setError(true)}
      title={name}
    />
  );
};

