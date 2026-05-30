import React, { useState, useEffect } from 'react';
import { Shield, Sparkles, Flame, Check, HelpCircle } from 'lucide-react';
import { WalletAccount } from '../types';
import { ETH_PRICE_USD } from '../data';

interface MetaMaskSimulatorProps {
  isOpen: boolean;
  txData: {
    type: 'donate' | 'create' | 'withdraw' | 'refund';
    campaignTitle?: string;
    amount?: number;
    ownerAddress?: string;
  } | null;
  activeAccount: WalletAccount;
  onConfirm: (gasUsed: number) => void;
  onReject: () => void;
  ethPrice?: number;
}

export default function MetaMaskSimulator({
  isOpen,
  txData,
  activeAccount,
  onConfirm,
  onReject,
  ethPrice,
}: MetaMaskSimulatorProps) {
  const priceUSD = ethPrice || ETH_PRICE_USD;
  const [gasPrice, setGasPrice] = useState<number>(32); // gwei
  const [customGasLimit, setCustomGasLimit] = useState<number>(120000);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [txStep, setTxStep] = useState<number>(0); // 0: input, 1: wait sign, 2: wait mine, 3: success
  const [blockConfirmations, setBlockConfirmations] = useState(0);

  useEffect(() => {
    if (isOpen) {
      setIsSubmitting(false);
      setTxStep(0);
      setBlockConfirmations(0);
    }
  }, [isOpen, txData]);

  if (!isOpen || !txData) return null;

  // Estimate gas fee in ETH = gas limit * gas price (gwei) / 1e9
  const calculatedGasETH = (customGasLimit * gasPrice) / 1000000000;
  const targetValueETH = txData.amount || 0;
  const totalETH = targetValueETH + calculatedGasETH;

  const handleConfirm = () => {
    if (activeAccount.balance < totalETH && txData.type === 'donate') {
      alert('Số dư tài khoản ví không đủ để thực hiện giao dịch này!');
      return;
    }
    
    setIsSubmitting(true);
    // Proceed through simulated loading states
    setTxStep(1); // Sign txn

    setTimeout(() => {
      setTxStep(2); // Mining
      
      // Simulate mining confirmations (1 to 3 blocks)
      const interval = setInterval(() => {
        setBlockConfirmations(prev => {
          if (prev >= 3) {
            clearInterval(interval);
            setTxStep(3); // Complete
            setTimeout(() => {
              onConfirm(calculatedGasETH);
            }, 1000);
            return 3;
          }
          return prev + 1;
        });
      }, 700);

    }, 1200);
  };

  const getTxLabel = () => {
    switch (txData.type) {
      case 'donate':
        return 'donateToCampaign(uint256 campaignId)';
      case 'create':
        return 'createCampaign(string title, string description, uint256 target, uint256 deadline)';
      case 'withdraw':
        return 'withdraw(uint256 campaignId)';
      case 'refund':
        return 'refund(uint256 campaignId)';
      default:
        return 'contract_interaction()';
    }
  };

  return (
    <div className="fixed top-6 right-6 z-50 w-96 bg-[#0c0c10] border border-amber-500/25 rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.85)] overflow-hidden font-sans text-slate-200 animate-slide-in">
      {/* Header */}
      <div className="bg-[#060608] p-4.5 border-b border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          {/* Mock MetaMask Fox Icon utilizing elegant styling */}
          <div className="w-8.5 h-8.5 rounded-full bg-gradient-to-tr from-amber-500 to-orange-500 flex items-center justify-center font-bold text-slate-950 text-sm shadow-md animate-pulse">
            🦊
          </div>
          <div>
            <h4 className="text-sm font-black text-white flex items-center gap-1.5 font-display">
              MetaMask Simulator <span className="text-[10px] px-2 py-0.5 bg-amber-500/10 text-amber-500 border border-amber-500/25 rounded-lg font-mono font-bold tracking-wider">Sepolia</span>
            </h4>
            <p className="text-[10px] text-slate-500 font-mono">
              Contract: 0x88Cc9...7601
            </p>
          </div>
        </div>
        <div className="text-[10px] text-amber-400 flex items-center gap-1 font-mono font-black uppercase tracking-wider bg-amber-500/10 px-2.5 py-1 rounded-xl border border-amber-500/25">
          <Sparkles className="w-3 h-3 animate-bounce" /> Mock SDK
        </div>
      </div>

      {txStep === 0 && (
        <div className="p-5 space-y-4">
          {/* Origin info */}
          <div className="p-3 bg-white/3 rounded-xl border border-white/5 text-xs">
            <span className="text-slate-500 uppercase font-bold text-[9px] tracking-wider block">Yêu cầu từ:</span>
            <div className="font-bold text-amber-400 truncate mt-0.5 font-mono">
              https://blockfund.sepolia.dapp
            </div>
          </div>

          {/* Account line */}
          <div className="flex items-center justify-between text-xs bg-white/2 p-3 rounded-xl border border-white/5">
            <span className="text-slate-400">Từ ví (From):</span>
            <div className="text-right">
              <div className="font-bold text-slate-200 truncate w-44">{activeAccount.label}</div>
              <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                {activeAccount.address.slice(0, 6)}...{activeAccount.address.slice(-4)}
              </div>
            </div>
          </div>

          {/* Transaction Action Header */}
          <div className="border border-indigo-500/20 rounded-xl bg-indigo-500/5 p-3.5">
            <div className="text-[10px] text-indigo-400 font-mono font-black uppercase tracking-wider flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5" /> Gọi hàm Contract (Method)
            </div>
            <div className="text-[11px] font-bold mt-1.5 font-mono break-all text-indigo-350 text-indigo-300">
              {getTxLabel()}
            </div>
            {txData.campaignTitle && (
              <div className="text-[11px] text-slate-400 mt-2.5 border-t border-white/5 pt-2.5 truncate leading-none">
                <span className="font-bold text-slate-300">Chiến dịch:</span> {txData.campaignTitle}
              </div>
            )}
          </div>

          {/* Fee Breakdown */}
          <div className="bg-white/2 p-4 rounded-xl border border-white/5 space-y-3">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">Số tiền chuyển (Value):</span>
              <span className="font-bold font-mono text-white">
                {targetValueETH} ETH <span className="text-[10px] text-slate-500">(${(targetValueETH * priceUSD).toFixed(2)})</span>
              </span>
            </div>

            {/* Custom Gas Limits UI */}
            <div className="space-y-2 pt-2 border-t border-white/5">
              <div className="flex justify-between items-center text-xs">
                <span className="flex items-center gap-1 text-slate-400">
                  Giá Gas
                  <HelpCircle
                    className="h-3.5 w-3.5 text-slate-500"
                    aria-label="Đơn vị Gwei quy định đơn giá phí giao dịch"
                  >
                    <title>Đơn vị Gwei quy định đơn giá phí giao dịch</title>
                  </HelpCircle>
                </span>
                <div className="flex items-center gap-2 font-mono">
                  <input
                    type="range"
                    min="15"
                    max="120"
                    value={gasPrice}
                    onChange={(e) => setGasPrice(Number(e.target.value))}
                    className="w-20 accent-amber-550 accent-amber-500"
                  />
                  <span className="text-amber-400 w-12 text-right font-bold text-[11px]">{gasPrice} Gwei</span>
                </div>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400 flex items-center gap-1">
                  Phí Gas ước tính:
                </span>
                <span className="font-mono text-amber-500 flex items-center gap-1 font-bold">
                  <Flame className="w-3 h-3 text-orange-400 animate-pulse" />
                  {calculatedGasETH.toFixed(6)} ETH
                </span>
              </div>
            </div>

            {/* Total summary */}
            <div className="pt-2.5 border-t border-white/5 flex justify-between items-end">
              <span className="text-[10px] font-extrabold text-slate-405 text-slate-405 uppercase tracking-wider pb-0.5">TỔNG CỘNG TRÊN CHUỖI:</span>
              <div className="text-right">
                <div className="font-black font-mono text-base text-amber-405 text-amber-400">
                  {totalETH.toFixed(6)} ETH
                </div>
                <div className="text-[10px] text-slate-500 font-mono mt-0.5 font-bold">
                  ~ ${(totalETH * priceUSD).toFixed(2)} USD
                </div>
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              onClick={onReject}
              className="py-3 px-4 bg-white/5 hover:bg-white/10 active:scale-[0.98] transition border border-white/5 text-[11px] font-bold uppercase tracking-wider rounded-xl text-slate-300"
            >
              Từ chối (Reject)
            </button>
            <button
              onClick={handleConfirm}
              className="py-3 px-4 bg-gradient-to-r from-amber-500 to-orange-500 hover:brightness-110 active:scale-[0.98] transition text-slate-950 font-black text-[11px] uppercase tracking-wider rounded-xl shadow-lg shadow-amber-505/10"
            >
              Xác nhận (Confirm)
            </button>
          </div>
        </div>
      )}

      {/* Steps simulation spinner styles */}
      {txStep > 0 && (
        <div className="p-8 text-center space-y-6">
          {txStep === 1 && (
            <div className="space-y-4 py-4 animate-pulse">
              <div className="w-14 h-14 mx-auto rounded-full border-4 border-amber-500 border-t-transparent animate-spin"></div>
              <div>
                <h5 className="font-bold text-base text-amber-400 font-display">Đang chờ ký ví...</h5>
                <p className="text-xs text-slate-455 text-slate-400 mt-2">
                  Vui lòng phê duyệt khoá mật mã bảo mật trên tiện ích ví giả lập của bạn.
                </p>
              </div>
            </div>
          )}

          {txStep === 2 && (
            <div className="space-y-4 py-2">
              <div className="relative w-16 h-16 mx-auto">
                <div className="absolute inset-0 rounded-full border-4 border-slate-800"></div>
                <div className="absolute inset-0 rounded-full border-4 border-indigo-500 border-t-transparent animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center font-mono text-xs font-bold text-indigo-400">
                  {blockConfirmations}/3
                </div>
              </div>
              <div className="space-y-1">
                <h5 className="font-bold text-base text-indigo-400 font-display">Đang khai thác Block...</h5>
                <p className="text-xs text-slate-400">
                  Giao dịch đang được xác thực an toàn trên Sepolia Testnet
                </p>
                <div className="w-full bg-slate-900 h-1.5 rounded-full mt-4 overflow-hidden relative border border-white/5">
                  <div 
                    className="bg-indigo-555 bg-indigo-550 bg-gradient-to-r from-indigo-500 to-purple-500 h-full rounded-full transition-all duration-500"
                    style={{ width: `${(blockConfirmations / 3) * 100}%` }}
                  ></div>
                </div>
                <p className="text-[9px] text-slate-500 font-mono mt-1 pt-1 break-all">
                  Mã hash: 0x{Array.from({length: 40}).map(() => Math.floor(Math.random()*16).toString(16)).join('').slice(0, 16).toUpperCase()}...
                </p>
              </div>
            </div>
          )}

          {txStep === 3 && (
            <div className="space-y-4 py-4 duration-300 animate-fade-in">
              <div className="w-14 h-14 mx-auto rounded-full bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center text-emerald-400">
                <Check className="w-8 h-8 animate-bounce" />
              </div>
              <div>
                <h5 className="font-bold text-base text-emerald-400 font-display">Thành công!</h5>
                <p className="text-xs text-slate-400 mt-1">
                  Hợp đồng thông minh đã cập nhật trạng thái mới trực tiếp lên mạng lưới!
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
