import React, { useState } from 'react';
import { ArrowLeft, Copy, Check, Users, ShieldAlert, Award, TrendingUp, HelpCircle } from 'lucide-react';
import { Campaign, WalletAccount } from '../types';
import { ETH_PRICE_USD } from '../data';

interface CampaignDetailProps {
  campaign: Campaign;
  activeAccount: WalletAccount;
  onBack: () => void;
  onDonate: (amount: number) => void;
  onWithdraw: () => void;
  onRefund: () => void;
  ethPrice?: number;
}

export default function CampaignDetail({
  campaign,
  activeAccount,
  onBack,
  onDonate,
  onWithdraw,
  onRefund,
  ethPrice,
}: CampaignDetailProps) {
  const [donateInput, setDonateInput] = useState<string>('0.5');
  const [copied, setCopied] = useState(false);

  const priceUSD = ethPrice || ETH_PRICE_USD;

  const handleCopyOwner = () => {
    navigator.clipboard.writeText(campaign.owner);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Check state params
  const isExpired = campaign.deadline <= Date.now();
  const isSuccess = campaign.amountCollected >= campaign.target;
  const isActive = !isExpired;
  
  const isOwner = activeAccount.address.toLowerCase() === campaign.owner.toLowerCase();

  // Find user's total past donations to this specific campaign
  const userDonationAmt = campaign.donators
    .filter(d => d.donator.toLowerCase() === activeAccount.address.toLowerCase())
    .reduce((sum, curr) => sum + curr.amount, 0);

  const progressPct = campaign.target > 0 
    ? Math.min((campaign.amountCollected / campaign.target) * 100, 100)
    : 0;

  const handleDonateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(donateInput);
    if (isNaN(amount) || amount <= 0) {
      alert('Vui lòng nhập số lượng ETH hợp lệ lớn hơn 0!');
      return;
    }
    if (amount > activeAccount.balance) {
      alert(`Số dư ví của bạn (${activeAccount.balance} ETH) không đủ để đóng góp ${amount} ETH!`);
      return;
    }
    onDonate(amount);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Back button link */}
      <button
        onClick={onBack}
        className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-300 hover:text-white transition active:scale-95 bg-white/5 px-4 py-2.5 rounded-xl border border-white/5 hover:bg-white/10 shadow-lg"
      >
        <ArrowLeft className="w-4 h-4 text-indigo-400" /> Quay lại danh sách
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left Column - Detailed specifications of campaign */}
        <div className="lg:col-span-2 space-y-6 bg-[#0d0d12] p-6 sm:p-8 rounded-3xl border border-white/5 shadow-2xl">
          {/* Main Hero Header */}
          <div className="space-y-4">
            <div className="h-72 w-full rounded-2xl overflow-hidden bg-[#050507] border border-white/5 relative">
              <img
                referrerPolicy="no-referrer"
                src={campaign.image}
                alt={campaign.title}
                className="w-full h-full object-cover opacity-90"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {isActive ? (
                <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full text-[10px] font-extrabold uppercase tracking-wider backdrop-blur-md">
                  Đang diễn ra (Active)
                </span>
              ) : isSuccess ? (
                <span className="px-3 py-1 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-full text-[10px] font-extrabold uppercase tracking-wider backdrop-blur-md">
                  Thành công (Successful)
                </span>
              ) : (
                <span className="px-3 py-1 bg-rose-500/10 text-rose-400 border border-rose-500/20 rounded-full text-[10px] font-extrabold uppercase tracking-wider backdrop-blur-md">
                  Thất bại (Failed)
                </span>
              )}
              {isOwner && (
                <span className="px-3 py-1 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-full text-[10px] font-extrabold uppercase tracking-wider backdrop-blur-md">
                  Sở hữu của bạn (Owner)
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-white font-display leading-tight tracking-tight">
              {campaign.title}
            </h1>

            {/* Owner Section */}
            <div className="flex items-center gap-3 bg-white/3 p-4 rounded-xl border border-white/5">
              <div className="w-10 h-10 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center font-black text-xs">
                DAO
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-[10px] uppercase font-bold text-slate-500 block">Chủ sở hữu chiến dịch (Owner)</span>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-xs font-mono text-indigo-300 truncate block">
                    {campaign.owner}
                  </span>
                  <button
                    onClick={handleCopyOwner}
                    className="p-1 hover:bg-white/5 text-slate-405 hover:text-white rounded transition"
                    title="Sao chép địa chỉ chủ sở hữu"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-450" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-3 pt-3 border-t border-white/5">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider font-display">Mô tả chi tiết dự án</h3>
            <p className="text-sm text-slate-300 leading-relaxed font-sans whitespace-pre-line">
              {campaign.description}
            </p>
          </div>

          {/* Donators matrix */}
          <div className="space-y-4 pt-4 border-t border-white/5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5 font-display">
                <Users className="w-4 h-4 text-indigo-400" /> Danh sách người ủng hộ (`getDonators`)
              </h3>
              <span className="text-[11px] bg-white/5 border border-white/5 text-indigo-300 px-2.5 py-0.5 rounded-full font-mono font-bold">
                {campaign.donators.length} người đóng góp
              </span>
            </div>

            {campaign.donators.length === 0 ? (
              <div className="text-center py-8 p-4 border border-dashed border-white/10 rounded-2xl text-slate-500 text-xs">
                Chưa có nhà góp vốn nào tham gia chiến dịch này. Hãy trở thành người đầu tiên!
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-white/5 bg-white/2">
                <table className="w-full text-left text-xs text-slate-300 border-collapse">
                  <thead>
                    <tr className="bg-white/3 border-b border-white/5">
                      <th className="p-3 font-semibold text-slate-200">Địa chỉ ví (Address)</th>
                      <th className="p-3 font-semibold text-slate-200">Số lượng quyên góp</th>
                      <th className="p-3 font-semibold text-slate-200 text-right">Thời gian</th>
                    </tr>
                  </thead>
                  <tbody>
                    {campaign.donators.map((don, idx) => (
                      <tr key={don.id} className="border-b border-white/5 hover:bg-white/2 transition duration-205">
                        <td className="p-3 font-mono text-[11px] text-indigo-300 flex items-center gap-1">
                          <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full"></span>
                          {don.donator.slice(0, 10)}...{don.donator.slice(-6)}
                          {don.donator.toLowerCase() === activeAccount.address.toLowerCase() && (
                            <span className="text-[9px] bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-1 py-0.2 rounded font-bold uppercase tracking-wider">Bản thân</span>
                          )}
                        </td>
                        <td className="p-3 font-mono font-bold text-white">
                          {don.amount.toFixed(4)} ETH
                        </td>
                        <td className="p-3 text-right text-slate-500 text-[10px]">
                          {new Date(don.timestamp).toLocaleString('vi-VN')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Right Column - Dynamic Interaction Action Box */}
        <div className="space-y-6">
          <div className="bg-[#0d0d12] p-5 rounded-3xl border border-white/5 shadow-2xl space-y-5 relative overflow-hidden">
            <div className="absolute -right-4 -top-4 w-24 h-24 bg-indigo-500/5 blur-3xl"></div>
            <h3 className="text-xs font-bold text-white uppercase tracking-widest border-b border-white/5 pb-2.5 flex items-center gap-1.5 font-display z-10 relative">
              <TrendingUp className="w-4 h-4 text-indigo-400" /> Tiến độ gọi vốn
            </h3>

            {/* Big Statistics display */}
            <div className="space-y-4 z-10 relative">
              <div>
                <span className="text-xs text-slate-550 font-bold uppercase tracking-widest font-display">Đã quyên góp</span>
                <div className="flex items-baseline gap-1.5 mt-1">
                  <span className="text-3xl font-black text-white font-mono tracking-tight">
                    {campaign.amountCollected.toFixed(2)}
                  </span>
                  <span className="text-base font-bold text-indigo-400">ETH</span>
                </div>
                <div className="text-xs text-slate-400 font-mono mt-0.5">
                  ~ ${(campaign.amountCollected * priceUSD).toLocaleString(undefined, { maximumFractionDigits: 2 })} USD
                </div>
              </div>

              <div>
                <span className="text-xs text-slate-550 font-bold uppercase tracking-widest font-display">Mục tiêu chiến dịch</span>
                <div className="text-lg font-bold text-slate-200 font-mono mt-1">
                  {campaign.target} ETH
                </div>
                <div className="text-xs text-slate-400 font-mono mt-0.5">
                  ~ ${(campaign.target * priceUSD).toLocaleString(undefined, { maximumFractionDigits: 2 })} USD
                </div>
              </div>

              {/* Progress visual */}
              <div className="space-y-1.5 pt-1">
                <div className="flex justify-between text-xs font-sans">
                  <span className="font-semibold text-slate-450">Đạt chỉ tiêu:</span>
                  <span className="font-bold text-indigo-400">{progressPct.toFixed(1)}%</span>
                </div>
                <div className="w-full bg-white/5 h-2.5 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      isSuccess ? 'bg-gradient-to-r from-indigo-505 to-purple-500' : 'bg-emerald-500'
                    }`}
                    style={{ width: `${progressPct}%` }}
                  ></div>
                </div>
              </div>
            </div>

            {/* Dynamic Interactive Box Conditionals */}
            <div className="p-4 rounded-2xl border border-dashed border-white/10 text-sm space-y-4 bg-white/2 z-10 relative border-slate-800">
              
              {/* CONDITION A: Still inside the active duration */}
              {isActive && (
                <form onSubmit={handleDonateSubmit} className="space-y-4">
                  <div className="bg-indigo-500/5 text-indigo-300 p-3 rounded-xl border border-indigo-500/10 text-xs leading-relaxed">
                    Chiến dịch đang <strong>mở quyên đóng</strong>. Nhập số tiền ETH bạn muốn chuyển qua hợp đồng.
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Số lượng ETH muốn đóng góp (Write):</label>
                    <div className="relative">
                      <input
                        type="number"
                        step="0.001"
                        min="0.001"
                        placeholder="Ví dụ: 0.1"
                        className="w-full pr-12 pl-3.5 py-2.5 bg-white/5 border border-white/10 text-white font-bold tracking-wide focus:outline-none focus:border-indigo-500 rounded-xl font-mono text-sm"
                        value={donateInput}
                        onChange={(e) => setDonateInput(e.target.value)}
                      />
                      <span className="absolute right-3.5 top-1/2 transform -translate-y-1/2 font-bold text-xs text-indigo-400 font-mono">
                        ETH
                      </span>
                    </div>
                    {/* Instant conversion math */}
                    <div className="text-[10px] text-slate-500 font-mono pl-1">
                      Giá trị quy đổi: ~ ${(parseFloat(donateInput || '0') * priceUSD).toFixed(2)} USD
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 px-4 bg-gradient-to-r from-indigo-650 to-purple-600 hover:from-indigo-500 hover:to-purple-500 active:scale-[0.98] transition-all text-white font-extrabold text-xs uppercase tracking-widest rounded-xl shadow-lg shadow-indigo-505/10 cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    Ủng hộ ngay (donateToCampaign)
                  </button>
                </form>
              )}

              {/* CONDITION B: Expired & Successful target */}
              {isExpired && isSuccess && (
                <div className="space-y-3 pt-1">
                  <div className="flex gap-2 text-indigo-300 bg-indigo-500/10 p-3 rounded-xl border border-indigo-500/15 text-xs inline-flex w-full">
                    <Award className="w-4 h-4 text-indigo-400 flex-shrink-0 mt-0.5 animate-bounce" />
                    <span>
                      Chiến dịch đã <strong>hết hạn và Đạt chỉ tiêu</strong> thành công!
                    </span>
                  </div>

                  {/* If user is owner: Withdraw action */}
                  {isOwner ? (
                    <div>
                      {!campaign.withdrawn ? (
                        <div className="space-y-2.5">
                          <p className="text-xs text-slate-400 leading-relaxed">
                            Bạn là chủ chiến dịch này. Bạn có thể tiến hành rút toàn bộ ETH quỹ quyên góp về tài khoản ví của mình.
                          </p>
                          <button
                            onClick={onWithdraw}
                            className="w-full py-3 px-4 bg-gradient-to-r from-indigo-600 to-purple-650 hover:from-indigo-500 hover:to-purple-500 active:scale-[0.98] transition text-white font-extrabold text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-indigo-505/10 cursor-pointer"
                          >
                            Rút tiền về ví (withdraw)
                          </button>
                        </div>
                      ) : (
                        <div className="p-3 bg-emerald-500/10 border border-emerald-500/15 text-emerald-400 rounded-xl text-xs font-semibold text-center leading-relaxed">
                          Bạn đã rút toàn bộ quỹ điện tử ({campaign.amountCollected} ETH) về tài khoản ví thành công!
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-center py-2 text-xs text-slate-500 font-sans">
                      Chỉ chủ dự án mới có thể nhấn nút rút tiền quỹ về ví sau khi hoàn tất.
                    </div>
                  )}
                </div>
              )}

              {/* CONDITION C: Expired & Failed target */}
              {isExpired && !isSuccess && (
                <div className="space-y-3.5 pt-1">
                  <div className="flex gap-2 text-rose-350 bg-rose-500/10 p-3 rounded-xl border border-rose-500/15 text-xs inline-flex w-full">
                    <ShieldAlert className="w-4 h-4 text-rose-450 flex-shrink-0 mt-0.5" />
                    <span>
                      Chiến dịch đã <strong>Hết hạn và Chưa đạt chỉ tiêu</strong>. Toàn bộ tiền sẽ được hoàn trả lại cho các nhà đóng góp.
                    </span>
                  </div>

                  {/* If user previously contributed to this failed campaign */}
                  {userDonationAmt > 0 ? (
                    <div className="space-y-3 bg-white/2 p-3.5 rounded-xl border border-white/5">
                      <div className="text-xs text-slate-300 font-sans">
                        Số lượng bạn đóng trước đó:{' '}
                        <strong className="text-white font-mono">{userDonationAmt} ETH</strong>
                      </div>
                      
                      <button
                        onClick={onRefund}
                        className="w-full py-2.5 px-4 bg-gradient-to-r from-rose-600 to-red-650 hover:brightness-110 active:scale-[0.98] transition text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-md text-center cursor-pointer"
                      >
                        Nhận lại tiền hoàn (refund)
                      </button>
                    </div>
                  ) : (
                    <div className="text-center py-2 text-xs text-slate-500 font-sans">
                      Bạn không quyên góp vào chiến dịch này, không hợp lệ để nhận tiền hoàn.
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Quick FAQ info block */}
          <div className="bg-[#0d0d12] p-4.5 border border-white/5 rounded-2xl text-xs space-y-2.5 text-slate-400 shadow-xl">
            <h4 className="font-bold text-slate-200 flex items-center gap-1 font-display">
              <HelpCircle className="w-3.5 h-3.5 text-indigo-400" /> Bản ghi Smart Contract
            </h4>
            <ul className="list-disc pl-4 space-y-1.5 leading-relaxed font-sans">
              <li>Mỗi block cập nhật tạo ra block số mới và thay đổi trực tiếp số dư tài khoản của bạn.</li>
              <li>Thông tin ví và biên lai lịch sử được lưu trữ tại tab <strong>Trình khám phá khối (Etherscan)</strong>.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
