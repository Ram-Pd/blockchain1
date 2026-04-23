import { useState } from 'react';
import { Upload, CheckCircle, AlertCircle, FileText, Sparkles } from 'lucide-react';
import { useWeb3 } from '../hooks/useWeb3';
import { Button, Card, ToastContainer, Modal, TransactionPendingModal } from '../components';
import { mintCredit as mintCreditFn, estimateMintGas } from '../utils/contractUtils';
import axios from 'axios';

const BACKEND_URL = import.meta.env.REACT_APP_BACKEND_URL || 'http://localhost:5000';

const Mint = () => {
  const { account, isConnected, connectWallet, contract } = useWeb3();

  const [formData, setFormData] = useState({
    projectName: '',
    location: '',
    carbonAmount: '',
    projectType: 'Reforestation',
    areaSqMeters: '',
    sensorData: '',
  });

  const [file, setFile] = useState(null);
  const [ipfsHash, setIpfsHash] = useState(null);
  const [aiVerification, setAiVerification] = useState(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isMinting, setIsMinting] = useState(false);
  const [txHash, setTxHash] = useState(null);
  const [gasEstimate, setGasEstimate] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const addToast = (type, message) => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5000);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
    }
  };

  const uploadToIPFS = async () => {
    if (!file) {
      addToast('error', 'Please select a file to upload');
      return null;
    }

    setIsUploading(true);
    try {
      const formDataUpload = new FormData();
      formDataUpload.append('file', file);

      const response = await axios.post(`${BACKEND_URL}/api/upload-ipfs`, formDataUpload, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.data.success) {
        setIpfsHash(response.data.data.ipfsHash);
        addToast('success', 'File uploaded to IPFS successfully');
        return response.data.data.ipfsHash;
      } else {
        throw new Error('Upload failed');
      }
    } catch (error) {
      console.error('IPFS upload error:', error);
      addToast('error', 'Failed to upload to IPFS');
      return null;
    } finally {
      setIsUploading(false);
    }
  };

  const runAIVerification = async () => {
    if (!formData.location || !formData.projectType || !formData.areaSqMeters) {
      addToast('error', 'Please fill in location, project type, and area');
      return;
    }

    // Validate sensorData JSON before sending
    let parsedSensorData = null;
    if (formData.sensorData) {
      try {
        parsedSensorData = JSON.parse(formData.sensorData);
      } catch (parseError) {
        addToast('error', 'Invalid JSON in sensor data field');
        return;
      }
    }

    setIsVerifying(true);
    try {
      const response = await axios.post(`${BACKEND_URL}/api/verify-carbon`, {
        location: formData.location,
        projectType: formData.projectType,
        areaSqMeters: Number(formData.areaSqMeters),
        sensorData: parsedSensorData,
      });

      if (response.data.success) {
        setAiVerification(response.data.data);
        // Auto-fill carbon amount based on AI estimate
        setFormData((prev) => ({
          ...prev,
          carbonAmount: response.data.data.estimatedCarbonKg.toString(),
        }));
        addToast('success', 'AI verification completed');
      } else {
        throw new Error('Verification failed');
      }
    } catch (error) {
      console.error('AI verification error:', error);
      addToast('error', 'AI verification failed');
    } finally {
      setIsVerifying(false);
    }
  };

  const handleMint = async () => {
    if (!isConnected) {
      addToast('error', 'Please connect your wallet first');
      await connectWallet();
      return;
    }

    if (!formData.carbonAmount || !formData.location || !ipfsHash) {
      addToast('error', 'Please fill in all required fields and upload verification document');
      return;
    }

    setIsMinting(true);

    // Estimate gas first
    const gasResult = await estimateMintGas(contract, formData.carbonAmount, formData.location, ipfsHash);
    if (gasResult.success) {
      setGasEstimate(gasResult.data.gasEstimate);
    }

    const result = await mintCreditFn(
      contract,
      Number(formData.carbonAmount),
      formData.location,
      ipfsHash
    );

    if (result.success) {
      setTxHash(result.data.txHash);
      setShowSuccessModal(true);
      addToast('success', `Credit #${result.data.creditId} minted successfully!`);

      // Reset form
      setFormData({
        projectName: '',
        location: '',
        carbonAmount: '',
        projectType: 'Reforestation',
        areaSqMeters: '',
        sensorData: '',
      });
      setFile(null);
      setIpfsHash(null);
      setAiVerification(null);
    } else {
      addToast('error', result.error || 'Failed to mint credit');
    }

    setIsMinting(false);
  };

  const projectTypes = ['Reforestation', 'Solar', 'Wind', 'Ocean', 'Methane Capture'];

  return (
    <div className="pt-32 pb-24 bg-cream min-h-screen">
      <div className="max-w-3xl mx-auto px-6 lg:px-8">
        {/* Header */}
        <div className="mb-12">
          <h1 className="font-serif text-4xl text-forest-green mb-2">
            Mint Carbon Credit
          </h1>
          <p className="text-text-muted">
            Create a new blockchain-verified carbon credit from your offset project
          </p>
        </div>

        {/* Wallet Connection */}
        {!isConnected && (
          <Card className="mb-8 text-center">
            <h2 className="font-serif text-xl text-forest-green mb-4">
              Connect your wallet
            </h2>
            <Button onClick={connectWallet}>Connect Wallet</Button>
          </Card>
        )}

        {/* Main Form */}
        <Card className="mb-8">
          <h2 className="font-serif text-xl text-forest-green mb-6">
            Project Details
          </h2>

          <div className="space-y-6">
            {/* Project Name */}
            <div>
              <label className="block text-sm font-medium text-forest-green mb-2">
                Project Name
              </label>
              <input
                type="text"
                name="projectName"
                value={formData.projectName}
                onChange={handleInputChange}
                placeholder="e.g., Amazon Reforestation Project Alpha"
                className="input"
              />
            </div>

            {/* Location */}
            <div>
              <label className="block text-sm font-medium text-forest-green mb-2">
                Project Location
              </label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleInputChange}
                placeholder="e.g., Amazon Basin, Brazil"
                className="input"
              />
            </div>

            {/* Project Type & Area */}
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-forest-green mb-2">
                  Project Type
                </label>
                <select
                  name="projectType"
                  value={formData.projectType}
                  onChange={handleInputChange}
                  className="select"
                >
                  {projectTypes.map((type) => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-forest-green mb-2">
                  Project Area (sq meters)
                </label>
                <input
                  type="number"
                  name="areaSqMeters"
                  value={formData.areaSqMeters}
                  onChange={handleInputChange}
                  placeholder="e.g., 50000"
                  className="input"
                />
              </div>
            </div>

            {/* AI Verification */}
            <div className="bg-sage-green/50 p-6 rounded-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <Sparkles size={24} className="text-medium-green" />
                  <h3 className="font-medium text-forest-green">
                    AI Carbon Estimation
                  </h3>
                </div>
                <Button
                  variant="secondary"
                  onClick={runAIVerification}
                  loading={isVerifying}
                >
                  {isVerifying ? 'Analyzing...' : 'Run AI Analysis'}
                </Button>
              </div>

              {aiVerification && (
                <div className="grid md:grid-cols-3 gap-4 mt-4">
                  <div className="bg-white p-4 rounded-sm">
                    <p className="text-xs text-text-muted mb-1">Estimated Carbon</p>
                    <p className="text-lg font-serif text-forest-green">
                      {aiVerification.estimatedCarbonKg.toLocaleString()} kg
                    </p>
                  </div>
                  <div className="bg-white p-4 rounded-sm">
                    <p className="text-xs text-text-muted mb-1">Confidence Score</p>
                    <p className="text-lg font-serif text-forest-green">
                      {aiVerification.confidenceScore}%
                    </p>
                  </div>
                  <div className="bg-white p-4 rounded-sm">
                    <p className="text-xs text-text-muted mb-1">Verification ID</p>
                    <p className="text-sm font-mono text-forest-green truncate">
                      {aiVerification.verificationId}
                    </p>
                  </div>
                </div>
              )}

              <div className="mt-4">
                <label className="block text-xs text-text-muted mb-2">
                  Sensor Data (JSON, optional)
                </label>
                <textarea
                  name="sensorData"
                  value={formData.sensorData}
                  onChange={handleInputChange}
                  placeholder='{"averageTemperature": 25, "humidity": 65}'
                  className="textarea text-sm"
                  rows={2}
                />
              </div>
            </div>

            {/* Carbon Amount */}
            <div>
              <label className="block text-sm font-medium text-forest-green mb-2">
                Carbon Amount (kg CO₂) *
              </label>
              <input
                type="number"
                name="carbonAmount"
                value={formData.carbonAmount}
                onChange={handleInputChange}
                placeholder="e.g., 25000"
                className="input"
                required
              />
              <p className="text-xs text-text-muted mt-1">
                Total carbon offset in kilograms of CO₂ equivalent
              </p>
            </div>
          </div>
        </Card>

        {/* Document Upload */}
        <Card className="mb-8">
          <h2 className="font-serif text-xl text-forest-green mb-6">
            Verification Document
          </h2>

          <div className="border-2 border-dashed border-sage-dark rounded-sm p-8 text-center">
            <input
              type="file"
              id="file-upload"
              onChange={handleFileChange}
              accept=".pdf,.png,.jpg,.jpeg"
              className="hidden"
            />
            <label htmlFor="file-upload" className="cursor-pointer">
              <Upload size={48} className="mx-auto text-sage-dark mb-4" />
              <p className="text-forest-green mb-2">
                {file ? file.name : 'Drop your verification document here'}
              </p>
              <p className="text-sm text-text-muted">
                PDF, PNG, or JPG (max 10MB)
              </p>
            </label>

            {file && (
              <div className="mt-4 flex items-center justify-center gap-2">
                <CheckCircle size={16} className="text-medium-green" />
                <span className="text-sm text-medium-green">
                  {file.name} ({(file.size / 1024).toFixed(1)} KB)
                </span>
              </div>
            )}

            {file && !ipfsHash && (
              <Button
                variant="secondary"
                onClick={uploadToIPFS}
                loading={isUploading}
                className="mt-4"
              >
                Upload to IPFS
              </Button>
            )}

            {ipfsHash && (
              <div className="mt-4 bg-sage-green/50 p-4 rounded-sm">
                <div className="flex items-center gap-2 text-medium-green">
                  <CheckCircle size={18} />
                  <span className="text-sm font-medium">Uploaded to IPFS</span>
                </div>
                <p className="text-xs font-mono mt-2 text-text-muted break-all">
                  {ipfsHash}
                </p>
                <a
                  href={`https://gateway.pinata.cloud/ipfs/${ipfsHash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-medium-green hover:underline mt-2 inline-block"
                >
                  View on IPFS →
                </a>
              </div>
            )}
          </div>
        </Card>

        {/* Gas Estimate */}
        {gasEstimate && (
          <Card className="mb-8 bg-sage-green/30">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <FileText size={20} className="text-medium-green" />
                <span className="text-sm text-forest-green">
                  Estimated Gas: {Number(gasEstimate).toLocaleString()}
                </span>
              </div>
            </div>
          </Card>
        )}

        {/* Submit Button */}
        <div className="sticky bottom-6">
          <Button
            onClick={handleMint}
            loading={isMinting}
            disabled={!isConnected}
            showArrow
            className="w-full"
          >
            {isConnected ? 'Mint Carbon Credit' : 'Connect Wallet to Mint'}
          </Button>
        </div>
      </div>

      {/* Success Modal */}
      <Modal
        isOpen={showSuccessModal}
        onClose={() => setShowSuccessModal(false)}
        title="Credit Minted Successfully!"
      >
        <div className="text-center py-4">
          <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
            <CheckCircle size={32} className="text-green-600" />
          </div>
          <p className="text-text-muted mb-6">
            Your carbon credit has been minted on the blockchain.
          </p>
          <a
            href={`https://mumbai.polygonscan.com/tx/${txHash}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-medium-green hover:underline text-sm inline-flex items-center gap-1"
          >
            View Transaction →
          </a>
        </div>
      </Modal>

      <TransactionPendingModal
        txHash={isMinting ? null : txHash}
        onClose={() => {}}
      />

      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </div>
  );
};

export default Mint;
