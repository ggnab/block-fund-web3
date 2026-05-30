import { defineConfig} from "hardhat/config";
import hardhatEthers from "@nomicfoundation/hardhat-ethers";
import hardhatVerify from "@nomicfoundation/hardhat-verify";
import hardhatTypechain from "@nomicfoundation/hardhat-typechain";
import hardhatMocha from "@nomicfoundation/hardhat-mocha";
import hardhatEthersChaiMatchers from "@nomicfoundation/hardhat-ethers-chai-matchers";
import hardhatNetworkHelpers from "@nomicfoundation/hardhat-network-helpers";
import dotenv from "dotenv"
dotenv.config();

const RPC_URL = process.env.RPC_URL;
const PRIVATE_KEY = process.env.PRIVATE_KEY; 
const POLYGONSCAN_API_KEY = process.env.POLYGONSCAN_API_KEY;



if (!RPC_URL) {
  throw new Error("Missing RPC_URL in .env");
}

if (!POLYGONSCAN_API_KEY) {
  throw new Error("Missing POLYGONSCAN_API_KEY in .env");
}
if (!PRIVATE_KEY) {
  throw new Error("Missing PRIVATE_KEY in .env");
}



export default defineConfig({
  plugins: [hardhatEthers, hardhatVerify, hardhatEthersChaiMatchers, hardhatTypechain, hardhatNetworkHelpers, hardhatMocha],
  solidity: {
    version: "0.8.28",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
    },
  },

  networks: {
    localhost: {
      type: "http",
      chainType: "l1",
      url: "http://127.0.0.1:8545",
    },

    sepolia:{
      type: "http",
      chainType: "l1",
      url: RPC_URL,
      accounts: [PRIVATE_KEY],
    },

    amoy: {
      type: "http",
      chainType: "l1",
      url: RPC_URL,
      accounts: [PRIVATE_KEY],
    }
  },

  verify: {
    etherscan: {
      apiKey: POLYGONSCAN_API_KEY,
    },
  },
});
