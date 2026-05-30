import React, { useState, useEffect } from "react";
import {
  Wallet,
  Coins,
  PlusCircle,
  Calendar,
  Compass,
  ChevronDown,
  FileCheck2,
  CheckCircle,
  Layers,
  Sparkles,
  Users,
  RefreshCw,
  AlertCircle,
  Copy,
} from "lucide-react";
import { ethers } from "ethers";
import { WEB3_CONFIG } from "./config/web3";
import {
  createReadContract,
  createWriteContract,
  connectWallet,
} from "./contracts/crowdfunding";
import {
  Campaign,
  WalletAccount,
  BlockchainTx,
  ContractEvent,
  NetworkType,
} from "./types";
import { INITIAL_ACCOUNTS, INITIAL_CAMPAIGNS, ETH_PRICE_USD } from "./data";
import NetworkSwitcher from "./components/NetworkSwitcher";
import MetricCard from "./components/MetricCard";
import CampaignList from "./components/CampaignList";
import CampaignDetail from "./components/CampaignDetail";
import CreateCampaignForm from "./components/CreateCampaignForm";
import EtherscanSimulator from "./components/EtherscanSimulator";
import SolidityTerminal from "./components/SolidityTerminal";
import MetaMaskSimulator from "./components/MetaMaskSimulator";
import OracleConversionWidget from "./components/OracleConversionWidget";

// Helper to formulate simulated hashes
const generateSimTxHash = () => {
  return (
    "0x" +
    Array.from({ length: 64 })
      .map(() => Math.floor(Math.random() * 16).toString(16))
      .join("")
  );
};

