import { ethers } from 'ethers';
import CarbonCreditManagerABI from './CarbonCreditManagerABI.json';

const CONTRACT_ADDRESS = import.meta.env.REACT_APP_CONTRACT_ADDRESS || '0x0000000000000000000000000000000000000000';

/**
 * Get contract instance
 * @param {ethers.Signer} signer - Ethers signer
 * @returns {ethers.Contract} Contract instance
 */
export function getContract(signer) {
  return new ethers.Contract(CONTRACT_ADDRESS, CarbonCreditManagerABI, signer);
}

/**
 * Format credit from blockchain response to clean JS object
 * @param {Object} rawCredit - Raw credit from contract
 * @returns {Object} Formatted credit object
 */
export function formatCredit(rawCredit) {
  const statusMap = ['Minted', 'Listed', 'Transferred', 'Retired'];

  return {
    id: rawCredit.id.toString(),
    owner: rawCredit.owner,
    carbonAmount: rawCredit.carbonAmount.toString(),
    projectLocation: rawCredit.projectLocation,
    verificationIPFSHash: rawCredit.verificationIPFSHash,
    mintedAt: new Date(rawCredit.mintedAt * 1000).toISOString(),
    isRetired: rawCredit.isRetired,
    status: statusMap[rawCredit.status] || 'Unknown',
    statusIndex: rawCredit.status
  };
}

/**
 * Mint a new carbon credit
 * @param {ethers.Contract} contract - Contract instance
 * @param {number} carbonAmount - Carbon amount in kg
 * @param {string} location - Project location
 * @param {string} ipfsHash - IPFS hash of verification docs
 * @returns {Object} { success, data, error }
 */
export async function mintCredit(contract, carbonAmount, location, ipfsHash) {
  try {
    const tx = await contract.mintCredit(
      BigInt(carbonAmount),
      location,
      ipfsHash
    );

    const receipt = await tx.wait();

    // Find the CreditMinted event
    const mintEvent = receipt.logs.find(log => {
      try {
        const parsed = contract.interface.parseLog(log);
        return parsed?.name === 'CreditMinted';
      } catch {
        return false;
      }
    });

    let creditId = null;
    if (mintEvent) {
      const parsed = contract.interface.parseLog(mintEvent);
      creditId = parsed?.args[0]?.toString();
    }

    return {
      success: true,
      data: {
        creditId,
        txHash: receipt.hash,
        gasUsed: receipt.gasUsed.toString()
      }
    };
  } catch (error) {
    console.error('Mint credit error:', error);
    return {
      success: false,
      error: error.reason || error.message || 'Failed to mint credit'
    };
  }
}

/**
 * List a credit for sale
 * @param {ethers.Contract} contract - Contract instance
 * @param {number} creditId - Credit ID
 * @param {string} priceEth - Price in ETH
 * @returns {Object} { success, data, error }
 */
export async function listCredit(contract, creditId, priceEth) {
  try {
    const priceWei = ethers.parseEther(priceEth.toString());
    const tx = await contract.listCredit(BigInt(creditId), priceWei);
    const receipt = await tx.wait();

    return {
      success: true,
      data: {
        txHash: receipt.hash,
        gasUsed: receipt.gasUsed.toString()
      }
    };
  } catch (error) {
    console.error('List credit error:', error);
    return {
      success: false,
      error: error.reason || error.message || 'Failed to list credit'
    };
  }
}

/**
 * Purchase a listed credit
 * @param {ethers.Contract} contract - Contract instance
 * @param {number} creditId - Credit ID
 * @param {string} priceEth - Price in ETH
 * @returns {Object} { success, data, error }
 */
export async function purchaseCredit(contract, creditId, priceEth) {
  try {
    const priceWei = ethers.parseEther(priceEth.toString());
    const tx = await contract.purchaseCredit(BigInt(creditId), {
      value: priceWei
    });
    const receipt = await tx.wait();

    return {
      success: true,
      data: {
        txHash: receipt.hash,
        gasUsed: receipt.gasUsed.toString()
      }
    };
  } catch (error) {
    console.error('Purchase credit error:', error);
    return {
      success: false,
      error: error.reason || error.message || 'Failed to purchase credit'
    };
  }
}

/**
 * Retire a credit
 * @param {ethers.Contract} contract - Contract instance
 * @param {number} creditId - Credit ID
 * @returns {Object} { success, data, error }
 */
export async function retireCredit(contract, creditId) {
  try {
    const tx = await contract.retireCredit(BigInt(creditId));
    const receipt = await tx.wait();

    return {
      success: true,
      data: {
        txHash: receipt.hash,
        gasUsed: receipt.gasUsed.toString()
      }
    };
  } catch (error) {
    console.error('Retire credit error:', error);
    return {
      success: false,
      error: error.reason || error.message || 'Failed to retire credit'
    };
  }
}

/**
 * Transfer a credit
 * @param {ethers.Contract} contract - Contract instance
 * @param {number} creditId - Credit ID
 * @param {string} toAddress - Recipient address
 * @returns {Object} { success, data, error }
 */
