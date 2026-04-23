const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("🚀 Deploying CarbonCreditManager contract...");

  // Get the deployer account
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying with account:", deployer.address);

  // Check balance
  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("Account balance:", hre.ethers.formatEther(balance), "ETH");

  // Get the contract factory
  const CarbonCreditManager = await hre.ethers.getContractFactory("CarbonCreditManager");

  // Deploy the contract
  const carbonCreditManager = await CarbonCreditManager.deploy();

  await carbonCreditManager.waitForDeployment();

  const contractAddress = await carbonCreditManager.getAddress();
  console.log("✅ CarbonCreditManager deployed to:", contractAddress);

  // Save the contract address
  const deploymentsDir = path.join(__dirname, "../deployments");
  if (!fs.existsSync(deploymentsDir)) {
    fs.mkdirSync(deploymentsDir, { recursive: true });
  }

  const network = hre.network.name;
  const deploymentInfo = {
    network: network,
    chainId: hre.network.config.chainId,
    contractAddress: contractAddress,
    deployerAddress: deployer.address,
    deployedAt: new Date().toISOString(),
    blockNumber: await hre.ethers.provider.getBlockNumber()
  };

  fs.writeFileSync(
    path.join(deploymentsDir, `${network}-deployment.json`),
    JSON.stringify(deploymentInfo, null, 2)
  );

  console.log("📄 Deployment info saved to:", path.join(deploymentsDir, `${network}-deployment.json`));

  // Save contract address for frontend
  const envExamplePath = path.join(__dirname, "../.env.example");
  const frontendEnvPath = path.join(__dirname, "../frontend/.env");

  // Create frontend .env if it doesn't exist
  const frontendEnvContent = `REACT_APP_CONTRACT_ADDRESS=${contractAddress}\nREACT_APP_ALCHEMY_API_KEY=your_alchemy_api_key\nREACT_APP_PINATA_API_KEY=your_pinata_api_key\nREACT_APP_PINATA_SECRET_KEY=your_pinata_secret_key\nREACT_APP_BACKEND_URL=http://localhost:5000\n`;

  if (!fs.existsSync(frontendEnvPath)) {
    fs.writeFileSync(frontendEnvPath, frontendEnvContent);
    console.log("📄 Frontend .env created at:", frontendEnvPath);
  }

  // Verify contract on Polygonscan (only for Mumbai testnet)
  if (network === "mumbai") {
    console.log("\n⏳ Waiting for block confirmations before verification...");
    await carbonCreditManager.deploymentTransaction().wait(6);

    console.log("🔍 Verifying contract on Polygonscan...");
    try {
      await hre.run("verify:verify", {
        address: contractAddress,
        constructorArguments: []
      });
      console.log("✅ Contract verified on Polygonscan!");
    } catch (error) {
      console.log("⚠️ Contract verification failed:", error.message);
      console.log("You can manually verify at: https://mumbai.polygonscan.com/address/" + contractAddress);
    }
  }

  console.log("\n===========================================");
  console.log("📋 Deployment Summary");
  console.log("===========================================");
  console.log("Network:", network);
  console.log("Chain ID:", hre.network.config.chainId);
  console.log("Contract Address:", contractAddress);
  console.log("Deployer:", deployer.address);
  console.log("Block Number:", deploymentInfo.blockNumber);
  console.log("===========================================");

  // Return the contract instance for testing
  return carbonCreditManager;
}

// Run the deployment
main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
