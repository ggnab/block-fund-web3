/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_CROWDFUNDING_CONTRACT_ADDRESS: string;
  readonly VITE_CHAIN_ID?: string;
  readonly VITE_CHAIN_NAME?: string;
  readonly VITE_ETHERSCAN_BASE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}