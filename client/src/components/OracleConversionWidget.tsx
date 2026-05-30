import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { TrendingUp, RefreshCw, CircleDollarSign, Shield, Zap } from 'lucide-react';

interface OracleConversionWidgetProps {
  ethPrice: number;
}

export default function OracleConversionWidget({ ethPrice }: OracleConversionWidgetProps) {
  const [ethInput, setEthInput] = useState<string>('1');
  const [usdInput, setUsdInput] = useState<string>('');
  const [activeInput, setActiveInput] = useState<'eth' | 'usd'>('eth');
  const [prevPrice, setPrevPrice] = useState<number>(ethPrice);
  const [priceTrend, setPriceTrend] = useState<'up' | 'down' | 'flat'>('flat');

  // Update calculation whenever ethPrice dynamic tick occurs
  useEffect(() => {
    if (ethPrice > prevPrice) {
      setPriceTrend('up');
    } else if (ethPrice < prevPrice) {
      setPriceTrend('down');
    } else {
      setPriceTrend('flat');
    }
    setPrevPrice(ethPrice);

    // Auto-update inputs based on the chosen focus
    if (activeInput === 'eth') {
      const ethVal = parseFloat(ethInput);
      if (!isNaN(ethVal)) {
        setUsdInput((ethVal * ethPrice).toFixed(2));
      }
    } else {
      const usdVal = parseFloat(usdInput);
      if (!isNaN(usdVal)) {
        setEthInput((usdVal / ethPrice).toFixed(4));
      }
    }
  }, [ethPrice]);

  const handleEthChange = (val: string) => {
    setEthInput(val);
    setActiveInput('eth');
    const ethVal = parseFloat(val);
    if (!isNaN(ethVal)) {
      setUsdInput((ethVal * ethPrice).toFixed(2));
    } else {
      setUsdInput('');
    }
  };

  const handleUsdChange = (val: string) => {
    setUsdInput(val);
    setActiveInput('usd');
    const usdVal = parseFloat(val);
    if (!isNaN(usdVal)) {
      setEthInput((usdVal / ethPrice).toFixed(4));
    } else {
      setEthInput('');
    }
  };

  return (
    <div className="bg-[#0e0e15] border border-white/5 rounded-3xl p-5 shadow-2xl relative overflow-hidden space-y-4">
      {/* Background radial highlight */}
      <div className="absolute -left-6 -bottom-6 w-24 h-24 bg-emerald-550/5 pointer-events-none rounded-full blur-2xl"></div>

      {/* Widget Header */}
      <div className="flex items-center justify-between border-b border-white/5 pb-2.5">
        <div className="flex items-center gap-1.5">
          <CircleDollarSign className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-bold uppercase tracking-widest text-[#f8fafc] font-mono">
            Tỷ giá Web3 Oracle Realtime
          </span>
        </div>
        <div className="flex items-center gap-1">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span className="text-[9px] text-emerald-400 font-bold uppercase font-mono tracking-wider ml-1">Live</span>
        </div>
      </div>

      {/* Live price show area */}
      <div className="flex flex-col gap-1 py-1 px-3 bg-[#050508] border border-white/3 rounded-2xl relative">
        <div className="text-[10px] uppercase font-bold text-slate-500 flex justify-between">
          <span>Tỷ giá cấp bởi Chainlink Node:</span>
          <span className="flex items-center gap-1 text-slate-400">
            <Shield className="w-3 h-3 text-emerald-400" /> Sepolia Oracle
          </span>
        </div>
        
        <div className="flex items-baseline justify-between mt-1">
          <div className="text-sm font-sans font-bold text-slate-300">
            1 ETH = 
          </div>
          <motion.div 
            key={ethPrice}
            initial={{ scale: 0.96, opacity: 0.8 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            className={`text-xl font-black font-mono tracking-tight flex items-center ${
              priceTrend === 'up' 
                ? 'text-emerald-400' 
                : priceTrend === 'down' 
                ? 'text-rose-400' 
                : 'text-indigo-300'
            }`}
          >
            ${ethPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            <span className="text-[11px] font-bold text-slate-400 ml-1.5">USD</span>
          </motion.div>
        </div>

        {/* Small trend badges */}
        <div className="flex justify-between items-center text-[9px] mt-1.5 pt-1.5 border-t border-white/3 text-slate-500 font-mono">
          <span>Kênh dẫn dữ liệu: Thỏa thuận Oracle</span>
          <span className="flex items-center gap-1">
            <Zap className="w-3 h-3 text-amber-400" /> Phản hồi &lt; 100ms
          </span>
        </div>
      </div>

      {/* Interactive Conversion Box with smooth motions */}
      <div className="space-y-3 pt-1">
        {/* Input ETH */}
        <div className="space-y-1">
          <label className="text-[9px] uppercase font-bold text-slate-500 font-sans tracking-wider block">
            MỆNH GIÁ ETHER (ETH)
          </label>
          <div className="relative">
            <input
              type="number"
              step="any"
              placeholder="0.00"
              value={ethInput}
              onChange={(e) => handleEthChange(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2 font-mono text-xs text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-indigo-400 font-black font-mono">
              ETH
            </span>
          </div>
        </div>

        {/* Dynamic arrows spacer */}
        <div className="flex justify-center items-center h-2 opacity-50">
          <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-slate-800 to-transparent"></div>
        </div>

        {/* Input USD */}
        <div className="space-y-1">
          <label className="text-[9px] uppercase font-bold text-slate-500 font-sans tracking-wider block">
            GIÁ TRỊ QUY ĐỔI (USD)
          </label>
          <div className="relative">
            <input
              type="number"
              step="any"
              placeholder="0.00"
              value={usdInput}
              onChange={(e) => handleUsdChange(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2 font-mono text-xs text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-emerald-400 font-black font-mono">
              USD
            </span>
          </div>
        </div>
      </div>

      {/* Mini locked notification status */}
      <div className="text-[10px] bg-white/2 border border-white/3 rounded-xl p-2.5 text-slate-400 text-center leading-normal font-sans">
        💡 Khi quyên góp hoặc tạo chiến dịch, tỷ giá tại thời điểm thực hiện giao dịch sẽ được ghi nhận trực tiếp vào Smart Contract.
      </div>
    </div>
  );
}
