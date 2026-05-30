import React from 'react';
import { RefreshCw } from 'lucide-react';
import { NetworkType } from '../types';

interface NetworkSwitcherProps {
  currentNetwork: NetworkType;
  onNetworkChange: (network: NetworkType) => void;
}

export default function NetworkSwitcher({ currentNetwork, onNetworkChange }: NetworkSwitcherProps) {
  if (currentNetwork === 'sepolia') return null;

  return (
    <div className="bg-amber-500/10 border-b border-amber-500/20 py-2.5 px-6 sticky top-0 z-40 backdrop-blur-md">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 text-xs text-amber-500">
          <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse shadow-md shadow-amber-500/50"></div>
          <span className="font-sans font-medium">
            Bạn đang hoạt động trên <strong className="font-extrabold uppercase tracking-wider">Mainnet</strong>. Hãy chuyển sang mạng thử nghiệm <strong className="font-extrabold uppercase tracking-wider">Sepolia Testnet</strong> để thực hiện giao dịch miễn phí.
          </span>
        </div>
        <button
          onClick={() => onNetworkChange('sepolia')}
          className="flex items-center gap-1.5 px-4 py-1.5 bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-black text-[11px] uppercase tracking-wider rounded-full active:scale-95 transition hover:brightness-110 shadow-lg shadow-amber-500/10"
        >
          <RefreshCw className="w-3 h-3 animate-spin" /> Chuyển sang Sepolia
        </button>
      </div>
    </div>
  );
}
