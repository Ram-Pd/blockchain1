// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title CarbonCreditManager
 * @dev Smart contract for managing carbon credits on the blockchain
 * Tracks minting, ownership, listing, transfers, and retirement of carbon credits
 */
contract CarbonCreditManager {

    // Status enum for carbon credit lifecycle
    enum CreditStatus {
        Minted,
        Listed,
        Transferred,
        Retired
    }

    // CarbonCredit struct - represents a single carbon credit
    struct CarbonCredit {
        uint256 id;
        address owner;
        uint256 carbonAmount; // in kg CO2
        string projectLocation;
        string verificationIPFSHash;
        uint256 mintedAt;
        bool isRetired;
        CreditStatus status;
    }

    // State variables
    mapping(uint256 => CarbonCredit) public credits;
    mapping(uint256 => address[]) public ownershipHistory;
    mapping(uint256 => uint256) public listedPrice; // creditId => price in wei
    mapping(address => uint256[]) public creditsByOwner;
    uint256 public creditCounter;

    // Events
    event CreditMinted(
        uint256 indexed creditId,
        address indexed owner,
        uint256 carbonAmount,
        string projectLocation,
        string verificationIPFSHash,
        uint256 timestamp
    );

    event CreditTransferred(
        uint256 indexed creditId,
        address indexed from,
        address indexed to,
        uint256 timestamp
    );

    event CreditRetired(
        uint256 indexed creditId,
        address indexed owner,
        uint256 timestamp
    );

    event CreditListed(
        uint256 indexed creditId,
        address indexed owner,
        uint256 priceInWei,
        uint256 timestamp
    );

    event CreditPurchased(
        uint256 indexed creditId,
        address indexed seller,
        address indexed buyer,
        uint256 priceInWei,
        uint256 timestamp
    );

    // Constructor
    constructor() {
        creditCounter = 0;
    }

    /**
     * @dev Mint a new carbon credit
     * @param carbonAmount Amount of carbon offset in kg CO2
     * @param location Geographic location of the project
     * @param ipfsHash IPFS hash of verification documents
     * @return creditId The ID of the newly minted credit
     */
    function mintCredit(
        uint256 carbonAmount,
        string memory location,
        string memory ipfsHash
    ) external returns (uint256) {
        require(carbonAmount > 0, "Carbon amount must be positive");
        require(bytes(location).length > 0, "Location is required");
        require(bytes(ipfsHash).length > 0, "IPFS hash is required");

        creditCounter++;
        uint256 newCreditId = creditCounter;

        CarbonCredit storage newCredit = credits[newCreditId];
        newCredit.id = newCreditId;
        newCredit.owner = msg.sender;
        newCredit.carbonAmount = carbonAmount;
        newCredit.projectLocation = location;
        newCredit.verificationIPFSHash = ipfsHash;
        newCredit.mintedAt = block.timestamp;
        newCredit.isRetired = false;
        newCredit.status = CreditStatus.Minted;

        // Track ownership history
        ownershipHistory[newCreditId].push(msg.sender);

        // Track credits by owner
        creditsByOwner[msg.sender].push(newCreditId);

        emit CreditMinted(
            newCreditId,
            msg.sender,
            carbonAmount,
            location,
            ipfsHash,
            block.timestamp
        );

        return newCreditId;
    }

    /**
     * @dev List a carbon credit for sale
     * @param creditId ID of the credit to list
     * @param priceInWei Price in Wei
     */
    function listCredit(uint256 creditId, uint256 priceInWei) external {
        require(credits[creditId].id != 0, "Credit does not exist");
        require(credits[creditId].owner == msg.sender, "Not the owner");
        require(credits[creditId].status != CreditStatus.Retired, "Credit is retired");
        require(credits[creditId].isRetired == false, "Credit is retired");
        require(priceInWei > 0, "Price must be positive");

        credits[creditId].status = CreditStatus.Listed;
        listedPrice[creditId] = priceInWei;

        emit CreditListed(creditId, msg.sender, priceInWei, block.timestamp);
    }

    /**
     * @dev Purchase a listed carbon credit
     * @param creditId ID of the credit to purchase
     */
    function purchaseCredit(uint256 creditId) external payable {
        require(credits[creditId].id != 0, "Credit does not exist");
        require(credits[creditId].status == CreditStatus.Listed, "Credit is not listed");
        require(msg.value >= listedPrice[creditId], "Insufficient payment");

        address seller = credits[creditId].owner;
        uint256 price = listedPrice[creditId];

        // Transfer ownership
        credits[creditId].owner = msg.sender;
        credits[creditId].status = CreditStatus.Transferred;
        listedPrice[creditId] = 0;

        // Track ownership history
        ownershipHistory[creditId].push(msg.sender);

        // Update owner tracking
        creditsByOwner[seller] = _removeCreditFromOwnerArray(creditsByOwner[seller], creditId);
        creditsByOwner[msg.sender].push(creditId);

        // Pay seller
        payable(seller).transfer(price);

        // Refund excess payment
        if (msg.value > price) {
            payable(msg.sender).transfer(msg.value - price);
        }

        emit CreditPurchased(creditId, seller, msg.sender, price, block.timestamp);
    }

    /**
     * @dev Transfer a carbon credit to another address
     * @param creditId ID of the credit to transfer
     * @param to Recipient address
     */
    function transferCredit(uint256 creditId, address to) external {
        require(credits[creditId].id != 0, "Credit does not exist");
        require(credits[creditId].owner == msg.sender, "Not the owner");
        require(to != address(0), "Invalid recipient address");
        require(credits[creditId].isRetired == false, "Cannot transfer retired credit");

        address from = msg.sender;

        // Update ownership
        credits[creditId].owner = to;
        credits[creditId].status = CreditStatus.Transferred;
        listedPrice[creditId] = 0;

        // Track ownership history
        ownershipHistory[creditId].push(to);

        // Update owner tracking
        creditsByOwner[from] = _removeCreditFromOwnerArray(creditsByOwner[from], creditId);
        creditsByOwner[to].push(creditId);

        emit CreditTransferred(creditId, from, to, block.timestamp);
    }

    /**
     * @dev Retire a carbon credit (permanently remove from circulation)
     * @param creditId ID of the credit to retire
     */
    function retireCredit(uint256 creditId) external {
        require(credits[creditId].id != 0, "Credit does not exist");
        require(credits[creditId].owner == msg.sender, "Not the owner");
        require(credits[creditId].isRetired == false, "Credit already retired");

        credits[creditId].isRetired = true;
        credits[creditId].status = CreditStatus.Retired;
        listedPrice[creditId] = 0;

        emit CreditRetired(creditId, msg.sender, block.timestamp);
    }

    /**
     * @dev Get the ownership history of a credit
     * @param creditId ID of the credit
     * @return Array of owner addresses in chronological order
     */
    function getCreditHistory(uint256 creditId) external view returns (address[] memory) {
        require(credits[creditId].id != 0, "Credit does not exist");
        return ownershipHistory[creditId];
    }

    /**
     * @dev Get details of a specific credit
     * @param creditId ID of the credit
     * @return CarbonCredit struct with all credit details
     */
    function getCredit(uint256 creditId) external view returns (CarbonCredit memory) {
        require(credits[creditId].id != 0, "Credit does not exist");
        return credits[creditId];
    }

    /**
     * @dev Get all credits (for indexing purposes)
     * @return Array of all CarbonCredit structs
     */
    function getAllCredits() external view returns (CarbonCredit[] memory) {
        CarbonCredit[] memory allCredits = new CarbonCredit[](creditCounter);
        for (uint256 i = 1; i <= creditCounter; i++) {
            allCredits[i - 1] = credits[i];
        }
        return allCredits;
    }

    /**
     * @dev Get all credit IDs owned by an address
     * @param owner Address of the owner
     * @return Array of credit IDs
     */
    function getCreditsByOwner(address owner) external view returns (uint256[] memory) {
        return creditsByOwner[owner];
    }

    /**
     * @dev Get the listed price of a credit
     * @param creditId ID of the credit
     * @return Price in Wei
     */
    function getListedPrice(uint256 creditId) external view returns (uint256) {
        return listedPrice[creditId];
    }

    /**
     * @dev Get all listed credits
     * @return Array of credit IDs that are currently listed for sale
     */
    function getAllListedCredits() external view returns (uint256[] memory) {
        uint256 listedCount = 0;

        // First pass: count listed credits
        for (uint256 i = 1; i <= creditCounter; i++) {
            if (credits[i].status == CreditStatus.Listed) {
                listedCount++;
            }
        }

        // Second pass: collect listed credit IDs
        uint256[] memory listedCredits = new uint256[](listedCount);
        uint256 index = 0;
        for (uint256 i = 1; i <= creditCounter; i++) {
            if (credits[i].status == CreditStatus.Listed) {
                listedCredits[index] = i;
                index++;
            }
        }

        return listedCredits;
    }

    /**
     * @dev Get total number of minted credits
     * @return Total credit count
     */
    function getTotalCredits() external view returns (uint256) {
        return creditCounter;
    }

    /**
     * @dev Get total carbon offset across all credits
     * @return Total carbon amount in kg
     */
    function getTotalCarbonOffset() external view returns (uint256) {
        uint256 total = 0;
        for (uint256 i = 1; i <= creditCounter; i++) {
            total += credits[i].carbonAmount;
        }
        return total;
    }

    /**
     * @dev Get total retired credits
     * @return Count of retired credits
     */
    function getTotalRetired() external view returns (uint256) {
        uint256 count = 0;
        for (uint256 i = 1; i <= creditCounter; i++) {
            if (credits[i].isRetired) {
                count++;
            }
        }
        return count;
    }

    /**
     * @dev Get total active listings
     * @return Count of listed credits
     */
    function getActiveListings() external view returns (uint256) {
        uint256 count = 0;
        for (uint256 i = 1; i <= creditCounter; i++) {
            if (credits[i].status == CreditStatus.Listed) {
                count++;
            }
        }
        return count;
    }

    /**
     * @dev Helper function to remove a credit ID from an owner's array
     * @param array The array to modify
     * @param creditId The credit ID to remove
     * @return Modified array
     */
    function _removeCreditFromOwnerArray(uint256[] storage array, uint256 creditId)
        internal
        returns (uint256[] storage)
    {
        for (uint256 i = 0; i < array.length; i++) {
            if (array[i] == creditId) {
                array[i] = array[array.length - 1];
                array.pop();
                break;
            }
        }
        return array;
    }
}
