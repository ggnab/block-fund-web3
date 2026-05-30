import React, { useState } from 'react';
import { Search, Calendar, Users, Target, Compass, ChevronRight } from 'lucide-react';
import { Campaign } from '../types';
import { ETH_PRICE_USD } from '../data';

interface CampaignListProps {
  campaigns: Campaign[];
  onSelectCampaign: (campaign: Campaign) => void;
}

export default function CampaignList({ campaigns, onSelectCampaign }: CampaignListProps) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'success' | 'failed'>('all');

  const getCampaignStatus = (campaign: Campaign): 'active' | 'success' | 'failed' => {
    const isExpired = campaign.deadline <= Date.now();
    if (!isExpired) {
      return 'active';
    }
    return campaign.amountCollected >= campaign.target ? 'success' : 'failed';
  };

  const getStatusBadge = (status: 'active' | 'success' | 'failed') => {
    switch (status) {
      case 'active':
        return (
          <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1.5 backdrop-blur-md">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse shadow-md shadow-emerald-500/50"></span>
            Đang diễn ra
          </span>
        );
      case 'success':
        return (
          <span className="px-3 py-1 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-full text-[10px] font-extrabold uppercase tracking-wider backdrop-blur-md">
            Thành công
          </span>
        );
      case 'failed':
        return (
          <span className="px-3 py-1 bg-rose-500/10 text-rose-400 border border-rose-500/20 rounded-full text-[10px] font-extrabold uppercase tracking-wider backdrop-blur-md">
            Thất bại
          </span>
        );
    }
  };

  const getTimeRemaining = (deadline: number) => {
    const diff = deadline - Date.now();
    if (diff <= 0) return 'Đã kết thúc';

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    if (days > 0) return `Còn lại ${days} ngày`;

    const hours = Math.floor(diff / (1000 * 60 * 60));
    return `Còn lại ${hours} giờ`;
  };

  // Filtering list
  const filteredCampaigns = campaigns.filter(c => {
    const matchesSearch = c.title.toLowerCase().includes(search.toLowerCase()) || 
                          c.description.toLowerCase().includes(search.toLowerCase());
    
    const status = getCampaignStatus(c);
    if (filter === 'all') return matchesSearch;
    return matchesSearch && status === filter;
  });

  return (
    <div className="space-y-6">
      {/* Search and Filters Header */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-[#0d0d12] p-4 rounded-2xl border border-white/5 shadow-xl">
        {/* Search input with icons */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
          <input
            type="text"
            className="w-full pl-10 pr-4 py-2 text-sm bg-white/5 border border-white/10 focus:border-indigo-500/50 focus:outline-none rounded-xl transition font-sans text-white placeholder-slate-500"
            placeholder="Tìm kiếm danh sách chiến dịch..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Filters Group */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
          {(['all', 'active', 'success', 'failed'] as const).map((type) => (
            <button
               key={type}
               onClick={() => setFilter(type)}
               className={`px-3.5 py-1.5 text-xs font-bold rounded-xl border transition whitespace-nowrap active:scale-95 ${
                 filter === type
                   ? 'bg-gradient-to-r from-indigo-600 to-purple-600 border-transparent text-white shadow-lg shadow-indigo-500/20'
                   : 'bg-white/5 border-white/5 text-slate-400 hover:bg-white/10 hover:text-white'
               }`}
            >
              {type === 'all' && 'Tất cả'}
              {type === 'active' && 'Đang diễn ra'}
              {type === 'success' && 'Thành công'}
              {type === 'failed' && 'Đã thất bại'}
            </button>
          ))}
        </div>
      </div>

      {/* Campaigns Grid */}
      {filteredCampaigns.length === 0 ? (
        <div className="text-center py-16 bg-[#0d0d12] border border-white/5 rounded-2xl p-6 flex flex-col items-center justify-center gap-2.5">
          <Compass className="w-12 h-12 text-indigo-500 opacity-40 animate-pulse" />
          <h4 className="text-base font-bold text-slate-300">Không tìm thấy chiến dịch nào</h4>
          <p className="text-sm text-slate-500 max-w-sm font-sans">
            Vui lòng thử từ khoá tìm kiếm khác hoặc chuyển giữa các bộ lọc trạng thái.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredCampaigns.map((campaign) => {
            const status = getCampaignStatus(campaign);
            const progressPct = campaign.target > 0 
              ? Math.min((campaign.amountCollected / campaign.target) * 100, 100)
              : 0;

            return (
              <div
                key={campaign.id}
                onClick={() => onSelectCampaign(campaign)}
                className="group flex flex-col bg-[#0d0d12] border border-white/5 rounded-3xl overflow-hidden cursor-pointer hover:border-indigo-500/30 hover:shadow-2xl hover:shadow-indigo-500/5 transition-all duration-300 relative"
              >
                {/* Image Cover */}
                <div className="h-44 w-full relative overflow-hidden bg-[#050507]">
                  <img
                    referrerPolicy="no-referrer"
                    src={campaign.image}
                    alt={campaign.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90 group-hover:opacity-100"
                  />
                  {/* Status Overlay Badge */}
                  <div className="absolute top-4 left-4">
                    {getStatusBadge(status)}
                  </div>
                  {/* Owner Display */}
                  <div className="absolute bottom-4 right-4 px-2.5 py-1 bg-black/60 backdrop-blur-md text-[10px] text-indigo-300 font-mono rounded-md border border-white/5">
                    Host: {campaign.owner.slice(0, 6)}...{campaign.owner.slice(-4)}
                  </div>
                </div>

                {/* Content */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-white group-hover:text-indigo-400 font-display transition leading-snug truncate">
                      {campaign.title}
                    </h3>
                    <p className="text-xs text-slate-400 mt-2 line-clamp-2 leading-relaxed h-8 font-sans">
                      {campaign.description}
                    </p>
                  </div>

                  {/* Progress Section */}
                  <div className="mt-5 space-y-2">
                    <div className="flex justify-between items-end text-xs">
                      <div>
                        <span className="text-slate-500">Đã góp:</span>{' '}
                        <strong className="text-white font-mono">
                          {campaign.amountCollected.toFixed(2)} ETH
                        </strong>
                      </div>
                      <span className="font-bold text-indigo-400 font-mono">
                        {progressPct.toFixed(1)}%
                      </span>
                    </div>

                    {/* Progress Slider Bar */}
                    <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          status === 'success' 
                            ? 'bg-gradient-to-r from-indigo-500 to-purple-500' 
                            : status === 'failed' 
                            ? 'bg-slate-700' 
                            : 'bg-gradient-to-r from-emerald-500 to-indigo-500'
                        }`}
                        style={{ width: `${progressPct}%` }}
                      ></div>
                    </div>

                    {/* Stats strip */}
                    <div className="pt-3 border-t border-white/5 mt-1 grid grid-cols-3 gap-2 text-center">
                      <div className="space-y-0.5">
                        <span className="text-[10px] text-slate-500 flex items-center justify-center gap-1 uppercase tracking-wider font-bold">
                          <Target className="w-3 h-3 text-indigo-400" /> Mục tiêu
                        </span>
                        <div className="text-xs font-bold text-slate-200 font-mono">
                          {campaign.target} ETH
                        </div>
                      </div>
                      <div className="space-y-0.5">
                        <span className="text-[10px] text-slate-500 flex items-center justify-center gap-1 uppercase tracking-wider font-bold">
                          <Users className="w-3 h-3 text-indigo-400" /> Backers
                        </span>
                        <div className="text-xs font-bold text-slate-200 font-mono">
                          {campaign.donators.length}
                        </div>
                      </div>
                      <div className="space-y-0.5">
                        <span className="text-[10px] text-slate-500 flex items-center justify-center gap-1 uppercase tracking-wider font-bold">
                          <Calendar className="w-3 h-3 text-indigo-400" /> Thời gian
                        </span>
                        <div className="text-xs font-bold text-slate-200 truncate">
                          {getTimeRemaining(campaign.deadline)}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Card footer detail slide */}
                <div className="bg-white/2 p-3.5 px-6 border-t border-white/5 flex items-center justify-between text-xs text-indigo-400 font-bold uppercase tracking-wider group-hover:bg-white/5 transition duration-300">
                  <span>Chi tiết hợp đồng & Quyên góp</span>
                  <ChevronRight className="w-4 h-4 transform group-hover:translate-x-1.5 transition" />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