export default function App() {
  // --- Persistent States ---
  const [campaigns, setCampaigns] = useState<Campaign[]>(() => {
    const saved = localStorage.getItem("block_fund_campaigns");
    return saved ? JSON.parse(saved) : [];
  });

  const [accounts, setAccounts] = useState<WalletAccount[]>(() => {
    const saved = localStorage.getItem("block_fund_wallets");
    return saved ? JSON.parse(saved) : INITIAL_ACCOUNTS;
  });

  const [transactions, setTransactions] = useState<BlockchainTx[]>(() => {
    const saved = localStorage.getItem("block_fund_transactions");
    return saved ? JSON.parse(saved) : [];
  });

  const [events, setEvents] = useState<ContractEvent[]>(() => {
    const saved = localStorage.getItem("block_fund_events");
    return saved ? JSON.parse(saved) : [];
  });

  const [latestBlock, setLatestBlock] = useState<number>(() => {
    const saved = localStorage.getItem("block_fund_latest_block");
    return saved ? Number(saved) : 19854201;
  });

  // --- Real Web3 & MetaMask Mode States ---
  const [isRealMode, setIsRealMode] = useState<boolean>(() => {
    return localStorage.getItem("block_fund_real_mode") === "true";
  });
  const [realContractAddress, setRealContractAddress] = useState<string>(() => {
    return WEB3_CONFIG.contractAddress;
  });
  const [realAccount, setRealAccount] = useState<string | null>(null);
  const [realBalance, setRealBalance] = useState<string>("0");
  const [realCampaigns, setRealCampaigns] = useState<Campaign[]>([]);
  const [isRealLoading, setIsRealLoading] = useState<boolean>(false);
  const [realError, setRealError] = useState<string | null>(null);

  // --- Oracle dynamic Price states ---
  const [ethPrice, setEthPrice] = useState<number>(ETH_PRICE_USD);

  useEffect(() => {
    const interval = setInterval(() => {
      setEthPrice((prev) => {
        const change = (Math.random() - 0.5) * 3; // soft change of max $1.5
        const next = prev + change;
        if (Math.abs(next - ETH_PRICE_USD) > 60) return prev;
        return Number(next.toFixed(2));
      });
    }, 4500);
    return () => clearInterval(interval);
  }, []);
  
  useEffect(() => {
    const ethereum = (window as any).ethereum;

    if (!ethereum) return;

    const handleAccountsChanged = async (accounts: string[]) => {
      if (accounts.length === 0) {
        setRealAccount(null);
        setRealBalance('0');
        showToast('MetaMask đã ngắt kết nối khỏi ứng dụng.', 'info');
        return;
      }

      const nextAccount = accounts[0];
      setRealAccount(nextAccount);
      try {
        const provider = new ethers.BrowserProvider(ethereum);
        const balanceWei = await provider.getBalance(nextAccount);
        setRealBalance(Number(ethers.formatEther(balanceWei)).toFixed(4));

        showToast(`Đã chuyển sang ví ${nextAccount.slice(0, 6)}...${nextAccount.slice(-4)}`,'success');
        if (isRealMode) {
          await loadRealData();
        }
      }   catch (error) {
        console.error('Không thể cập nhật tài khoản MetaMask:', error);
        showToast('Không thể cập nhật dữ liệu ví mới.', 'error');
      }
    };

    ethereum.on('accountsChanged', handleAccountsChanged);

    return () => {
      ethereum.removeListener('accountsChanged', handleAccountsChanged);
    };
  }, [isRealMode, realContractAddress]);

  // --- Normal UI States ---
  const [selectedAccountIdx, setSelectedAccountIdx] = useState<number>(0);
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [currentNetwork, setCurrentNetwork] = useState<NetworkType>("sepolia");
  const [selectedCampaignId, setSelectedCampaignId] = useState<string | null>(
    null,
  );
  const [activeTab, setActiveTab] = useState<
    "explore" | "create" | "etherscan"
  >("explore");
  const [toastMessage, setToastMessage] = useState<{
    text: string;
    type: "success" | "info" | "error";
  } | null>(null);

  // Selector dropdown
  const [isAccountSelectOpen, setIsAccountSelectOpen] = useState(false);

  // MetaMask overlay controls
  const [isMetaMaskOpen, setIsMetaMaskOpen] = useState(false);
  const [pendingTxData, setPendingTxData] = useState<{
    type: "donate" | "create" | "withdraw" | "refund";
    campaignTitle?: string;
    amount?: number;
    ownerAddress?: string;
    onSuccess: (gasPaid: number) => void;
  } | null>(null);

  // --- Synchronize real mode to localStorage ---
  useEffect(() => {
    localStorage.setItem("block_fund_real_mode", isRealMode.toString());
  }, [isRealMode]);

  useEffect(() => {
    localStorage.setItem("block_fund_real_contract", realContractAddress);
  }, [realContractAddress]);

  // --- Fetch campaigns and account data from real Sepolia contract ---
  const loadRealData = async () => {
    if (!isRealMode) return;

    if (
      !realContractAddress ||
      !/^0x[a-fA-F0-9]{40}$/.test(realContractAddress)
    ) {
      setRealError("Địa chỉ Smart Contract không hợp lệ.");
      return;
    }

    setIsRealLoading(true);
    setRealError(null);

    try {
      const { provider, account } = await connectWallet();

      setRealAccount(account);

      const balanceWei = await provider.getBalance(account);
      setRealBalance(Number(ethers.formatEther(balanceWei)).toFixed(4));

      const contract = createReadContract(provider, realContractAddress);

      const rawCampaigns = await contract.getCampaigns();

      const fetched: Campaign[] = rawCampaigns.map(
        (campaign: any, index: number) => ({
          id: index.toString(),
          owner: campaign.owner,
          title: campaign.title,
          description: campaign.description,
          target: Number(ethers.formatEther(campaign.target)),
          deadline: Number(campaign.deadline) * 1000,
          amountCollected: Number(ethers.formatEther(campaign.amountCollected)),
          image:
            campaign.image ||
            "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09",
          withdrawn: campaign.withdrawn,
          donators: (campaign.donators || []).map(
            (donator: string, donationIndex: number) => ({
              id: `real-don-${index}-${donationIndex}`,
              donator,
              amount: Number(
                ethers.formatEther(campaign.donations[donationIndex]),
              ),
              timestamp: Date.now(),
            }),
          ),
        }),
      );

      setRealCampaigns(fetched);
    } catch (err: any) {
      console.error(err);
      setRealError(
        err?.reason ||
          err?.message ||
          "Không thể đọc dữ liệu từ contract Sepolia.",
      );
    } finally {
      setIsRealLoading(false);
    }
  };

  // Trigger reloading real block data on active mode or input edit
  useEffect(() => {
    if (isRealMode) {
      loadRealData();
    }
  }, [isRealMode, realContractAddress]);
  const handleConnectRealWallet = async () => {
    await loadRealData();
  };

  const activeAccount = accounts[selectedAccountIdx];

  // --- Save to localStorage on state changes ---
  useEffect(() => {
    localStorage.setItem("block_fund_campaigns", JSON.stringify(campaigns));
  }, [campaigns]);

  useEffect(() => {
    localStorage.setItem("block_fund_wallets", JSON.stringify(accounts));
  }, [accounts]);

  useEffect(() => {
    localStorage.setItem(
      "block_fund_transactions",
      JSON.stringify(transactions),
    );
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem("block_fund_events", JSON.stringify(events));
  }, [events]);

  useEffect(() => {
    localStorage.setItem("block_fund_latest_block", latestBlock.toString());
  }, [latestBlock]);

  // Toast handler helper
  const showToast = (
    text: string,
    type: "success" | "info" | "error" = "success",
  ) => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleConnectToggle = () => {
    if (isConnected) {
      setIsConnected(false);
      showToast("Đã dừng kết nối ví điện tử", "info");
    } else {
      // Trigger simple signature connection inside visual simulator
      setIsConnected(true);
      showToast("Kết nối thành công ví MetaMask Sepolia", "success");
    }
  };

  const handleSelectAccount = (idx: number) => {
    setSelectedAccountIdx(idx);
    setIsAccountSelectOpen(false);
    showToast(`Đã chuyển sang tài khoản: ${accounts[idx].label}`, "info");
  };

  const handleDisconnectRealWallet = async () => {
    const ethereum = (window as any).ethereum;

    try {
      if (ethereum) {
        await ethereum.request({
          method: 'wallet_revokePermissions',
          params: [
            {
              eth_accounts: {},
            },
          ],
        });
      }
    } catch (error) {
      console.warn('MetaMask không hỗ trợ hoặc không thể thu hồi quyền tự động:',
        error
      );
    } finally {
      setRealAccount(null);
      setRealBalance('0');
      setSelectedCampaignId(null);

      showToast('Đã đăng xuất ví. Hãy kết nối lại và chọn account MetaMask mong muốn.','info');
    }
  };

  // Safe getter for active selection
  const activeCampaignsList = isRealMode ? realCampaigns : campaigns;

  const selectedCampaign =
    activeCampaignsList.find((c) => c.id === selectedCampaignId) || null;

  // --- Web3 Interactions Handlers via simulated MetaMask Confirmation ---

  const triggerMetaMaskTx = (
    type: "donate" | "create" | "withdraw" | "refund",
    campaignTitle: string,
    amount: number,
    onSuccess: (gasPaid: number) => void,
  ) => {
    if (!isConnected) {
      // Connect first
      setIsConnected(true);
      showToast("Đã kết nối ví điện tử tự động!", "info");
    }

    if (currentNetwork !== "sepolia") {
      showToast(
        "Vui lòng chuyển sang Sepolia Testnet để tiến hành giao dịch!",
        "error",
      );
      setCurrentNetwork("sepolia"); // Switch automatically
      return;
    }

    setPendingTxData({
      type,
      campaignTitle,
      amount,
      onSuccess,
    });
    setIsMetaMaskOpen(true);
  };

  // Formulate core callbacks
  const handleMetaMaskConfirm = (gasPaid: number) => {
    if (!pendingTxData) return;

    // Fire the custom callback
    pendingTxData.onSuccess(gasPaid);

    // Close modal
    setIsMetaMaskOpen(false);
    setPendingTxData(null);
  };

  const handleMetaMaskReject = () => {
    setIsMetaMaskOpen(false);
    setPendingTxData(null);
    showToast(
      "Người dùng từ chối ký giao dịch ví (User rejected transaction)",
      "error",
    );
  };

  // 1. DONATE WRITE CALL MODEL
  const handleDonateToCampaign = async (campaignId: string, amount: number) => {
    if (isRealMode) {
      try {
        const { signerAddress, contract } =
          await createWriteContract(realContractAddress);

        showToast("Xác nhận đóng góp trên MetaMask của bạn...", "info");

        const tx = await contract.donateToCampaign(Number(campaignId), {
          value: ethers.parseEther(amount.toString()),
        });

        showToast(
          "Giao dịch đã được gửi! Đang chờ xác nhận từ blockchain...",
          "info",
        );

        const receipt = await tx.wait();

        const newTx: BlockchainTx = {
          hash: receipt.hash,
          blockNumber: receipt.blockNumber,
          from: signerAddress,
          to: realContractAddress,
          value: amount,
          gasUsed: 0.0005,
          status: "success",
          method: "donateToCampaign",
          timestamp: Date.now(),
        };

        setTransactions((prev) => [newTx, ...prev]);

        const newEvent: ContractEvent = {
          id: `real-event-${Date.now()}`,
          name: "Donated",
          campaignId,
          parameters: {
            campaignId,
            donator: signerAddress,
            amount,
          },
          timestamp: Date.now(),
          blockNumber: receipt.blockNumber,
        };

        setEvents((prev) => [newEvent, ...prev]);

        showToast(
          `Bạn đã quyên góp thành công ${amount} ETH trên Sepolia!`,
          "success",
        );

        await loadRealData();
      } catch (err: any) {
        console.error(err);
        showToast(
          err?.reason ||
            err?.message ||
            "Lỗi khi xử lý quyên góp bằng MetaMask.",
          "error",
        );
      }

      return;
    }

    const campaign = campaigns.find((c) => c.id === campaignId);
    if (!campaign) return;

    triggerMetaMaskTx("donate", campaign.title, amount, (gasPaid) => {
      // Perform balances & target modifications
      const blockNo = latestBlock + 1;
      const txHash = generateSimTxHash();

      // Deduct sender balance
      setAccounts((prev) =>
        prev.map((acc, aIdx) => {
          if (aIdx === selectedAccountIdx) {
            return { ...acc, balance: acc.balance - amount - gasPaid };
          }
          return acc;
        }),
      );

      // Update Campaign object
      setCampaigns((prev) =>
        prev.map((c) => {
          if (c.id === campaignId) {
            const newDonation = {
              id: `don-${Date.now()}`,
              donator: activeAccount.address,
              amount: amount,
              timestamp: Date.now(),
            };
            return {
              ...c,
              amountCollected: c.amountCollected + amount,
              donators: [newDonation, ...c.donators],
            };
          }
          return c;
        }),
      );

      // Appends transactions sheet
      const newTx: BlockchainTx = {
        hash: txHash,
        blockNumber: blockNo,
        from: activeAccount.address,
        to: WEB3_CONFIG.contractAddress,
        value: amount,
        gasUsed: gasPaid,
        status: "success",
        method: "donateToCampaign",
        timestamp: Date.now(),
      };
      setTransactions((prev) => [newTx, ...prev]);

      // Emits block log event
      const newEvent: ContractEvent = {
        id: `event-${Date.now()}`,
        name: "Donated",
        campaignId,
        parameters: {
          campaignId,
          donator: activeAccount.address,
          amount,
        },
        timestamp: Date.now(),
        blockNumber: blockNo,
      };
      setEvents((prev) => [newEvent, ...prev]);

      // Set block height + show details
      setLatestBlock(blockNo);
      showToast(`Ủng hộ thành công ${amount} ETH đến chiến dịch!`, "success");
    });
  };

  // 2. CREATE CAMPAIGN WRITE CALL MODEL
  const handleCreateCampaignSubmit = async (formData: {
    title: string;
    description: string;
    target: number;
    deadline: number;
    image: string;
  }) => {
    if (isRealMode) {
      const anyWindow = window as any;
      const { signerAddress, contract } =
        await createWriteContract(realContractAddress);
      if (!anyWindow.ethereum) {
        showToast(
          "Không tìm thấy MetaMask! Vui lòng mở dApp ở tab mới.",
          "error",
        );
        return;
      }
      try {
        const provider = new ethers.BrowserProvider(anyWindow.ethereum);
        const signer = await provider.getSigner();
        const handleCreateCampaignSubmit = async (formData: {
          title: string;
          description: string;
          target: number;
          deadline: number;
          image: string;
        }) => {
          if (isRealMode) {
            try {
              const { signerAddress, contract } =
                await createWriteContract(realContractAddress);

              const targetWei = ethers.parseEther(formData.target.toString());
              const deadlineSec = Math.floor(formData.deadline / 1000);

              showToast(
                "Xác nhận tạo chiến dịch trên MetaMask của bạn...",
                "info",
              );

              const tx = await contract.createCampaign(
                formData.title,
                formData.description,
                targetWei,
                deadlineSec,
                formData.image,
              );

              showToast(
                "Giao dịch đã được gửi. Đang chờ block xác nhận...",
                "info",
              );

              const receipt = await tx.wait();

              const newTx: BlockchainTx = {
                hash: receipt.hash,
                blockNumber: receipt.blockNumber,
                from: signerAddress,
                to: realContractAddress,
                value: 0,
                gasUsed: 0.0012,
                status: "success",
                method: "createCampaign",
                timestamp: Date.now(),
              };

              setTransactions((prev) => [newTx, ...prev]);

              const newEvent: ContractEvent = {
                id: `real-event-${Date.now()}`,
                name: "CampaignCreated",
                campaignId: "real-created",
                parameters: {
                  owner: signerAddress,
                  title: formData.title,
                  target: formData.target,
                },
                timestamp: Date.now(),
                blockNumber: receipt.blockNumber,
              };

              setEvents((prev) => [newEvent, ...prev]);

              showToast(
                "Chiến dịch đã được tạo thành công trên Sepolia!",
                "success",
              );

              await loadRealData();

              setActiveTab("explore");
              setSelectedCampaignId(null);
            } catch (err: any) {
              console.error(err);
              showToast(
                err?.reason ||
                  err?.message ||
                  "Lỗi khi tạo chiến dịch trên Sepolia.",
                "error",
              );
            }

            return;
          }

          // Giữ nguyên toàn bộ logic simulator hiện tại bên dưới
        };

        showToast("Xác nhận tạo chiến dịch trên MetaMask của bạn...", "info");
        const targetWei = ethers.parseEther(formData.target.toString());
        const deadlineSec = Math.floor(formData.deadline / 1000);

        const tx = await contract.createCampaign(
          formData.title,
          formData.description,
          targetWei,
          deadlineSec,
          formData.image,
        );

        showToast(
          "Giao dịch khởi dựng đã được phát! Đang chờ đào block...",
          "info",
        );
        const receipt = await tx.wait();

        const newTx: BlockchainTx = {
          hash: receipt.hash,
          blockNumber: receipt.blockNumber,
          from: await signer.getAddress(),
          to: realContractAddress,
          value: 0,
          gasUsed: 0.0012,
          status: "success",
          method: "createCampaign",
          timestamp: Date.now(),
        };
        setTransactions((prev) => [newTx, ...prev]);

        const newEvent: ContractEvent = {
          id: `real-event-${Date.now()}`,
          name: "CampaignCreated",
          campaignId: "real-created",
          parameters: {
            id: "real-created",
            owner: await signer.getAddress(),
            title: formData.title,
            target: formData.target,
          },
          timestamp: Date.now(),
          blockNumber: receipt.blockNumber,
        };
        setEvents((prev) => [newEvent, ...prev]);

        showToast(
          "Chiến dịch đã được sinh thành công trên blockchain Sepolia!",
          "success",
        );
        await loadRealData();
        setActiveTab("explore");
        setSelectedCampaignId(null);
      } catch (err: any) {
        console.error(err);
        showToast(
          err?.reason || err?.message || "Lỗi tạo dự án trên ví thật.",
          "error",
        );
      }
      return;
    }

    triggerMetaMaskTx("create", formData.title, 0, (gasPaid) => {
      const blockNo = latestBlock + 1;
      const txHash = generateSimTxHash();
      const newCampaignId = `campaign-${Date.now()}`;

      // Deduct only gas paid
      setAccounts((prev) =>
        prev.map((acc, aIdx) => {
          if (aIdx === selectedAccountIdx) {
            return { ...acc, balance: acc.balance - gasPaid };
          }
          return acc;
        }),
      );

      const newCampaign: Campaign = {
        id: newCampaignId,
        owner: activeAccount.address,
        title: formData.title,
        description: formData.description,
        target: formData.target,
        deadline: formData.deadline,
        image: formData.image,
        amountCollected: 0,
        withdrawn: false,
        donators: [],
      };

      setCampaigns((prev) => [newCampaign, ...prev]);

      // Append Transaction log
      const newTx: BlockchainTx = {
        hash: txHash,
        blockNumber: blockNo,
        from: activeAccount.address,
        to: "0x88Cc9E52F8EB3b6A9741e57C08512Cae31671F5521",
        value: 0,
        gasUsed: gasPaid,
        status: "success",
        method: "createCampaign",
        timestamp: Date.now(),
      };
      setTransactions((prev) => [newTx, ...prev]);

      // Contract event emission
      const newEvent: ContractEvent = {
        id: `event-${Date.now()}`,
        name: "CampaignCreated",
        campaignId: newCampaignId,
        parameters: {
          id: newCampaignId,
          owner: activeAccount.address,
          title: formData.title,
          target: formData.target,
        },
        timestamp: Date.now(),
        blockNumber: blockNo,
      };
      setEvents((prev) => [newEvent, ...prev]);

      setLatestBlock(blockNo);
      showToast("Đã khởi tạo chiến dịch quyên góp mới thành công!", "success");

      // Pivot active tab back to Explorer and focus details on the newly generated campaign
      setActiveTab("explore");
      setSelectedCampaignId(newCampaignId);
    });
  };

  // 3. WITHDRAW WRITE CALL MODEL
  const handleWithdrawFromCampaign = async (campaignId: string) => {
    if (isRealMode) {
      const anyWindow = window as any;
      if (!anyWindow.ethereum) {
        showToast("Không tìm thấy MetaMask!", "error");
        return;
      }
      try {
        const provider = new ethers.BrowserProvider(anyWindow.ethereum);
        const signer = await provider.getSigner();
        const contract = new ethers.Contract(
          realContractAddress,
          ["function withdraw(uint256 _id) public"],
          signer,
        );

        showToast("Xác nhận yêu cầu rút tiền về ví của bạn...", "info");
        const tx = await contract.withdraw(Number(campaignId));
        showToast("Đang chờ xác nhận lệnh rút tiền...", "info");
        const receipt = await tx.wait();

        const newTx: BlockchainTx = {
          hash: receipt.hash,
          blockNumber: receipt.blockNumber,
          from: await signer.getAddress(),
          to: realContractAddress,
          value: 0,
          gasUsed: 0.0006,
          status: "success",
          method: "withdraw",
          timestamp: Date.now(),
        };
        setTransactions((prev) => [newTx, ...prev]);

        showToast(
          "Đã rút quỹ thành công sang ví thực trên Sepolia!",
          "success",
        );
        loadRealData();
      } catch (err: any) {
        console.error(err);
        showToast(
          err?.reason ||
            err?.message ||
            "Lỗi giao dịch rút tiền thực. Hãy chắc chắn bạn là chủ dự án và điều kiện rút đã tối ưu (Hạn chót qua & mục tiêu đạt).",
          "error",
        );
      }
      return;
    }

    const campaign = campaigns.find((c) => c.id === campaignId);
    if (!campaign) return;

    triggerMetaMaskTx("withdraw", campaign.title, 0, (gasPaid) => {
      const blockNo = latestBlock + 1;
      const txHash = generateSimTxHash();
      const fundsCollected = campaign.amountCollected;

      // Transfer funds to owner balance index
      setAccounts((prev) =>
        prev.map((acc, aIdx) => {
          if (acc.address.toLowerCase() === campaign.owner.toLowerCase()) {
            // If active is owner, he gets the funds back minus gas paid
            const isSender = aIdx === selectedAccountIdx;
            const delta = isSender ? fundsCollected - gasPaid : fundsCollected;
            return { ...acc, balance: acc.balance + delta };
          } else if (aIdx === selectedAccountIdx) {
            // sender deducted gas only
            return { ...acc, balance: acc.balance - gasPaid };
          }
          return acc;
        }),
      );

      // Mark as withdrawn
      setCampaigns((prev) =>
        prev.map((c) => {
          if (c.id === campaignId) {
            return { ...c, withdrawn: true };
          }
          return c;
        }),
      );

      // Transaction receipt
      const newTx: BlockchainTx = {
        hash: txHash,
        blockNumber: blockNo,
        from: activeAccount.address,
        to: "0x88Cc9E52F8EB3b6A9741e57C08512Cae31671F5521",
        value: 0,
        gasUsed: gasPaid,
        status: "success",
        method: "withdraw",
        timestamp: Date.now(),
      };
      setTransactions((prev) => [newTx, ...prev]);

      // Emit contract event
      const newEvent: ContractEvent = {
        id: `event-${Date.now()}`,
        name: "Withdrawn",
        campaignId,
        parameters: {
          campaignId,
          owner: campaign.owner,
          amount: fundsCollected,
        },
        timestamp: Date.now(),
        blockNumber: blockNo,
      };
      setEvents((prev) => [newEvent, ...prev]);

      setLatestBlock(blockNo);
      showToast(
        `Rút tiền thành công! ${fundsCollected.toFixed(2)} ETH đã được chuyển vào ví của bạn.`,
        "success",
      );
    });
  };

  // 4. REFUND WRITE CALL MODEL
  const handleRefundFromCampaign = async (campaignId: string) => {
    if (isRealMode) {
      const anyWindow = window as any;
      if (!anyWindow.ethereum) {
        showToast("Không tìm thấy MetaMask!", "error");
        return;
      }
      try {
        const provider = new ethers.BrowserProvider(anyWindow.ethereum);
        const signer = await provider.getSigner();
        const contract = new ethers.Contract(
          realContractAddress,
          ["function refund(uint256 _id) public"],
          signer,
        );

        showToast("Xác nhận rút tiền hoàn trả trên ví của bạn...", "info");
        const tx = await contract.refund(Number(campaignId));
        showToast("Đang chờ xác nhận giao dịch hoàn tiền...", "info");
        const receipt = await tx.wait();

        const newTx: BlockchainTx = {
          hash: receipt.hash,
          blockNumber: receipt.blockNumber,
          from: await signer.getAddress(),
          to: realContractAddress,
          value: 0,
          gasUsed: 0.0006,
          status: "success",
          method: "refund",
          timestamp: Date.now(),
        };
        setTransactions((prev) => [newTx, ...prev]);

        showToast(
          "Yêu cầu lấy tiền hoàn thành công trên mạng Sepolia!",
          "success",
        );
        loadRealData();
      } catch (err: any) {
        console.error(err);
        showToast(
          err?.reason ||
            err?.message ||
            "Lỗi giao dịch lấy tiền hoàn thực. Hãy chắc chắn chiến dịch đã thất bại quá hạn chót.",
          "error",
        );
      }
      return;
    }

    const campaign = campaigns.find((c) => c.id === campaignId);
    if (!campaign) return;

    // Retrieve active contributor's past backing amount
    const pastBackupAmount = campaign.donators
      .filter(
        (d) => d.donator.toLowerCase() === activeAccount.address.toLowerCase(),
      )
      .reduce((sum, curr) => sum + curr.amount, 0);

    if (pastBackupAmount <= 0) {
      showToast(
        "Bạn không sở hữu khoản ủng hộ trước đó tại dự án này!",
        "error",
      );
      return;
    }

    triggerMetaMaskTx("refund", campaign.title, 0, (gasPaid) => {
      const blockNo = latestBlock + 1;
      const txHash = generateSimTxHash();

      // Refund backing amount back to active contributor wallet balance minus gas
      setAccounts((prev) =>
        prev.map((acc, aIdx) => {
          if (aIdx === selectedAccountIdx) {
            return {
              ...acc,
              balance: acc.balance + pastBackupAmount - gasPaid,
            };
          }
          return acc;
        }),
      );

      // Remove contributor's backing from the active campaign details
      setCampaigns((prev) =>
        prev.map((c) => {
          if (c.id === campaignId) {
            return {
              ...c,
              amountCollected: Math.max(
                0,
                c.amountCollected - pastBackupAmount,
              ),
              donators: c.donators.filter(
                (d) =>
                  d.donator.toLowerCase() !==
                  activeAccount.address.toLowerCase(),
              ),
            };
          }
          return c;
        }),
      );

      // Append transaction sheet
      const newTx: BlockchainTx = {
        hash: txHash,
        blockNumber: blockNo,
        from: activeAccount.address,
        to: "0x88Cc9E52F8EB3b6A9741e57C08512Cae31671F5521",
        value: pastBackupAmount,
        gasUsed: gasPaid,
        status: "success",
        method: "refund",
        timestamp: Date.now(),
      };
      setTransactions((prev) => [newTx, ...prev]);

      // Emit event
      const newEvent: ContractEvent = {
        id: `event-${Date.now()}`,
        name: "Refunded",
        campaignId,
        parameters: {
          campaignId,
          donator: activeAccount.address,
          amount: pastBackupAmount,
        },
        timestamp: Date.now(),
        blockNumber: blockNo,
      };
      setEvents((prev) => [newEvent, ...prev]);

      setLatestBlock(blockNo);
      showToast(
        `Yêu cầu hoàn tiền thành công! ${pastBackupAmount.toFixed(2)} ETH đã được gửi lại ví của bạn.`,
        "success",
      );
    });
  };

  // --- Reset Simulator state helper ---
  const handleResetSimulator = () => {
    if (
      window.confirm(
        "Bạn có chắc chắn muốn khôi phục toàn bộ trạng thái Smart Contract gốc?",
      )
    ) {
      localStorage.removeItem("block_fund_campaigns");
      localStorage.removeItem("block_fund_wallets");
      localStorage.removeItem("block_fund_transactions");
      localStorage.removeItem("block_fund_events");
      localStorage.removeItem("block_fund_latest_block");

      setCampaigns([]);
      setAccounts(INITIAL_ACCOUNTS);
      setTransactions([]);
      setEvents([]);
      setLatestBlock(19854201);
      setSelectedCampaignId(null);
      setActiveTab("explore");
      setSelectedAccountIdx(0);
      showToast(
        "Đặt lại mạng thử nghiệm giả lập sạch rỗng thành công!",
        "info",
      );
    }
  };

  // --- Seed Demo data helper ---
  const handleSeedMockData = () => {
    localStorage.setItem(
      "block_fund_campaigns",
      JSON.stringify(INITIAL_CAMPAIGNS),
    );
    setCampaigns(INITIAL_CAMPAIGNS);
    showToast("Đã nạp 4 dự án mẫu kiểm thử thành công!", "success");
  };

  // Calculations for stats
  //const activeCampaignsList = isRealMode ? realCampaigns : campaigns;
  const totalETHCollected = activeCampaignsList.reduce(
    (acc, c) => acc + c.amountCollected,
    0,
  );
  const totalDonatorsLength = activeCampaignsList.reduce(
    (acc, c) => acc + c.donators.length,
    0,
  );

  return (
    <div className="min-h-screen bg-[#050507] text-[#f8fafc] flex flex-col font-sans selection:bg-indigo-500 selection:text-white antialiased">
      {/* Network Switcher Alert Banner if not Sepolia */}
      <NetworkSwitcher
        currentNetwork={currentNetwork}
        onNetworkChange={setCurrentNetwork}
      />

      {/* Floating Alerts notification toast */}
      {toastMessage && (
        <div
          className={`fixed bottom-6 left-6 z-50 p-4 rounded-2xl shadow-2xl border flex items-center gap-3.5 max-w-sm animate-slide-in-bottom ${
            toastMessage.type === "success"
              ? "bg-emerald-950/90 text-emerald-300 border-emerald-500/20 backdrop-blur-md"
              : toastMessage.type === "error"
                ? "bg-rose-950/90 text-rose-300 border-rose-500/20 backdrop-blur-md"
                : "bg-[#0c0c10]/95 text-slate-300 border-white/5 backdrop-blur-md"
          }`}
        >
          <CheckCircle
            className={`w-5 h-5 ${toastMessage.type === "success" ? "text-emerald-400" : "text-amber-400"}`}
          />
          <span className="text-xs font-bold leading-normal">
            {toastMessage.text}
          </span>
        </div>
      )}

      {/* Primary Navigation Header */}
      <header className="bg-[#0c0c10] border-b border-white/5 sticky top-0 z-30 shadow-2xl backdrop-blur-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
          {/* Logo Brand left */}
          <div
            className="flex items-center gap-2.5 cursor-pointer"
            onClick={() => {
              setActiveTab("explore");
              setSelectedCampaignId(null);
            }}
          >
            <div className="w-9.5 h-9.5 rounded-2xl bg-gradient-to-tr from-indigo-550 to-purple-650 bg-gradient-to-r from-indigo-600 to-purple-650 flex items-center justify-center text-white shadow-xl shadow-indigo-500/10">
              <Coins className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <span className="text-base font-black text-white tracking-tight block font-display">
                BlockFund
              </span>
              <span className="text-[9px] text-indigo-400 tracking-widest font-extrabold block -mt-1 uppercase">
                Crowdfunding Web3
              </span>
            </div>
          </div>

          {/* Center quick links */}
          <nav className="hidden md:flex items-center gap-1.5 bg-[#050507] p-1.5 rounded-2xl border border-white/5">
            <button
              onClick={() => {
                setActiveTab("explore");
                setSelectedCampaignId(null);
              }}
              className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-xl transition duration-155 border ${
                activeTab === "explore"
                  ? "bg-white/5 text-white border-white/10 shadow-inner"
                  : "text-slate-400 hover:text-white border-transparent hover:bg-white/3"
              }`}
            >
              <Compass className="w-3.5 h-3.5" /> Khám phá dự án
            </button>
            <button
              onClick={() => {
                setActiveTab("create");
              }}
              className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-xl transition duration-155 border ${
                activeTab === "create"
                  ? "bg-white/5 text-white border-white/10 shadow-inner"
                  : "text-slate-400 hover:text-white border-transparent hover:bg-white/3"
              }`}
            >
              <PlusCircle className="w-3.5 h-3.5" /> Tạo chiến dịch
            </button>
            <button
              onClick={() => {
                setActiveTab("etherscan");
              }}
              className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-xl transition duration-155 border ${
                activeTab === "etherscan"
                  ? "bg-white/5 text-white border-white/10 shadow-inner"
                  : "text-slate-400 hover:text-white border-transparent hover:bg-white/3"
              }`}
            >
              <Layers className="w-3.5 h-3.5" /> Trình quét khối
            </button>
          </nav>

          {/* Right actions: wallet display */}
          <div className="flex items-center gap-3">
            {/* Net Status Badge (Sepolia Testnet only) */}
            <div className="flex items-center gap-1.5 px-3.5 py-2 text-xs bg-indigo-500/5 text-indigo-300 font-extrabold uppercase tracking-wider border border-white/5 rounded-xl select-none">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-450 bg-emerald-500 animate-pulse"></span>
              Sepolia Testnet
            </div>

            {/* Account Profile selector dropdown */}
            {!isRealMode && isConnected && (
              <div className="relative">
                <button
                  onClick={() => setIsAccountSelectOpen(!isAccountSelectOpen)}
                  className="flex items-center gap-2 px-3.5 py-2 bg-white/5 border border-white/5 hover:bg-white/10 text-white rounded-xl text-xs font-bold transition max-w-[200px]"
                >
                  <img
                    referrerPolicy="no-referrer"
                    src={activeAccount.avatar}
                    alt={activeAccount.label}
                    className="w-5.5 h-5.5 rounded-full object-cover border border-indigo-400"
                  />
                  <span className="truncate hidden sm:inline">
                    {activeAccount.label}
                  </span>
                  <ChevronDown className="w-4 h-4 text-slate-400 flex-shrink-0" />
                </button>

                {isAccountSelectOpen && (
                  <div className="absolute right-0 mt-2.5 z-50 w-68 bg-[#0c0c10] border border-white/10 rounded-2xl shadow-2xl p-3 space-y-2 animate-fade-in text-sans">
                    <div className="text-[10px] uppercase font-bold text-slate-500 px-2 mt-1 block">
                      Chọn tài khoản hoạt động:
                    </div>
                    {accounts.map((acc, idx) => (
                      <button
                        key={acc.address}
                        onClick={() => handleSelectAccount(idx)}
                        className={`w-full text-left p-2.5 rounded-xl flex items-center gap-3 transition ${
                          selectedAccountIdx === idx
                            ? "bg-white/5 border border-indigo-505/20 border-indigo-500/25"
                            : "hover:bg-[#050508]/10 hover:bg-white/3"
                        }`}
                      >
                        <img
                          referrerPolicy="no-referrer"
                          src={acc.avatar}
                          alt={acc.label}
                          className="w-8.5 h-8.5 rounded-full object-cover"
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-200 truncate">
                            {acc.label}
                          </div>
                          <div className="text-[10px] text-slate-500 font-mono truncate">
                            {acc.address}
                          </div>
                          <div className="text-[11px] font-extrabold text-[#10b981] font-mono mt-0.5">
                            {acc.balance.toFixed(2)} ETH
                          </div>
                        </div>
                      </button>
                    ))}
                    <div className="pt-2 border-t border-white/5 flex justify-between items-center px-2 text-[10px]">
                      <span className="text-slate-500 text-[10px] uppercase font-bold">
                        TỶ GIÁ ORACLE:
                      </span>
                      <strong className="text-indigo-400 font-mono">
                        ${ethPrice.toLocaleString()} USD
                      </strong>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Connect button visual matching RainbowKit styles */}
            {isRealMode ? (
              realAccount ? (
                <div className="flex items-center gap-2">
                  <button
                    onClick={loadRealData}
                    className="px-4 py-2 bg-gradient-to-r from-emerald-500/10 to-indigo-500/10 text-white font-extrabold text-[11px] rounded-xl shadow-lg border border-indigo-500/30 hover:brightness-110 active:scale-95 transition cursor-pointer flex items-center gap-1.5"
                    title="Tải lại ví MetaMask Sepolia"
                  >
                    <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse"></span>
                    <span className="font-mono text-indigo-300">
                      {realAccount.slice(0, 6)}...{realAccount.slice(-4)}
                    </span>
                    <span className="ml-1 px-2 py-0.5 bg-white/5 rounded-lg text-emerald-400 font-mono text-[9px] font-black">
                      {realBalance} ETH
                    </span>
                  </button>

                  <button
                    onClick={handleDisconnectRealWallet}
                    className="px-3 py-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 font-bold text-[10px] uppercase tracking-wider rounded-xl border border-rose-500/20 active:scale-95 transition cursor-pointer"
                    title="Ngắt kết nối ví khỏi ứng dụng"
                  >
                  Đăng xuất
                </button>
                </div>
              ) : (
                <button
                  onClick={handleConnectRealWallet}
                  className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:brightness-110 font-bold text-xs text-white rounded-xl shadow-lg active:scale-95 transition cursor-pointer"
                >
                  Kết nối MetaMask
                </button>
              )
            ) : isConnected ? (
              <button
                onClick={handleConnectToggle}
                className="px-4 py-2 bg-gradient-to-r from-emerald-500/10 to-indigo-500/10 text-white font-extrabold text-[11px] rounded-xl shadow-lg border border-indigo-550/30 hover:brightness-110 active:scale-95 transition cursor-pointer flex items-center gap-1.5"
                title="Ngắt kết nối ví giả lập"
              >
                <span className="w-1.5 h-1.5 bg-emerald-450 bg-emerald-400 rounded-full animate-pulse"></span>
                <span className="font-mono text-indigo-300">
                  {activeAccount.address.slice(0, 6)}...
                  {activeAccount.address.slice(-4)}
                </span>
                <span className="ml-1 px-2 py-0.5 bg-white/5 rounded-lg text-emerald-400 font-mono text-[9px] font-bold">
                  {activeAccount.balance.toFixed(2)} ETH
                </span>
              </button>
            ) : (
              <button
                onClick={handleConnectToggle}
                className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:brightness-110 font-bold text-xs text-white rounded-xl shadow-lg active:scale-95 transition cursor-pointer"
              >
                Kết nối ví (Connect Wallet)
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Grid container area spacing layout */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Core application logic screen left */}
        <div className="lg:col-span-3 space-y-8">
          {/* BANNER OVERVIEW DOCK */}
          {!selectedCampaignId && activeTab === "explore" && (
            <div className="relative overflow-hidden bg-gradient-to-tr from-[#0c0c10] via-slate-900/40 to-[#0e0a16] p-7 sm:p-9 rounded-3xl text-white shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6 border border-white/5">
              <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-550/5 bg-indigo-500/5 blur-3xl pointer-events-none rounded-full"></div>
              <div className="space-y-3 z-10 max-w-lg text-center md:text-left">
                <span className="text-[10px] px-2.5 py-0.5 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-full font-bold uppercase tracking-widest font-mono">
                  {isRealMode
                    ? "Mạng Thật Sepolia Live"
                    : "Sepolia Node Simulator"}
                </span>
                <h1 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight font-display">
                  {isRealMode
                    ? "Ví Thật & Hợp Đồng Sepolia"
                    : "Tương lai của Quyên góp Web3"}
                </h1>
                <p className="text-sm text-slate-400 leading-relaxed font-sans">
                  {isRealMode
                    ? "Toàn bộ dữ liệu của bạn đang được truy vấn và xác thực trực tiếp trên chuỗi thông qua hợp đồng Crowdfunding"
                    : "Nền tảng ứng dụng phi tập trung (DApp) quản trị quyên góp cộng đồng sử dụng Smart Contract quy trình rút quỹ và hoàn trả tự động, an toàn và minh bạch."}
                </p>
                <div className="pt-2 flex flex-wrap gap-2 justify-center md:justify-start">
                  <span className="text-[10px] font-bold bg-white/5 px-3 py-1 rounded-full font-mono text-indigo-300 border border-white/5">
                    Gas Sepolia: {isRealMode ? "16 Gwei" : "32 Gwei"}
                  </span>
                  <span className="text-[10px] font-bold bg-white/5 px-3 py-1 rounded-full font-mono text-indigo-300 border border-white/5">
                    Oracle: 1 ETH = ${ethPrice.toLocaleString()} USD
                  </span>
                </div>
              </div>

              {/* Graphical element representing node blockchain */}
              <div className="w-28 h-28 opacity-15 absolute right-24 top-2 select-none pointer-events-none hidden lg:block">
                <Sparkles className="w-full h-full text-indigo-400 rotate-12 animate-pulse" />
              </div>

              <div className="flex flex-col gap-2 w-full md:w-auto flex-shrink-0 z-10">
                <button
                  onClick={() => setActiveTab("create")}
                  className="px-5 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:brightness-110 active:scale-95 text-white font-black text-xs uppercase tracking-widest rounded-xl shadow-lg shadow-indigo-500/10 cursor-pointer text-center"
                >
                  Khởi động chiến dịch của bạn
                </button>
              </div>
            </div>
          )}

          {/* INDEX GENERAL INDICATIVE METRICS */}
          {!selectedCampaignId && activeTab === "explore" && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <MetricCard
                title="Tổng số ETH tích luỹ"
                value={`${totalETHCollected.toFixed(4)} ETH`}
                subtitle={`Tương đương ~$${(totalETHCollected * ethPrice).toLocaleString(undefined, { maximumFractionDigits: 1 })} USD`}
                icon={<Coins className="w-6 h-6 text-indigo-400" />}
                colorClass="from-indigo-500/5 to-indigo-600/5 border-indigo-500/10 hover:border-indigo-400/30"
              />
              <MetricCard
                title="Tổng chiến dịch"
                value={activeCampaignsList.length}
                subtitle={`${activeCampaignsList.filter((c) => c.deadline <= Date.now() && c.amountCollected >= c.target).length} chiến dịch thành công`}
                icon={<FileCheck2 className="w-6 h-6 text-indigo-400" />}
                colorClass="from-emerald-500/5 to-emerald-600/5 border-emerald-500/10 hover:border-emerald-400/30"
              />
              <MetricCard
                title="Số mạng lưới Backers"
                value={totalDonatorsLength}
                subtitle="Địa chỉ ví duy nhất đã ghi sổ quyên góp"
                icon={<Users className="w-6 h-6 text-indigo-400" />}
                colorClass="from-amber-500/5 to-amber-600/5 border-amber-500/10 hover:border-amber-400/30"
              />
            </div>
          )}

          {/* TAB DETECTOR PANE */}

          {/* 1. Explore Tab */}
          {activeTab === "explore" && !selectedCampaignId && (
            <div>
              {isRealMode && isRealLoading && (
                <div className="p-12 text-center rounded-3xl bg-[#0d0d12] border border-white/5 flex flex-col items-center justify-center gap-4">
                  <RefreshCw className="w-8 h-8 text-indigo-400 animate-spin" />
                  <p className="text-xs text-slate-400 font-bold font-mono uppercase tracking-widest">
                    Đang kết nối ví và đồng bộ dữ liệu với Sepolia chuỗi thật...
                  </p>
                </div>
              )}
              {isRealMode && realError && (
                <div className="p-8 text-center rounded-3xl bg-rose-955 bg-rose-950/20 text-rose-350 border border-rose-500/20 space-y-3">
                  <div className="w-12 h-12 bg-rose-500/10 rounded-full flex items-center justify-center text-rose-400 mx-auto">
                    <AlertCircle className="w-6 h-6" />
                  </div>
                  <h4 className="text-sm font-black uppercase tracking-wider">
                    Không tìm thấy hoặc Lỗi hợp đồng Sepolia
                  </h4>
                  <p className="text-xs text-slate-400 leading-relaxed max-w-lg mx-auto">
                    {realError}
                  </p>
                  <div className="pt-2 flex justify-center gap-3">
                    <button
                      onClick={loadRealData}
                      className="px-4 py-1.5 bg-rose-500 text-slate-950 text-xs font-black uppercase tracking-wider rounded-lg hover:brightness-110 transition active:scale-95"
                    >
                      Thử kết nối lại
                    </button>
                    <button
                      onClick={() => setIsRealMode(false)}
                      className="px-4 py-1.5 bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-black uppercase tracking-wider rounded-lg transition"
                    >
                      Bật Giả lập Sandbox
                    </button>
                  </div>
                </div>
              )}
              {(!isRealMode || (!isRealLoading && !realError)) && (
                <CampaignList
                  campaigns={activeCampaignsList}
                  onSelectCampaign={(c) => setSelectedCampaignId(c.id)}
                />
              )}
            </div>
          )}

          {/* 2. Detail tab inside explore */}
          {activeTab === "explore" &&
            selectedCampaignId &&
            selectedCampaign && (
              <CampaignDetail
                campaign={selectedCampaign}
                activeAccount={
                  isRealMode
                    ? {
                        address:
                          realAccount ||
                          "0x0000000000000000000000000000000000000000",
                        balance: Number(realBalance),
                        label: "Ví MetaMask Thật",
                        avatar:
                          "https://images.unsplash.com/photo-1621508518174-297eb6cd488d",
                      }
                    : activeAccount
                }
                onBack={() => setSelectedCampaignId(null)}
                onDonate={(amt) =>
                  handleDonateToCampaign(selectedCampaign.id, amt)
                }
                onWithdraw={() =>
                  handleWithdrawFromCampaign(selectedCampaign.id)
                }
                onRefund={() => handleRefundFromCampaign(selectedCampaign.id)}
                ethPrice={ethPrice}
              />
            )}

          {/* 3. Create Campaign Tab */}
          {activeTab === "create" && (
            <CreateCampaignForm
              activeAccount={
                isRealMode
                  ? {
                      address: realAccount || "",
                      balance: Number(realBalance),
                      label: "Ví MetaMask Thật",
                      avatar:
                        "https://images.unsplash.com/photo-1621508518174-297eb6cd488d",
                    }
                  : activeAccount
              }
              isConnected={isRealMode ? !!realAccount : isConnected}
              onConnectWallet={
                isRealMode ? loadRealData : () => setIsConnected(true)
              }
              onSubmit={handleCreateCampaignSubmit}
              ethPrice={ethPrice}
            />
          )}

          {/* 4. Blockchain Transactions Explorer Tab */}
          {activeTab === "etherscan" && (
            <EtherscanSimulator
              transactions={transactions}
              ethPrice={ethPrice}
            />
          )}
        </div>

        {/* Right Pane - Blockchain Sandbox Terminal Console */}
        <div className="lg:col-span-1 space-y-6">
          {/* Live Dynamic ETH/USD Oracle Widget */}
          <OracleConversionWidget ethPrice={ethPrice} />

          <div className="bg-[#0d0d12] text-slate-300 p-5 rounded-3xl border border-white/5 space-y-5 shadow-2xl relative overflow-hidden">
            <div className="absolute -right-4 -top-4 w-20 h-20 bg-indigo-500/5 blur-2xl"></div>

            <div className="flex items-center justify-between border-b border-white/5 pb-3 z-10 relative">
              <h3 className="text-xs font-bold uppercase tracking-widest text-[#f8fafc] flex items-center gap-1.5 font-mono">
                <Layers className="w-4 h-4 text-indigo-400" /> Cấu hình dApp
                Mode
              </h3>
              <div className="flex items-center gap-1.5">
                <span
                  className={`w-1.5 h-1.5 rounded-full ${isRealMode ? "bg-emerald-400" : "bg-amber-400"} animate-pulse`}
                ></span>
                <span
                  className={`text-[9px] font-bold uppercase ${isRealMode ? "text-emerald-400" : "text-amber-400"}`}
                >
                  {isRealMode ? "Mạng Sepolia" : "Sandbox Giả lập"}
                </span>
              </div>
            </div>

            {/* Switch tabs to choose mode */}
            <div className="grid grid-cols-2 gap-1 bg-black/30 p-1 rounded-xl border border-white/5">
              <button
                onClick={() => setIsRealMode(false)}
                className={`py-1.5 text-[10px] uppercase tracking-wider font-extrabold rounded-lg transition ${
                  !isRealMode
                    ? "bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Giả lập Sandbox
              </button>
              <button
                onClick={() => setIsRealMode(true)}
                className={`py-1.5 text-[10px] uppercase tracking-wider font-extrabold rounded-lg transition ${
                  isRealMode
                    ? "bg-gradient-to-r from-emerald-600 to-emerald-700 text-white shadow"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                MetaMask Thật
              </button>
            </div>

            {isRealMode ? (
              // Real mode contents
              <div className="space-y-4 font-sans text-xs">
                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-black text-slate-500 tracking-wider block">
                    Hợp đồng gọi vốn kết nối:
                  </label>
                  <div className="flex items-center gap-2 bg-[#050508] border border-white/10 rounded-xl px-3 py-2.5 font-mono justify-between text-[11px] text-emerald-450 text-emerald-400">
                    <span
                      className="truncate tracking-tight font-semibold"
                      title={realContractAddress}
                    >
                      {realContractAddress.slice(0, 10)}...
                      {realContractAddress.slice(-10)}
                    </span>
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(realContractAddress);
                          showToast("Đã sao chép địa chỉ hợp đồng!", "success");
                        }}
                        title="Sao chép địa chỉ hợp đồng"
                        className="p-1 hover:bg-white/8 text-slate-400 hover:text-white rounded transition"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={loadRealData}
                        title="Đồng bộ lại hợp đồng"
                        className="p-1 hover:bg-white/8 text-slate-400 hover:text-white rounded transition"
                      >
                        <RefreshCw
                          className={`w-3.5 h-3.5 ${isRealLoading ? "animate-spin" : ""}`}
                        />
                      </button>
                    </div>
                  </div>
                  <p className="text-[9.5px] text-slate-500 leading-normal font-sans text-justify">
                    Đây là địa chỉ hợp đồng thông minh{" "}
                    <strong>Crowdfunding</strong> đã triển khai trên mạng
                    Sepolia.
                  </p>
                </div>

                <div className="space-y-2 border-t border-white/5 pt-3">
                  <div className="text-[10px] uppercase font-bold text-slate-500">
                    Trạng thái khối ví thật:
                  </div>
                  <div className="bg-black/30 border border-white/5 p-3 rounded-2xl space-y-2 font-sans">
                    {realAccount ? (
                      <>
                        <div className="flex justify-between items-center text-[10px]">
                          <span className="text-slate-500 font-bold uppercase">
                            Ví MetaMask:
                          </span>
                          <span className="font-mono text-emerald-400 font-bold bg-emerald-500/10 px-1.5 py-0.5 rounded-md">
                            {realAccount.slice(0, 6)}...{realAccount.slice(-4)}
                          </span>
                        </div>
                        <div className="flex justify-between items-center text-[10px]">
                          <span className="text-slate-500 font-bold uppercase">
                            Số dư mạng:
                          </span>
                          <span className="font-mono text-slate-200 font-black">
                            {realBalance} ETH
                          </span>
                        </div>
                      </>
                    ) : (
                      <div className="text-center py-2 space-y-2">
                        <p className="text-[10px] text-slate-400">
                          Chưa được cấp quyền ví MetaMask của bạn.
                        </p>
                        <button
                          onClick={loadRealData}
                          className="px-4 py-1.5 bg-emerald-500/10 hover:bg-emerald-555 hover:bg-emerald-500 text-emerald-300 hover:text-slate-950 border border-emerald-550/20 text-[10px] font-black uppercase rounded-lg transition"
                        >
                          Cấp Quyền MetaMask
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              // Simulator mode contents
              <div className="space-y-3 font-sans text-xs leading-normal text-slate-400 z-10 relative">
                <p>
                  Bảng điều khiển cho phép bạn mô phỏng luồng Web3 của cả hai
                  phía: <strong>Chủ dự án (Project Owners)</strong> và{" "}
                  <strong>Nhà tài trợ (Funders)</strong> một cách đồng bộ.
                </p>

                {/* Reset & Setup mock state */}
                <div className="border border-white/5 p-3.5 rounded-2xl space-y-3 bg-[#050507]">
                  <div className="text-[10px] uppercase font-bold text-slate-500">
                    Khởi tạo Sandbox Chain:
                  </div>
                  <p className="text-[9px] text-slate-500 leading-relaxed font-sans">
                    Hỗ trợ nạp các chiến dịch kiểm thử nhanh hoặc dọn dẹp sạch
                    sẽ hộp lưu trữ.
                  </p>
                  <div className="space-y-2">
                    <button
                      onClick={handleSeedMockData}
                      className="w-full py-2 px-3 bg-gradient-to-r from-indigo-500/10 to-indigo-650/10 hover:bg-indigo-600 text-indigo-300 hover:text-white border border-indigo-500/20 font-mono text-[9px] font-bold uppercase tracking-wider rounded-lg transition text-center cursor-pointer"
                    >
                      Seed Demo (Nạp dự án mẫu)
                    </button>
                    <button
                      onClick={handleResetSimulator}
                      className="w-full py-2 px-3 bg-rose-500/10 hover:bg-rose-500 text-rose-400 hover:text-white border border-rose-500/20 font-mono text-[9px] font-bold uppercase tracking-wider rounded-lg transition text-center cursor-pointer"
                    >
                      Reset Sim Chain (Dọn Sạch)
                    </button>
                  </div>
                </div>

                <div className="text-[10px] border-t border-white/5 pt-3.5 uppercase font-bold text-slate-500 tracking-wider">
                  Địa chỉ ví khuyên dùng:
                </div>

                <div className="space-y-2.5 text-[10px]">
                  <div className="p-3 bg-[#050507] border border-white/5 rounded-2xl hover:border-indigo-500/25 cursor-default transition">
                    <div className="font-bold text-indigo-400 flex items-center gap-1">
                      Chủ dự án (Owner)
                    </div>
                    <div className="font-mono text-[9px] text-slate-500 mt-0.5 select-all">
                      0x71C6BA4d933303c15dDeD47D68a18a5A29063a92
                    </div>
                    <p className="text-[9px] text-slate-650 text-slate-500 mt-1.5 leading-relaxed">
                      Dùng ví này khi thao tác Rút tiền sau khi kết thúc chiến
                      dịch thành công.
                    </p>
                  </div>

                  <div className="p-3 bg-[#050507] border border-white/5 rounded-2xl hover:border-indigo-500/25 cursor-default transition">
                    <div className="font-bold text-emerald-400">
                      Nhà ủng hộ Alpha
                    </div>
                    <div className="font-mono text-[9px] text-slate-500 mt-0.5 select-all">
                      0xF9D2b93C77bA8e390c58A59C20D3289067b8742A
                    </div>
                    <p className="text-[9px] text-slate-650 text-slate-500 mt-1.5 leading-relaxed font-sans">
                      Sử dụng ví này để quyên tặng ETH kiểm thử hoặc nhận tiền
                      hoàn (Refund).
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Solidity Smart Contract Code Viewer Terminal Widget */}
          <SolidityTerminal
            events={events}
            transactions={transactions}
            latestBlock={latestBlock}
          />
        </div>
      </main>

      {/* FOOTER METRICS AND INFRASTRUCTURE DETAILS */}
      <footer className="bg-[#0c0c10] border-t border-white/5 py-8 mt-12 text-xs text-slate-500 font-sans">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center sm:text-left">
            <p>
              © 2026 BlockFund Web3. Biên dịch trên mạng thử nghiệm Sepolia
              Node.
            </p>
            <p className="text-[11px] text-slate-600">
              Liên hệ nhà phát triển:{" "}
              <a
                href="mailto:nbang8502@gmail.com"
                className="text-indigo-400 hover:text-indigo-300 font-semibold underline transition duration-150"
              >
                nbang8502@gmail.com
              </a>
            </p>
            <p className="text-[11px] text-slate-600">
              Xem thêm các dự án đã triển khai tại:{" "}
              <a
                href="https://github.com/ggnab"
                className="text-indigo-400 hover:text-indigo-300 font-semibold underline transition duration-150"
              >
                https://github.com/ggnab
              </a>
            </p>
          </div>
          <div className="flex flex-wrap gap-4 justify-center sm:justify-end">
            <span className="text-[10px] font-mono text-indigo-400 font-bold block bg-indigo-500/5 px-2.5 py-1 rounded-lg border border-indigo-500/10">
              RPC NODE:{" "}
              {isRealMode ? "INFURA/ALCHEMY SEPOLIA" : "SEP-HTTPS-SIM"}
            </span>
            <span className="text-[10px] font-mono text-emerald-400 font-bold block bg-emerald-500/5 px-2.5 py-1 rounded-lg border border-emerald-500/10">
              DEPTH: 3 BLOCK CONFIRMATIONS
            </span>
          </div>
        </div>
      </footer>

      {/* Metamask Wallet signature controller popup simulator modal */}
      <MetaMaskSimulator
        isOpen={isMetaMaskOpen}
        txData={pendingTxData}
        activeAccount={activeAccount}
        onConfirm={handleMetaMaskConfirm}
        onReject={handleMetaMaskReject}
        ethPrice={ethPrice}
      />
    </div>
  );
}
