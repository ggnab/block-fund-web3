import React, { useState } from 'react';
import { PlusCircle, Calendar, Image as ImageIcon, CircleDollarSign, Wand2 } from 'lucide-react';
import { WalletAccount } from '../types';
import { ETH_PRICE_USD } from '../data';

interface CreateCampaignFormProps {
  activeAccount: WalletAccount;
  isConnected: boolean;
  onConnectWallet: () => void;
  onSubmit: (data: {
    title: string;
    description: string;
    target: number;
    deadline: number;
    image: string;
  }) => void;
  ethPrice?: number;
}

// Preset cover images with gorgeous Unsplash topics to facilitate fast generation
const PRESET_IMAGES = [
  {
    name: 'Nông nghiệp Công nghệ cao',
    url: 'https://images.unsplash.com/photo-1530595467537-0b5996c41f2d?auto=format&fit=crop&q=80&w=800'
  },
  {
    name: 'Công nghệ Không gian',
    url: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&q=80&w=800'
  },
  {
    name: 'Lập trình & Hacker House',
    url: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&q=80&w=800'
  },
  {
    name: 'Sáng tạo Nghệ thuật Web3',
    url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=800'
  }
];

export default function CreateCampaignForm({
  activeAccount,
  isConnected,
  onConnectWallet,
  onSubmit,
  ethPrice,
}: CreateCampaignFormProps) {
  const priceUSD = ethPrice || ETH_PRICE_USD;
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [target, setTarget] = useState('5.0');
  const [deadlineDate, setDeadlineDate] = useState('');
  const [image, setImage] = useState(PRESET_IMAGES[0].url);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!isConnected) {
      onConnectWallet();
      return;
    }

    if (!title.trim() || !description.trim() || !target.trim() || !deadlineDate || !image.trim()) {
      alert('Vui lòng điền đầy đủ tất cả các trường dữ liệu bắt buộc!');
      return;
    }

    const parsedTarget = parseFloat(target);
    if (isNaN(parsedTarget) || parsedTarget <= 0) {
      alert('Số tiền mục tiêu gọi vốn phải là một khối số lớn hơn 0!');
      return;
    }

    const parsedDeadline = new Date(deadlineDate).getTime();
    if (parsedDeadline <= Date.now()) {
      alert('Thời gian hết hạn phải nằm ở một thời điểm trong tương lai!');
      return;
    }

    onSubmit({
      title,
      description,
      target: parsedTarget,
      deadline: parsedDeadline,
      image,
    });

    // Reset fields except image
    setTitle('');
    setDescription('');
    setTarget('5.0');
    setDeadlineDate('');
  };

  const handleApplyPreset = (url: string) => {
    setImage(url);
  };

  return (
    <div className="bg-[#0d0d12] p-6 sm:p-8 rounded-3xl border border-white/5 shadow-2xl max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div className="space-y-1.5 border-b border-white/5 pb-5">
        <h2 className="text-xl font-bold text-white flex items-center gap-2 font-display">
          <PlusCircle className="w-5.5 h-5.5 text-indigo-400" /> Tạo Chiến Dịch Quyên Góp Mới
        </h2>
        <p className="text-xs text-slate-400">
          Khởi tạo chiến dịch gọi vốn cộng đồng trực tiếp lên Smart Contract của ứng dụng.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Title */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-widest font-display block">Tiêu đề chiến dịch:</label>
          <input
            type="text"
            required
            className="w-full px-4 py-3 bg-white/5 border border-white/10 text-sm text-white rounded-xl focus:outline-none focus:border-indigo-500/50 transition placeholder-slate-500 font-sans"
            placeholder="Ví dụ: Lắp đặt thiết bị điện năng lượng mặt trời..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        {/* Description */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-widest font-display block">Mô tả đầy đủ dự án:</label>
          <textarea
            required
            rows={4}
            className="w-full px-4 py-3 bg-white/5 border border-white/10 text-sm text-white rounded-xl focus:outline-none focus:border-indigo-500/55 transition placeholder-slate-500 font-sans"
            placeholder="Mô tả cụ thể mục tiêu, cách thức triển khai và cách quản lý tài chính minh hoạt cho các nhà đầu tư..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          ></textarea>
        </div>

        {/* Target and Deadline side-by-side */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Target in ETH */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest font-display block">Số tiền mục tiêu (Target ETH):</label>
            <div className="relative">
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                className="w-full pl-4 pr-12 py-3 bg-white/5 border border-white/10 text-sm font-bold text-white rounded-xl focus:outline-none focus:border-indigo-500/50 transition font-mono"
                placeholder="Ví dụ: 10"
                value={target}
                onChange={(e) => setTarget(e.target.value)}
              />
              <span className="absolute right-3.5 top-1/2 transform -translate-y-1/2 font-bold text-xs text-indigo-400 font-mono">
                ETH
              </span>
            </div>
            {/* Conversion dynamic feedback */}
            <div className="text-[10px] text-slate-550 text-slate-400 font-mono flex items-center gap-1 pl-1">
              <CircleDollarSign className="w-3.5 h-3.5 text-indigo-400" />
              Giá trị tương đương: ~ ${(parseFloat(target || '0') * priceUSD).toLocaleString(undefined, { maximumFractionDigits: 2 })} USD
            </div>
          </div>

          {/* Deadline Datepicker */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest font-display block">Ngày hết hạn gọi vốn:</label>
            <div className="relative">
              <input
                type="date"
                required
                className="w-full px-4 py-3 bg-white/5 border border-white/10 text-sm text-white rounded-xl focus:outline-none focus:border-indigo-500/50 transition font-sans scheme-dark [color-scheme:dark]"
                value={deadlineDate}
                onChange={(e) => setDeadlineDate(e.target.value)}
              />
            </div>
            <div className="text-[10px] text-slate-400 flex items-center gap-1 pl-1">
              <Calendar className="w-3.5 h-3.5 text-indigo-400" /> Chuyển đổi timestamp Unix tự động
            </div>
          </div>
        </div>

        {/* Image Input field preset option cards */}
        <div className="space-y-3 pt-1">
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest font-display block">Ảnh Đại Diện Chiến Dịch (URL):</label>
            <div className="relative">
              <input
                type="url"
                required
                className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 text-sm text-white rounded-xl focus:outline-none focus:border-indigo-500/50 transition font-mono placeholder-slate-500"
                placeholder="Nhập liên kết ảnh (.jpg, .png...)..."
                value={image}
                onChange={(e) => setImage(e.target.value)}
              />
              <ImageIcon className="absolute left-3.5 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
            </div>
          </div>

          {/* Preset templates selection */}
          <div className="space-y-2">
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
              <Wand2 className="w-3.5 h-3.5 text-indigo-400" /> Mẫu ảnh có sẵn chất lượng cao (Presets):
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {PRESET_IMAGES.map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => handleApplyPreset(preset.url)}
                  className={`p-1.5 border hover:border-indigo-500/50 rounded-lg text-center bg-white/3 transition duration-155 active:scale-95 flex flex-col items-center gap-1 ${
                    image === preset.url 
                      ? 'border-indigo-500 ring-2 ring-indigo-500/20 bg-indigo-500/5' 
                      : 'border-white/5'
                  }`}
                >
                  <div className="w-full h-11 rounded overflow-hidden bg-[#050507]">
                    <img
                      referrerPolicy="no-referrer"
                      src={preset.url}
                      alt={preset.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span className="text-[9px] font-bold text-slate-400 block line-clamp-1 truncate w-full">{preset.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Form Write Submit Button with web3 indicator */}
        <div className="pt-4 border-t border-white/5">
          {isConnected ? (
            <button
              type="submit"
              className="w-full py-3.5 px-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-extrabold text-xs uppercase tracking-widest rounded-xl shadow-lg shadow-indigo-500/20 cursor-pointer transition active:scale-[0.99]"
            >
              Phát hành chiến dịch lên Chuỗi (createCampaign)
            </button>
          ) : (
            <button
              type="button"
              onClick={onConnectWallet}
              className="w-full py-3.5 px-4 bg-gradient-to-r from-red-650 to-indigo-600 hover:from-red-600 hover:to-indigo-500 text-white font-extrabold text-xs uppercase tracking-widest rounded-xl shadow-lg cursor-pointer transition active:scale-[0.99]"
            >
              Kết nối ví để xuất bản chiến dịch
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
