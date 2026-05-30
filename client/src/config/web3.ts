export const WEB3_CONFIG = {
  contractAddress:
    import.meta.env.VITE_CROWDFUNDING_CONTRACT_ADDRESS ||
    '0x89544fA1Ce64ade9c188A3558615F0997AE6B316',

  sepoliaChainId: Number(import.meta.env.VITE_SEPOLIA_CHAIN_ID || 11155111),

  sepoliaChainIdHex:
    import.meta.env.VITE_SEPOLIA_CHAIN_ID_HEX || '0xaa36a7',

  etherscanBaseUrl:
    import.meta.env.VITE_ETHERSCAN_BASE_URL ||
    'https://sepolia.etherscan.io',
} as const;