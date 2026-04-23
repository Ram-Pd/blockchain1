const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const multer = require('multer');
const FormData = require('form-data');
const axios = require('axios');
const path = require('path');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});
const upload = multer({ storage });

// Ensure uploads directory exists
const fs = require('fs');
if (!fs.existsSync('uploads')) {
  fs.mkdirSync('uploads', { recursive: true });
}

// ============================================
// AI Verification Mock API
// ============================================

/**
 * POST /api/verify-carbon
 * Mock AI verification endpoint that simulates carbon offset estimation
 */
app.post('/api/verify-carbon', async (req, res) => {
  const { location, projectType, areaSqMeters, sensorData } = req.body;

  // Validate input
  if (!projectType || !areaSqMeters) {
    return res.status(400).json({
      success: false,
      error: 'Project type and area are required'
    });
  }

  // Simulate AI processing delay
  await new Promise(resolve => setTimeout(resolve, 1500 + Math.random() * 1000));

  // Carbon sequestration rates by project type (kg CO2 per sq meter per year)
  const sequestrationRates = {
    'Reforestation': 0.5,
    'Solar': 0.8,
    'Wind': 0.9,
    'Ocean': 1.2,
    'Methane Capture': 2.0
  };

  const baseRate = sequestrationRates[projectType] || 0.5;

  // Location multiplier
  const locationMultipliers = {
    'tropical': 1.3,
    'temperate': 1.0,
    'arctic': 0.6,
    'coastal': 1.1,
    'default': 1.0
  };

  // Simple location detection
  const locationLower = (location || '').toLowerCase();
  let locationMult = locationMultipliers.default;
  for (const [key, mult] of Object.entries(locationMultipliers)) {
    if (locationLower.includes(key)) {
      locationMult = mult;
      break;
    }
  }

  // Calculate estimated carbon
  const baseEstimate = areaSqMeters * baseRate * locationMult;

  // Add some variance based on sensor data
  const sensorFactor = sensorData ? (1 + (sensorData.averageTemperature || 20) / 100) : 1;
  const estimatedCarbonKg = Math.round(baseEstimate * sensorFactor * 10) / 10;

  // Calculate confidence score (0-100)
  const confidenceScore = Math.min(95, Math.max(60, Math.round(75 + (areaSqMeters / 1000) + (sensorData ? 10 : 0))));

  // Generate verification ID
  const verificationId = `VER-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

  // Determine methodology
  const methodologies = {
    'Reforestation': 'VM0009 - Methodology for Carbon Sequestration in Afforestation/Reforestation',
    'Solar': 'ACM0002 - Grid-connected electricity generation from renewable sources',
    'Wind': 'ACM0002 - Grid-connected electricity generation from renewable sources',
    'Ocean': 'VM0033 - Methodology for Tidal and Wave Energy',
    'Methane Capture': 'ACM0001 - Flaring or use of landfill gas'
  };

  res.json({
    success: true,
    data: {
      estimatedCarbonKg,
      confidenceScore,
      verificationId,
      methodology: methodologies[projectType] || 'General carbon offset methodology',
      projectType,
      areaSqMeters,
      location,
      calculatedAt: new Date().toISOString(),
      validFor: '12 months',
      notes: [
        'Estimation based on standard sequestration rates for project type',
        'Actual carbon offset may vary based on implementation quality',
        'Annual verification recommended for continued certification'
      ]
    }
  });
});

// ============================================
// IPFS Upload via Pinata
// ============================================

/**
 * POST /api/upload-ipfs
 * Upload file to Pinata IPFS
 */
app.post('/api/upload-ipfs', upload.single('file'), async (req, res) => {
  try {
    const file = req.file;

    if (!file) {
      return res.status(400).json({
        success: false,
        error: 'No file uploaded'
      });
    }

    const pinataApiKey = process.env.PINATA_API_KEY;
    const pinataSecretKey = process.env.PINATA_SECRET_KEY;

    // If Pinata credentials not available, return mock response
    if (!pinataApiKey || !pinataSecretKey) {
      console.log('Pinata credentials not found, returning mock IPFS response');

      const mockHash = `Qm${Date.now().toString(36)}${Math.random().toString(36).substr(2, 8).toUpperCase()}`;

      return res.json({
        success: true,
        data: {
          ipfsHash: mockHash,
          ipfsUrl: `https://gateway.pinata.cloud/ipfs/${mockHash}`,
          fileName: file.originalname,
          fileSize: file.size,
          mimeType: file.mimetype,
          isMock: true,
          message: 'Mock IPFS hash generated (configure Pinata credentials for real upload)'
        }
      });
    }

    // Upload to Pinata
    const formData = new FormData();
    formData.append('file', fs.createReadStream(file.path));

    const pinataMetadata = {
      name: file.originalname,
      uploadedAt: new Date().toISOString(),
      source: 'CarbonCreditManager'
    };
    formData.append('pinataMetadata', JSON.stringify(pinataMetadata));

    const pinataOptions = {
      public: true
    };
    formData.append('pinataOptions', JSON.stringify(pinataOptions));

    const response = await axios.post(
      'https://api.pinata.cloud/pinning/pinFileToIPFS',
      formData,
      {
        headers: {
          'Content-Type': `multipart/form-data`,
          'pinata_api_key': pinataApiKey,
          'pinata_secret_api_key': pinataSecretKey
        }
      }
    );

    const ipfsHash = response.data.IpfsHash;

    // Clean up uploaded file
    fs.unlinkSync(file.path);

    res.json({
      success: true,
      data: {
        ipfsHash,
        ipfsUrl: `https://gateway.pinata.cloud/ipfs/${ipfsHash}`,
        fileName: file.originalname,
        fileSize: file.size,
        mimeType: file.mimetype,
        pinataResponse: response.data
      }
    });

  } catch (error) {
    console.error('IPFS Upload Error:', error.message);

    // Clean up file on error
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    res.status(500).json({
      success: false,
      error: 'Failed to upload to IPFS',
      details: error.message
    });
  }
});

