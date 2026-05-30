import { expect } from "chai";
import hre from "hardhat";

const { ethers, networkHelpers } = await hre.network.create();

describe("Campaigns", function () {
  

  it("Increase number of campaigns", async function () {
    const crowdfunding = await ethers.deployContract("Crowdfunding");

    const count = await crowdfunding.numberOfCampaigns()

    await expect(count).to.equal(0);

    const latestTime = await networkHelpers.time.latest();
    const deadline = latestTime + 7 * 24 * 60 * 60;

    const firstCampaign = await crowdfunding.createCampaign("first", "test", ethers.parseEther("1"), deadline, "ipfs://image");
    const count1 = await crowdfunding.numberOfCampaigns()

    await expect(count1).to.equal(1);

  });

  it("Check if the donation increase correctly", async function(){
    const crowdfunding = await ethers.deployContract("Crowdfunding");
    const latestTime = await networkHelpers.time.latest();
    const deadline = latestTime + 7 * 24 * 60 * 60;
    const firstCampaign = await crowdfunding.createCampaign("first", "test", ethers.parseEther("1"), deadline, "ipfs://image");
    const amountDonation = ethers.parseEther("1");
    const [donator] = await ethers.getSigners();
    await crowdfunding.connect(donator).donateToCampaign("0", {value: amountDonation});
    const donated = await crowdfunding.donatedAmount(0, donator);

    await expect(donated).to.equal(ethers.parseEther("1"));
  });

  it("Check doantion", async function(){
    const crowdfunding = await ethers.deployContract("Crowdfunding");
    const latestTime = await networkHelpers.time.latest();
    const deadline = latestTime + 7 * 24 * 60 * 60;
    const firstCampaign = await crowdfunding.createCampaign("first", "test", ethers.parseEther("1"), deadline, "ipfs://image");
    const amountDonation = ethers.parseEther("1");
    const [donator] = await ethers.getSigners();
    await crowdfunding.connect(donator).donateToCampaign("0", {value: amountDonation});
    const campaign = await crowdfunding.campaigns(0);

    await expect(campaign.amountCollected).to.equal(ethers.parseEther("1"));
  });

  
});