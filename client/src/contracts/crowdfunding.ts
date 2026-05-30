import { BrowserProvider, Contract, type Eip1193Provider } from 'ethers';
import CrowdfundingABI from './CrowdfundingABI.json';
import { WEB3_CONFIG } from '../config/web3';

declare global {
  interface Window {
    ethereum?: Eip1193Provider;
  }
}

export function validateContractAddress(address: string): boolean {
  return /^0x[a-fA-F0-9]{40}$/.test(address);
}

export function getContractAddress(): string {
  return WEB3_CONFIG.contractAddress;
}

export async function getBrowserProvider(): Promise<BrowserProvider> {
  if (!window.ethereum) {
    throw new Error(
      'Không phát hiện MetaMask. Hãy cài MetaMask và kết nối mạng Sepolia.'
    );
  }

  return new BrowserProvider(window.ethereum);
}

export async function ensureSepoliaNetwork(): Promise<void> {
  if (!window.ethereum) {
    throw new Error('Không phát hiện MetaMask.');
  }

  const provider = new BrowserProvider(window.ethereum);
  const network = await provider.getNetwork();

  if (Number(network.chainId) === WEB3_CONFIG.sepoliaChainId) {
    return;
  }

  try {
    await window.ethereum.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: WEB3_CONFIG.sepoliaChainIdHex }],
    });
  } catch (error: unknown) {
    const switchError = error as { code?: number };

    if (switchError.code === 4902) {
      await window.ethereum.request({
        method: 'wallet_addEthereumChain',
        params: [
          {
            chainId: WEB3_CONFIG.sepoliaChainIdHex,
            chainName: 'Sepolia Testnet',
            rpcUrls: ['https://rpc.sepolia.org'],
            nativeCurrency: {
              name: 'Sepolia Ether',
              symbol: 'ETH',
              decimals: 18,
            },
            blockExplorerUrls: [WEB3_CONFIG.etherscanBaseUrl],
          },
        ],
      });

      return;
    }

    throw error;
  }
}

export async function connectWallet(): Promise<{
  provider: BrowserProvider;
  account: string;
}> {
  const provider = await getBrowserProvider();

  await ensureSepoliaNetwork();

  const accounts = await provider.send('eth_requestAccounts', []);

  if (!accounts.length) {
    throw new Error('Không có tài khoản MetaMask nào được kết nối.');
  }

  return {
    provider,
    account: accounts[0],
  };
}

export function createReadContract(
  provider: BrowserProvider,
  contractAddress: string = WEB3_CONFIG.contractAddress
): Contract {
  if (!validateContractAddress(contractAddress)) {
    throw new Error('Địa chỉ smart contract không hợp lệ.');
  }

  return new Contract(
    contractAddress,
    CrowdfundingABI,
    provider
  );
}

export async function createWriteContract(
  contractAddress: string = WEB3_CONFIG.contractAddress
): Promise<{
  provider: BrowserProvider;
  signerAddress: string;
  contract: Contract;
}> {
  if (!validateContractAddress(contractAddress)) {
    throw new Error('Địa chỉ smart contract không hợp lệ.');
  }

  const { provider, account } = await connectWallet();
  const signer = await provider.getSigner();

  return {
    provider,
    signerAddress: account,
    contract: new Contract(
      contractAddress,
      CrowdfundingABI,
      signer
    ),
  };
}