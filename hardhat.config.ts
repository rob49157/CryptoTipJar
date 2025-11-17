import { HardhatUserConfig } from "hardhat/config";
import "@nomicfoundation/hardhat-toolbox";
import * as dotenv from 'dotenv';
dotenv.config();
const config: HardhatUserConfig = {
  solidity: "0.8.24",
};


require("@nomicfoundation/hardhat-toolbox");

// Get from Alchemy
const ALCHEMY_API_KEY = process.env.ALCHEMY_API_KEY;
const PRIVATE_KEY = process.env.PRIVATE_KEY ; // MetaMask → Account Details → Export Private Key

module.exports = {
  solidity: "0.8.20",
  networks: {
    sepolia: {
      url: `https://eth-mainnet.g.alchemy.com/v2/M89ZuMglvmXAjpSMHJEBC/${ALCHEMY_API_KEY}`,
      accounts: [PRIVATE_KEY]
    }
  }
};
export default config;
