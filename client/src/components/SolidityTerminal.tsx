import React, { useState } from 'react';
import { Terminal, FileCode, Clock, CheckCircle } from 'lucide-react';
import { ContractEvent, BlockchainTx } from '../types';

interface SolidityTerminalProps {
  events: ContractEvent[];
  transactions: BlockchainTx[];
  latestBlock: number;
}

export default function SolidityTerminal({ events, transactions, latestBlock }: SolidityTerminalProps) {
  const [activeTab, setActiveTab] = useState<'logs' | 'code'>('logs');

  const solidityCode = `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract Crowdfunding {
    struct Campaign {
        address owner;
        string title;
        string description;
        uint256 target;
        uint256 deadline;
        uint256 amountCollected;
        string image;
        address[] donators;
        uint256[] donations;
        bool withdrawn;
    }

    mapping(uint256 => Campaign) public campaigns;
    uint256 public numberOfCampaigns = 0;

    event CampaignCreated(uint256 id, address owner, string title, uint256 target);
    event Donated(uint256 campaignId, address donator, uint256 amount);
    event Withdrawn(uint256 campaignId, address owner, uint255 amount);
    event Refunded(uint256 campaignId, address donator, uint255 amount);

    function createCampaign(
        address _owner, 
        string memory _title, 
        string memory _description, 
        uint256 _target, 
        uint256 _deadline, 
        string memory _image
    ) public returns (uint256) {
        require(_deadline > block.timestamp, "Deadline must be in final future.");
        
        Campaign storage campaign = campaigns[numberOfCampaigns];
        campaign.owner = _owner;
        campaign.title = _title;
        campaign.description = _description;
        campaign.target = _target;
        campaign.deadline = _deadline;
        campaign.image = _image;
        campaign.amountCollected = 0;
        campaign.withdrawn = false;

        emit CampaignCreated(numberOfCampaigns, _owner, _title, _target);
        numberOfCampaigns++;

        return numberOfCampaigns - 1;
    }

    function donateToCampaign(uint256 _id) public payable {
        uint256 amount = msg.value;
        Campaign storage campaign = campaigns[_id];
        require(block.timestamp < campaign.deadline, "Campaign is expired.");
        
        campaign.donators.push(msg.sender);
        campaign.donations.push(amount);
        campaign.amountCollected += amount;

        emit Donated(_id, msg.sender, amount);
    }

    function withdraw(uint256 _id) public {
        Campaign storage campaign = campaigns[_id];
        require(msg.sender == campaign.owner, "Only owner can withdraw.");
        require(block.timestamp > campaign.deadline, "Campaign not ended.");
        require(campaign.amountCollected >= campaign.target, "Target not achieved.");
        require(!campaign.withdrawn, "Already withdrawn.");
        
        campaign.withdrawn = true;
        payable(campaign.owner).transfer(campaign.amountCollected);

        emit Withdrawn(_id, campaign.owner, campaign.amountCollected);
    }
}`;

  return (
    <div className="bg-[#050507] border border-white/5 rounded-3xl overflow-hidden font-mono text-xs flex flex-col h-[520px] shadow-2xl animate-fade-in">
      {/* Tab bar header */}
      <div className="bg-[#08080a] border-b border-white/5 p-3 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setActiveTab('logs')}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-bold transition duration-155 uppercase tracking-wider text-[10px] border ${
              activeTab === 'logs'
                ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/25'
                : 'text-slate-400 hover:text-white border-transparent hover:bg-white/5'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" /> Event Logs ({events.length})
          </button>
          <button
            onClick={() => setActiveTab('code')}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-bold transition duration-155 uppercase tracking-wider text-[10px] border ${
              activeTab === 'code'
                ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/25'
                : 'text-slate-400 hover:text-white border-transparent hover:bg-white/5'
            }`}
          >
            <FileCode className="w-3.5 h-3.5" /> Crowdfunding.sol
          </button>
        </div>
        
        <div className="flex items-center gap-2.5 text-[10px] text-slate-400 font-sans">
          <div className="flex items-center gap-1 bg-white/3 px-2.5 py-1 rounded-xl border border-white/5">
            <Clock className="w-3 h-3 text-indigo-400 animate-pulse" />
            Block: <span className="font-mono text-indigo-300 font-bold">{latestBlock}</span>
          </div>
        </div>
      </div>

      {/* Pane Content */}
      <div className="p-5 flex-1 overflow-y-auto overflow-x-hidden scrollbar-thin scrollbar-thumb-slate-800 bg-[#0d0d12]/40">
        {activeTab === 'code' ? (
          <pre className="text-slate-300 leading-relaxed text-[11px] select-text">
            <code>{solidityCode}</code>
          </pre>
        ) : (
          <div className="space-y-3">
            {events.length === 0 ? (
              <div className="h-44 flex flex-col items-center justify-center text-center text-slate-500 gap-2 font-sans pt-12">
                <Terminal className="w-8 h-8 text-indigo-550 opacity-30 animate-pulse" />
                <span className="font-semibold text-slate-400">Chưa có Event Logs lịch sử nào được kích hoạt.</span>
                <span className="text-[10px] text-slate-550">Thực hiện đóng góp, tạo chiến dịch để theo dõi Node sự kiện dApp.</span>
              </div>
            ) : (
              [...events].reverse().map((evt) => (
                <div key={evt.id} className="p-4.5 bg-[#0d0d12] border border-white/5 rounded-2xl space-y-2 shadow-sm animate-fade-in">
                  <div className="flex items-center justify-between text-[11px] border-b border-white/5 pb-2 mb-1">
                    <span className="text-indigo-400 font-extrabold flex items-center gap-1.5">
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                      event {evt.name}
                    </span>
                    <span className="text-slate-500 text-[10px] font-mono">
                      Block #{evt.blockNumber} • {new Date(evt.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                  
                  <div className="text-[11px] text-slate-300 space-y-1 font-mono leading-relaxed">
                    {evt.name === 'CampaignCreated' && (
                      <>
                        <div>• <span className="text-purple-400">campaignId</span>: <span className="text-amber-405 text-amber-500 font-bold">{evt.parameters.id}</span></div>
                        <div className="truncate">• <span className="text-purple-400">owner</span>: <span className="text-cyan-400 text-[10px]">{evt.parameters.owner}</span></div>
                        <div className="truncate">• <span className="text-purple-400">title</span>: <span className="text-emerald-400">"{evt.parameters.title}"</span></div>
                        <div>• <span className="text-purple-400">targetGoal</span>: <span className="text-amber-400">{evt.parameters.target} ETH</span></div>
                      </>
                    )}
                    {evt.name === 'Donated' && (
                      <>
                        <div>• <span className="text-purple-400">campaignId</span>: <span className="text-amber-405 text-amber-500 font-bold">{evt.parameters.campaignId}</span></div>
                        <div className="truncate">• <span className="text-purple-400">donator</span>: <span className="text-cyan-400 text-[10px]">{evt.parameters.donator}</span></div>
                        <div>• <span className="text-purple-400">amountSent</span>: <span className="text-emerald-400 font-bold">{evt.parameters.amount} ETH</span></div>
                      </>
                    )}
                    {evt.name === 'Withdrawn' && (
                      <>
                        <div>• <span className="text-purple-400">campaignId</span>: <span className="text-amber-405 text-amber-500 font-bold">{evt.parameters.campaignId}</span></div>
                        <div className="truncate">• <span className="text-purple-400">owner</span>: <span className="text-cyan-400 text-[10px]">{evt.parameters.owner}</span></div>
                        <div>• <span className="text-purple-400">amountWithdrawn</span>: <span className="text-emerald-400 font-bold">{evt.parameters.amount} ETH</span></div>
                      </>
                    )}
                    {evt.name === 'Refunded' && (
                      <>
                        <div>• <span className="text-purple-400">campaignId</span>: <span className="text-amber-455 text-amber-500 font-bold">{evt.parameters.campaignId}</span></div>
                        <div className="truncate">• <span className="text-purple-400">donator</span>: <span className="text-cyan-400 text-[10px]">{evt.parameters.donator}</span></div>
                        <div>• <span className="text-purple-400">amountRefunded</span>: <span className="text-emerald-400 font-bold">{evt.parameters.amount} ETH</span></div>
                      </>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
