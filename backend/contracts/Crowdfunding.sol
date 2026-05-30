// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.28;

contract Crowdfunding {
    struct Campaign {
        address owner;
        string title;
        string description;
        uint256 target;
        uint256 deadline;
        uint256 amountCollected;
        string image;
        bool withdrawn;
        address[] donators;
        uint256[] donations;
    }

    mapping(uint256 => Campaign) public campaigns;
    mapping(uint256 => mapping(address => uint256)) public donatedAmount;

    uint256 public numberOfCampaigns = 0;

    event CampaignCreated(
        uint256 indexed campaignId,
        address indexed owner,
        string title,
        uint256 target,
        uint256 deadline
    );

    event Donated(
        uint256 indexed campaignId,
        address indexed donor,
        uint256 amount
    );

    event Withdrawn(
        uint256 indexed campaignId,
        address indexed owner,
        uint256 amount
    );

    event Refunded(
        uint256 indexed campaignId,
        address indexed donor,
        uint256 amount
    );

    modifier campaignExists(uint256 _id) {
        require(_id < numberOfCampaigns, "Campaign does not exist");
        _;
    }

    function createCampaign(
        string memory _title,
        string memory _description,
        uint256 _target,
        uint256 _deadline,
        string memory _image
    ) public returns (uint256) {
        require(_target > 0, "Target must be greater than 0");
        require(_deadline > block.timestamp, "Deadline should be in the future");

        Campaign storage campaign = campaigns[numberOfCampaigns];

        campaign.owner = msg.sender;
        campaign.title = _title;
        campaign.description = _description;
        campaign.target = _target;
        campaign.deadline = _deadline;
        campaign.amountCollected = 0;
        campaign.image = _image;
        campaign.withdrawn = false;

        emit CampaignCreated(
            numberOfCampaigns,
            msg.sender,
            _title,
            _target,
            _deadline
        );

        numberOfCampaigns++;

        return numberOfCampaigns - 1;
    }

    function donateToCampaign(uint256 _id) public payable campaignExists(_id) {
        Campaign storage campaign = campaigns[_id];

        require(block.timestamp < campaign.deadline, "Campaign has ended");
        require(msg.value > 0, "Donation must be greater than 0");

        campaign.donators.push(msg.sender);
        campaign.donations.push(msg.value);
        campaign.amountCollected += msg.value;

        donatedAmount[_id][msg.sender] += msg.value;

        emit Donated(_id, msg.sender, msg.value);
    }

    function withdraw(uint256 _id) public campaignExists(_id) {
        Campaign storage campaign = campaigns[_id];

        require(msg.sender == campaign.owner, "Only owner can withdraw");
        require(block.timestamp >= campaign.deadline, "Campaign has not ended");
        require(campaign.amountCollected >= campaign.target, "Target not reached");
        require(!campaign.withdrawn, "Already withdrawn");

        campaign.withdrawn = true;

        uint256 amount = campaign.amountCollected;

        (bool sent, ) = payable(campaign.owner).call{value: amount}("");
        require(sent, "Withdraw failed");

        emit Withdrawn(_id, campaign.owner, amount);
    }

    function refund(uint256 _id) public campaignExists(_id) {
        Campaign storage campaign = campaigns[_id];

        require(block.timestamp >= campaign.deadline, "Campaign has not ended");
        require(campaign.amountCollected < campaign.target, "Campaign reached target");

        uint256 amount = donatedAmount[_id][msg.sender];
        require(amount > 0, "You did not donate");

        donatedAmount[_id][msg.sender] = 0;

        (bool sent, ) = payable(msg.sender).call{value: amount}("");
        require(sent, "Refund failed");

        emit Refunded(_id, msg.sender, amount);
    }

    function getDonators(uint256 _id) public view campaignExists(_id) returns (address[] memory, uint256[] memory) {
        return (campaigns[_id].donators, campaigns[_id].donations);
    }

    function getCampaigns() public view returns (Campaign[] memory) {
        Campaign[] memory allCampaigns = new Campaign[](numberOfCampaigns);

        for (uint256 i = 0; i < numberOfCampaigns; i++) {
            allCampaigns[i] = campaigns[i];
        }

        return allCampaigns;
    }
}