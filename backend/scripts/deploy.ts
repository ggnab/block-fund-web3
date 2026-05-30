import { network } from "hardhat";

async function main() {
  const { ethers, networkName } = await network.create();

  const [deployer] = await ethers.getSigners();

  const balance = await ethers.provider.getBalance(deployer.address);

  console.log("Balance:", ethers.formatEther(balance));

  console.log("Deploying to " + networkName);

  console.log("Deploying with user: ", deployer.address);
  
  const Crowdfunding = await ethers.deployContract("Crowdfunding");

  console.log("Waiting for deployment");

  await Crowdfunding.waitForDeployment();

  const crowdF = await Crowdfunding.getAddress();

  console.log("Crowdfunding address: " + crowdF);

  console.log("Deployment successfully");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