export async function transferCredit(contract, creditId, toAddress) {
  try {
    const tx = await contract.transferCredit(BigInt(creditId), toAddress);
    const receipt = await tx.wait();

    return {
      success: true,
      data: {
        txHash: receipt.hash,
        gasUsed: receipt.gasUsed.toString()
      }
    };
  } catch (error) {
    console.error('Transfer credit error:', error);
    return {
      success: false,
      error: error.reason || error.message || 'Failed to transfer credit'
    };
  }
}

/**
 * Get all listed credits
 * @param {ethers.Contract} contract - Contract instance
 * @returns {Object} { success, data, error }
 */
export async function getAllListedCredits(contract) {
  try {
    const listedIds = await contract.getAllListedCredits();
    const credits = [];

    for (const id of listedIds) {
      const credit = await contract.getCredit(id);
      const price = await contract.getListedPrice(id);
      credits.push({
        ...formatCredit(credit),
        price: ethers.formatEther(price)
      });
    }

    return {
      success: true,
      data: credits
    };
  } catch (error) {
    console.error('Get listed credits error:', error);
    return {
      success: false,
      error: error.message || 'Failed to get listed credits'
    };
  }
}

/**
 * Get credits by owner
 * @param {ethers.Contract} contract - Contract instance
 * @param {string} ownerAddress - Owner address
 * @returns {Object} { success, data, error }
 */
export async function getCreditsByOwner(contract, ownerAddress) {
  try {
    const creditIds = await contract.getCreditsByOwner(ownerAddress);
    const credits = [];

    for (const id of creditIds) {
      const credit = await contract.getCredit(id);
      const price = await contract.getListedPrice(id);
      credits.push({
        ...formatCredit(credit),
        price: ethers.formatEther(price)
      });
    }

    return {
      success: true,
      data: credits
    };
  } catch (error) {
    console.error('Get credits by owner error:', error);
    return {
      success: false,
      error: error.message || 'Failed to get credits'
    };
  }
}

/**
 * Get a single credit by ID
 * @param {ethers.Contract} contract - Contract instance
 * @param {number} creditId - Credit ID
 * @returns {Object} { success, data, error }
 */
export async function getCredit(contract, creditId) {
  try {
    const rawCredit = await contract.getCredit(BigInt(creditId));
    const price = await contract.getListedPrice(BigInt(creditId));
    
    return {
      success: true,
      data: {
        ...formatCredit(rawCredit),
        price: ethers.formatEther(price)
      }
    };
  } catch (error) {
    console.error('Get credit error:', error);
    return {
      success: false,
      error: error.message || 'Failed to get credit'
    };
  }
}

/**
 * Get credit history
 * @param {ethers.Contract} contract - Contract instance
 * @param {number} creditId - Credit ID
 * @returns {Object} { success, data, error }
 */
export async function getCreditHistory(contract, creditId) {
  try {
    const history = await contract.getCreditHistory(BigInt(creditId));
    return {
      success: true,
      data: history
    };
  } catch (error) {
    console.error('Get credit history error:', error);
    return {
      success: false,
      error: error.message || 'Failed to get credit history'
    };
  }
}

/**
 * Get all credits
 * @param {ethers.Contract} contract - Contract instance
 * @returns {Object} { success, data, error }
 */
export async function getAllCredits(contract) {
  try {
    const credits = await contract.getAllCredits();
    const formattedCredits = [];

    for (const credit of credits) {
      const price = await contract.getListedPrice(credit.id);
      formattedCredits.push({
        ...formatCredit(credit),
        price: ethers.formatEther(price)
      });
    }

    return {
      success: true,
      data: formattedCredits
    };
  } catch (error) {
    console.error('Get all credits error:', error);
    return {
      success: false,
      error: error.message || 'Failed to get all credits'
    };
  }
}

/**
 * Get contract stats
 * @param {ethers.Contract} contract - Contract instance
 * @returns {Object} { success, data, error }
 */
export async function getContractStats(contract) {
  try {
    const [totalCredits, totalRetired, activeListings, totalCarbon] = await Promise.all([
      contract.getTotalCredits(),
      contract.getTotalRetired(),
      contract.getActiveListings(),
      contract.getTotalCarbonOffset()
    ]);

    return {
      success: true,
      data: {
        totalCredits: totalCredits.toString(),
        totalRetired: totalRetired.toString(),
        activeListings: activeListings.toString(),
        totalCarbonOffset: totalCarbon.toString()
      }
    };
  } catch (error) {
    console.error('Get stats error:', error);
    return {
      success: false,
      error: error.message || 'Failed to get stats'
    };
  }
}

/**
 * Estimate gas for minting
 * @param {ethers.Contract} contract - Contract instance
 * @param {number} carbonAmount - Carbon amount in kg
 * @param {string} location - Project location
 * @param {string} ipfsHash - IPFS hash
 * @returns {Object} { success, data, error }
 */
export async function estimateMintGas(contract, carbonAmount, location, ipfsHash) {
  try {
    const gasEstimate = await contract.mintCredit.estimateGas(
      BigInt(carbonAmount),
      location,
      ipfsHash
    );

    return {
      success: true,
      data: {
        gasLimit: gasEstimate.toString(),
        gasEstimate: gasEstimate.toString()
      }
    };
  } catch (error) {
    console.error('Gas estimate error:', error);
    return {
      success: false,
      error: error.reason || error.message || 'Failed to estimate gas'
    };
  }
}
