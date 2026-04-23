# CarbonChain - Carbon Credit Management System

A full-stack, blockchain-backed carbon credit management platform that enables transparent minting, trading, and retirement of carbon offsets.

![CarbonChain](https://img.shields.io/badge/CarbonChain-Climate%20Tech-green)
![License](https://img.shields.io/badge/License-MIT-blue)

---

## Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Deployment](#deployment)
- [Demo Walkthrough](#demo-walkthrough)
- [API Reference](#api-reference)
- [Smart Contract](#smart-contract)
- [Contributing](#contributing)
- [License](#license)

---

## Overview

CarbonChain provides a complete solution for carbon credit management:

1. **Mint** verified carbon credits on the blockchain
2. **Trade** credits on a transparent marketplace
3. **Retire** credits to claim carbon offsets
4. **Audit** complete ownership history and verification documents

Built with a premium, editorial design inspired by leading climate tech companies.

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        CarbonChain Architecture                  │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────┐     ┌──────────────┐     ┌──────────────┐    │
│  │   Frontend   │────▶│   Backend    │────▶│   IPFS/Pinata│    │
│  │   (React)    │     │   (Express)  │     │   (Storage)  │    │
│  └──────┬───────┘     └──────┬───────┘     └──────────────┘    │
│         │                    │                                  │
│         ▼                    ▼                                  │
│  ┌──────────────┐     ┌──────────────┐                         │
│  │   MetaMask   │     │  AI Service  │                         │
│  │   (Web3)     │     │  (Mock API)  │                         │
│  └──────┬───────┘     └──────────────┘                         │
│         │                                                       │
│         ▼                                                       │
│  ┌─────────────────────────────────────────┐                   │
│  │      Smart Contract (Solidity)          │                   │
│  │      Polygon Mumbai Testnet             │                   │
│  └─────────────────────────────────────────┘                   │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘

Data Flow:
1. User mints credit via Frontend → MetaMask signs transaction
2. Smart Contract stores credit on blockchain
3. Verification docs uploaded to IPFS via Backend
4. AI Service provides carbon estimation
5. All events logged and queryable via Audit page
```

---

## Features

### For Carbon Project Developers
- **Mint Carbon Credits**: Tokenize verified carbon offset projects
- **AI-Powered Estimation**: Get estimated carbon values based on project parameters
- **IPFS Storage**: Permanent, decentralized document storage
- **Portfolio Management**: Track all your credits in one place

### For Buyers
- **Transparent Marketplace**: Browse verified carbon credits
- **Advanced Filtering**: Filter by project type, carbon amount, price
- **Instant Purchase**: Buy credits with MetaMask
- **Full Audit Trail**: Complete ownership history

### For Auditors & Regulators
- **Blockchain Verification**: Immutable records on Polygon
- **Ownership Chain**: Track every owner from mint to retirement
- **IPFS Documents**: Access verification documents anytime
- **Certificate Generation**: Download retirement certificates

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | React 18, React Router, Tailwind CSS |
| **Web3** | Ethers.js v6, MetaMask |
| **Smart Contract** | Solidity 0.8.24, Hardhat |
| **Backend** | Node.js, Express |
| **Storage** | IPFS via Pinata API |
| **Blockchain** | Polygon Mumbai Testnet |

---

## Project Structure

```
carbon-credit-system/
├── contracts/
│   └── CarbonCreditManager.sol    # Main smart contract
├── scripts/
│   └── deploy.js                  # Deployment script
├── frontend/
│   ├── src/
│   │   ├── components/            # Reusable UI components
│   │   │   ├── NavBar.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── Button.jsx
│   │   │   ├── Card.jsx
│   │   │   ├── Badge.jsx
│   │   │   ├── Modal.jsx
│   │   │   ├── Toast.jsx
│   │   │   └── Skeleton.jsx
│   │   ├── pages/                 # Page components
│   │   │   ├── Landing.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Mint.jsx
│   │   │   ├── Marketplace.jsx
│   │   │   ├── MyCredits.jsx
│   │   │   └── Audit.jsx
│   │   ├── hooks/
│   │   │   └── useWeb3.js         # Web3 integration hook
│   │   ├── utils/
│   │   │   ├── contractUtils.js   # Smart contract helpers
│   │   │   └── CarbonCreditManagerABI.json
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── postcss.config.js
├── backend/
│   ├── routes/
│   ├── server.js                  # Express server
│   ├── package.json
│   └── uploads/                   # Temp upload directory
├── hardhat.config.js              # Hardhat configuration
├── package.json                   # Root package.json
├── .env.example                   # Environment variables template
└── README.md
```

---

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- MetaMask browser extension
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-org/carbon-credit-system.git
   cd carbon-credit-system
   ```

2. **Install dependencies**
   ```bash
   npm run install:all
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   cp frontend/.env.example frontend/.env
   ```

   Fill in your credentials:
   - `PRIVATE_KEY`: Your wallet private key (for deployment)
   - `ALCHEMY_API_KEY`: Get from [Alchemy](https://www.alchemy.com/)
   - `PINATA_API_KEY` & `PINATA_SECRET_KEY`: Get from [Pinata](https://www.pinata.cloud/)

4. **Compile smart contracts**
   ```bash
   npm run compile
   ```

5. **Deploy to Mumbai testnet**
   ```bash
   npm run deploy:mumbai
   ```

6. **Start development servers**
   ```bash
   npm run dev
   ```

   This starts:
   - Frontend: http://localhost:3000
   - Backend: http://localhost:5000

---

## Deployment

### Smart Contract Deployment

```bash
# Deploy to local Hardhat network
npx hardhat node
npm run deploy:localhost

# Deploy to Mumbai testnet
npm run deploy:mumbai
```

After deployment, the contract address is saved to:
- `deployments/mumbai-deployment.json`
- `frontend/.env` (automatically updated)

### Frontend Build

```bash
cd frontend
npm run build
```

### Backend Production

```bash
cd backend
NODE_ENV=production npm start
```

---

## Demo Walkthrough

### 1. Landing Page (`/`)

- View platform statistics (total credits, retired, CO₂ offset)
- Learn about features and benefits
- Navigate to any section via the navbar

### 2. Connect Wallet

1. Click "Get started" or "Connect Wallet"
2. MetaMask popup appears
3. Approve connection
4. Switch to Polygon Mumbai network if prompted

### 3. Mint a Credit (`/mint`)

1. Fill in project details:
   - Project Name
   - Location
   - Project Type (Reforestation, Solar, Wind, Ocean, Methane Capture)
   - Area in square meters

2. Click "Run AI Analysis" to get estimated carbon value

3. Upload verification document (PDF, PNG, or JPG)

4. Click "Upload to IPFS" - wait for hash

5. Click "Mint Carbon Credit"

6. Confirm transaction in MetaMask

7. View transaction on PolygonScan

### 4. Marketplace (`/marketplace`)

1. Browse available credits
2. Use filters:
   - Project Type
   - Min/Max Carbon Amount
   - Min/Max Price
3. Sort by: Newest, Price, Carbon Amount
4. Click "Buy Credit" on desired card
5. Confirm purchase in MetaMask

### 5. My Credits (`/my-credits`)

1. View all your credits in tabs:
   - All | Listed | Unlisted | Retired

2. Actions per credit:
   - **List for Sale**: Set price in ETH
   - **Transfer**: Send to another wallet
   - **Retire**: Permanently remove from circulation
   - **View History**: See ownership chain

### 6. Audit (`/audit`)

1. Search by Credit ID
2. View complete details:
   - Carbon amount, location, owner
   - Lifecycle timeline
   - Ownership history
3. Generate/download retirement certificate
4. View recent blockchain events

---

## API Reference

### Backend Endpoints

#### POST `/api/verify-carbon`

AI-powered carbon estimation.

**Request:**
```json
{
  "location": "Amazon Basin, Brazil",
  "projectType": "Reforestation",
  "areaSqMeters": 50000,
  "sensorData": { "averageTemperature": 25 }
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "estimatedCarbonKg": 25000,
    "confidenceScore": 85,
    "verificationId": "VER-1234567890-ABC123",
    "methodology": "VM0009 - Methodology for Carbon Sequestration"
  }
}
```

#### POST `/api/upload-ipfs`

Upload file to IPFS via Pinata.

**Request:** `multipart/form-data` with `file` field

**Response:**
```json
{
  "success": true,
  "data": {
    "ipfsHash": "QmX7Kd9fJ3pL2mN8qR5tU6vW9xY1zA2bC3dE4fG5hI6jK",
    "ipfsUrl": "https://gateway.pinata.cloud/ipfs/QmX7Kd9fJ3pL2mN8qR5tU6vW9xY1zA2bC3dE4fG5hI6jK"
  }
}
```

#### GET `/api/credits/metadata/:ipfsHash`

Fetch metadata from IPFS.

#### GET `/api/market-stats`

Get market statistics and trends.

---

## Smart Contract

### CarbonCreditManager

**Network:** Polygon Mumbai (Chain ID: 80001)

#### Structs

```solidity
struct CarbonCredit {
    uint256 id;
    address owner;
    uint256 carbonAmount;  // kg CO2
    string projectLocation;
    string verificationIPFSHash;
    uint256 mintedAt;
    bool isRetired;
    CreditStatus status;
}
```

#### Functions

| Function | Description |
|----------|-------------|
| `mintCredit(amount, location, ipfsHash)` | Mint new credit |
| `listCredit(creditId, priceInWei)` | List for sale |
| `purchaseCredit(creditId)` | Buy listed credit |
| `transferCredit(creditId, to)` | Transfer ownership |
| `retireCredit(creditId)` | Retire permanently |
| `getCredit(creditId)` | Get credit details |
| `getCreditHistory(creditId)` | Get ownership chain |
| `getAllCredits()` | Get all credits |
| `getCreditsByOwner(owner)` | Get owner's credits |

#### Events

- `CreditMinted`
- `CreditTransferred`
- `CreditRetired`
- `CreditListed`
- `CreditPurchased`

---

## Demo Mode

The application includes a **Demo Mode** that works without MetaMask:

- Mock data is displayed when wallet is not connected
- Judges and reviewers can explore the UI without blockchain interaction
- All pages are fully functional with sample data

To enable Demo Mode permanently, set:
```env
REACT_APP_DEMO_MODE=true
```

---

## Troubleshooting

### Common Issues

**1. "MetaMask is not installed"**
- Install MetaMask from [metamask.io](https://metamask.io/)
- Refresh the page after installation

**2. "Wrong network"**
- MetaMask should prompt to switch to Polygon Mumbai
- Manually add network if needed:
  - Network: Polygon Mumbai
  - RPC: https://polygon-mumbai.g.alchemy.com/v2/YOUR_KEY
  - Chain ID: 80001
  - Symbol: MATIC

**3. "Transaction failed"**
- Ensure you have MATIC tokens for gas
- Get test MATIC from [faucet](https://faucet.polygon.technology/)

**4. "IPFS upload failed"**
- Check Pinata credentials in `.env`
- Verify file size is under 10MB

---

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## License

MIT License - see [LICENSE](LICENSE) for details.

---

## Contact

- Website: [carbonchain.example](https://carbonchain.example)
- Twitter: [@CarbonChain](https://twitter.com/carbonchain)
- Email: hello@carbonchain.example

---

Built with ❤️ for a sustainable future.
