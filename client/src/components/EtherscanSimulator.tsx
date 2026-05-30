import React, { useState } from 'react';
import { Layers, Search, Hash } from 'lucide-react';
import { BlockchainTx } from '../types';
import { ETH_PRICE_USD } from '../data';

interface EtherscanSimulatorProps {
  transactions: BlockchainTx[];
  ethPrice?: number;
}

export default function EtherscanSimulator({ transactions, ethPrice }: EtherscanSimulatorProps) {
  const priceUSD = ethPrice || ETH_PRICE_USD;
  const [txSearch, setTxSearch] = useState('');
  const [selectedTxHash, setSelectedTxHash] = useState<string | null>(null);

  const filteredTx = transactions.filter(t => 
    t.hash.toLowerCase().includes(txSearch.toLowerCase()) || 
    t.from.toLowerCase().includes(txSearch.toLowerCase()) ||
    t.to.toLowerCase().includes(txSearch.toLowerCase()) ||
    t.method.toLowerCase().includes(txSearch.toLowerCase())
  );

  const selectedTx = transactions.find(t => t.hash === selectedTxHash);

  return (
    <div className="bg-[#0d0d12] rounded-3xl border border-white/5 shadow-2xl overflow-hidden space-y-4 animate-fade-in">
      {/* Etherscan branded bar */}
      <div className="bg-[#08080a] border-b border-white/5 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Layers className="w-5 h-5 text-indigo-450 text-indigo-400" />
          <div>
            <h3 className="text-white text-sm font-extrabold flex items-center gap-1.5 font-display">
              Sepolia Etherscan <span className="text-[9px] px-2 py-0.5 bg-indigo-500/10 text-indigo-400 border border-indigo-500/25 rounded font-bold uppercase tracking-widest font-mono">Explorer Sim</span>
            </h3>
            <p className="text-[10px] text-slate-450 text-slate-400">Trình giám sát mạng thử nghiệm thời gian thực</p>
          </div>
        </div>

        {/* Local Search inside Etherscan */}
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 transform -translate-y-1/2 text-slate-500 w-3.5 h-3.5" />
          <input
            type="text"
            className="w-full sm:w-64 pl-8 pr-3 py-1.5 text-xs bg-white/5 text-white border border-white/10 rounded-xl focus:outline-none focus:border-indigo-500/50"
            placeholder="Tìm theo Hash / Địa chỉ ví..."
            value={txSearch}
            onChange={(e) => setTxSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Grid: Master / Details views */}
      <div className="p-5 pt-1">
        {selectedTx ? (
          /* Transaction Detail Spec sheet */
          <div className="space-y-4 animate-fade-in text-xs text-slate-300">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <button
                onClick={() => setSelectedTxHash(null)}
                className="text-indigo-400 hover:text-white font-bold flex items-center gap-1 border border-white/5 px-3 py-1 rounded-xl bg-white/5 hover:bg-white/10 transition text-[11px] uppercase tracking-wider"
              >
                ← Quay lại danh sách Tx
              </button>
              <span className="font-mono text-slate-500 text-[10px] break-all max-w-[150px] sm:max-w-none">HASH: {selectedTx.hash}</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Box Info left */}
              <div className="space-y-3 bg-white/2 p-4 rounded-xl border border-white/5">
                <div className="flex justify-between items-center py-1 border-b border-dashed border-white/5">
                  <span className="text-slate-400">Trạng thái (Status):</span>
                  <span className="px-2 py-0.5 bg-emerald-555 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded text-[10px] font-bold uppercase tracking-wider">
                    Thành công (Success)
                  </span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-dashed border-white/5">
                  <span className="text-slate-400">Chỉ số Block:</span>
                  <span className="font-mono font-bold text-white">#{selectedTx.blockNumber}</span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-dashed border-white/5">
                  <span className="text-slate-400">Thời gian (Timestamp):</span>
                  <span className="text-slate-300 font-mono">{new Date(selectedTx.timestamp).toLocaleString('vi-VN')}</span>
                </div>
                <div className="flex justify-between items-center py-1">
                  <span className="text-slate-400">Hàm gọi (Method):</span>
                  <span className="font-mono bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded font-bold uppercase tracking-wider">
                    {selectedTx.method}
                  </span>
                </div>
              </div>

              {/* Box Info Right */}
              <div className="space-y-3 bg-white/2 p-4 rounded-xl border border-white/5">
                <div className="flex justify-between items-center py-1 border-b border-dashed border-white/5">
                  <span className="text-slate-400">Từ ví (From):</span>
                  <span className="font-mono text-[11px] truncate w-36 text-right text-indigo-300" title={selectedTx.from}>
                    {selectedTx.from}
                  </span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-dashed border-white/5">
                  <span className="text-slate-400">Đến Contract (To):</span>
                  <span className="font-mono text-[11px] text-cyan-400 truncate w-36 text-right font-medium" title={selectedTx.to}>
                    {selectedTx.to}
                  </span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-dashed border-white/5">
                  <span className="text-slate-400">Giá trị (Amount ETH):</span>
                  <span className="font-mono text-white font-black">
                    {selectedTx.value} ETH <span className="text-slate-500 text-[10px]">(${(selectedTx.value * priceUSD).toFixed(2)})</span>
                  </span>
                </div>
                <div className="flex justify-between items-center py-1">
                  <span className="text-slate-400">Phí Gas tiêu thụ:</span>
                  <span className="font-mono text-amber-400 font-medium">
                    {selectedTx.gasUsed.toFixed(6)} ETH
                  </span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* List of past simulation transactions on client */
          <div className="space-y-3">
            {filteredTx.length === 0 ? (
              <div className="text-center py-12 text-slate-500 text-xs font-sans space-y-1.5">
                <Hash className="w-8 h-8 text-indigo-500 opacity-40 mx-auto animate-pulse" />
                <p>Không có giao dịch nào được tìm thấy trên Block Explorer ảo này.</p>
                <p className="text-[10px] text-slate-405 text-slate-400">Hãy thực hiện đóng góp ETH hoặc kích hoạt tạo chiến dịch!</p>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-white/5 bg-white/2">
                <table className="w-full text-left text-xs text-slate-300 border-collapse">
                  <thead>
                    <tr className="bg-white/3 border-b border-white/5 text-slate-400">
                      <th className="p-3 font-bold uppercase tracking-wider text-[10px]">Tx Hash</th>
                      <th className="p-3 font-bold uppercase tracking-wider text-[10px]">Hàm (Method)</th>
                      <th className="p-3 font-bold uppercase tracking-wider text-[10px]">Block</th>
                      <th className="p-3 font-bold uppercase tracking-wider text-[10px]">Người gửi</th>
                      <th className="p-3 font-bold uppercase tracking-wider text-[10px] text-right">Giá trị (ETH)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...filteredTx].reverse().map((tx) => (
                      <tr
                        key={tx.hash}
                        onClick={() => setSelectedTxHash(tx.hash)}
                        className="border-b border-white/5 hover:bg-white/2 cursor-pointer transition duration-155"
                      >
                        <td className="p-3 font-mono text-indigo-300 hover:underline max-w-[120px] truncate">
                          {tx.hash}
                        </td>
                        <td className="p-3">
                          <span className="font-mono bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider">
                            {tx.method}
                          </span>
                        </td>
                        <td className="p-3 font-mono text-slate-205 text-slate-200 font-medium">
                          #{tx.blockNumber}
                        </td>
                        <td className="p-3 font-mono text-slate-450 text-[10px]">
                          {tx.from.slice(0, 6)}...{tx.from.slice(-4)}
                        </td>
                        <td className="p-3 text-right font-mono font-bold text-white">
                          {tx.value.toFixed(2)} ETH
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