// ============================================
// IPFS Metadata Fetch
// ============================================

/**
 * GET /api/credits/metadata/:ipfsHash
 * Fetch metadata from IPFS
 */
app.get('/api/credits/metadata/:ipfsHash', async (req, res) => {
  const { ipfsHash } = req.params;

  try {
    // Try to fetch from Pinata gateway
    const response = await axios.get(
      `https://gateway.pinata.cloud/ipfs/${ipfsHash}`,
      { timeout: 10000 }
    );

    res.json({
      success: true,
      data: response.data
    });

  } catch (error) {
    // Return mock metadata for demo purposes
    console.log('IPFS fetch failed, returning mock data:', error.message);

    res.json({
      success: true,
      data: {
        projectName: `Carbon Project ${ipfsHash.substr(0, 8)}`,
        description: 'Verified carbon offset project with blockchain-backed certification',
        projectType: 'Reforestation',
        location: 'Amazon Basin, Brazil',
        areaSqMeters: 50000,
        estimatedCarbonKg: 25000,
        verificationDate: new Date().toISOString(),
        verifier: 'Carbon Credit Verification Authority',
        methodology: 'VM0009 - Methodology for Carbon Sequestration in Afforestation/Reforestation',
        validUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
        images: [],
        documents: {
          verificationReport: `ipfs://${ipfsHash}/report.pdf`,
          methodologyDoc: `ipfs://${ipfsHash}/methodology.pdf`
        },
        note: 'Mock metadata returned (IPFS content not available)'
      }
    });
  }
});

// ============================================
// Market Stats
// ============================================

/**
 * GET /api/market-stats
 * Return mock market data
 */
app.get('/api/market-stats', async (req, res) => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 500));

  res.json({
    success: true,
    data: {
      avgPricePerTon: {
        value: 45.50,
        currency: 'USD',
        change24h: '+2.3%'
      },
      totalVolumeTraded: {
        value: 1250000,
        unit: 'kg CO2',
        change24h: '+5.7%'
      },
      topProjects: [
        { name: 'Amazon Reforestation Initiative', percentage: 28 },
        { name: 'Solar Farm Network - India', percentage: 22 },
        { name: 'Wind Energy - North Sea', percentage: 18 },
        { name: 'Methane Capture - Landfills', percentage: 15 },
        { name: 'Ocean Conservation Project', percentage: 17 }
      ],
      marketTrends: {
        weeklyVolume: [120, 145, 132, 167, 189, 156, 178],
        avgPriceHistory: [42, 43, 44, 45, 46, 45, 45.5]
      },
      lastUpdated: new Date().toISOString()
    }
  });
});

// ============================================
// Health Check
// ============================================

app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// ============================================
// Error Handling
// ============================================

app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    success: false,
    error: 'Internal server error'
  });
});

// ============================================
// Start Server
// ============================================

app.listen(PORT, () => {
  console.log('===========================================');
  console.log(`🚀 Carbon Credit Backend running on port ${PORT}`);
  console.log(`📡 API available at http://localhost:${PORT}/api`);
  console.log('===========================================');
  console.log('Available endpoints:');
  console.log('  POST /api/verify-carbon     - AI carbon verification');
  console.log('  POST /api/upload-ipfs       - Upload to IPFS');
  console.log('  GET  /api/credits/metadata  - Fetch IPFS metadata');
  console.log('  GET  /api/market-stats      - Market statistics');
  console.log('  GET  /api/health            - Health check');
  console.log('===========================================');
});

module.exports = app;
