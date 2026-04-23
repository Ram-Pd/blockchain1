import { useState, useEffect } from 'react';
import { Package, TrendingUp, CheckCircle, ArrowRight, Users } from 'lucide-react';
import { useWeb3 } from '../hooks/useWeb3';
import { Card, CreditCard, Button, ToastContainer, Modal, ConfirmModal, TransactionPendingModal } from '../components';
import { getCreditsByOwner, listCredit, retireCredit, transferCredit, getCreditHistory } from '../utils/contractUtils';

const MyCredits = () => {
  const { account, isConnected, connectWallet, contract } = useWeb3();
  const [credits, setCredits] = useState([]);
  const [filteredCredits, setFilteredCredits] = useState([]);
  const [activeTab, setActiveTab] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [toasts, setToasts] = useState([]);

  // Modal states
  const [selectedCredit, setSelectedCredit] = useState(null);
  const [showListModal, setShowListModal] = useState(false);
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [showRetireModal, setShowRetireModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [listPrice, setListPrice] = useState('');
  const [transferAddress, setTransferAddress] = useState('');
  const [creditHistory, setCreditHistory] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [txHash, setTxHash] = useState(null);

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

  // Fetch user credits
  useEffect(() => {
    const fetchCredits = async () => {
      if (!isConnected || !account) {
        setCredits([]);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);

      if (contract) {
        const result = await getCreditsByOwner(contract, account);
        if (result.success) {
          setCredits(result.data);
        } else {
          addToast('error', result.error || 'Failed to fetch credits');
        }
      } else {
        // Mock data for demo
        const mockCredits = [
          {
            id: '1',
            owner: account || '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb',
            carbonAmount: '25000',
            projectLocation: 'Amazon Basin, Brazil',
            projectType: 'Reforestation',
            verificationIPFSHash: 'QmX7Kd9fJ3pL2mN8qR5tU6vW9xY1zA2bC3dE4fG5hI6jK',
            mintedAt: new Date().toISOString(),
            isRetired: false,
            status: 'Minted',
            price: '0',
          },
          {
            id: '2',
            owner: account || '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb',
            carbonAmount: '50000',
            projectLocation: 'Rajasthan, India',
            projectType: 'Solar',
            verificationIPFSHash: 'QmY8Le0gK4qM3nO9rS6uV7wX0yZ2aB3cD4eF5gH6iJ7kL',
            mintedAt: new Date(Date.now() - 86400000).toISOString(),
            isRetired: false,
            status: 'Listed',
            price: '0.8',
          },
          {
            id: '3',
            owner: account || '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb',
            carbonAmount: '15000',
            projectLocation: 'Texas, USA',
            projectType: 'Methane Capture',
            verificationIPFSHash: 'QmZ9Mf1hL5rN4oP0sT7vW8xY1zA2bC3dE4fG5hI6jK7lM',
            mintedAt: new Date(Date.now() - 172800000).toISOString(),
            isRetired: true,
            status: 'Retired',
            price: '0',
          },
        ];
        setCredits(mockCredits);
      }

      setIsLoading(false);
    };

    fetchCredits();
  }, [isConnected, account, contract]);

  // Filter credits by tab
  useEffect(() => {
    switch (activeTab) {
      case 'listed':
        setFilteredCredits(credits.filter((c) => c.status === 'Listed'));
        break;
      case 'unlisted':
        setFilteredCredits(credits.filter((c) => c.status === 'Minted' || c.status === 'Transferred'));
        break;
      case 'retired':
        setFilteredCredits(credits.filter((c) => c.isRetired || c.status === 'Retired'));
        break;
      default:
        setFilteredCredits(credits);
    }
  }, [credits, activeTab]);

  // List credit actions
  const handleListClick = (credit) => {
    setSelectedCredit(credit);
    setShowListModal(true);
  };

  const handleListConfirm = async () => {
    if (!selectedCredit || !contract) return;

    setIsProcessing(true);
    const result = await listCredit(contract, selectedCredit.id, listPrice);

    if (result.success) {
      setTxHash(result.data.txHash);
      addToast('success', 'Credit listed for sale!');
      setCredits((prev) =>
        prev.map((c) =>
          c.id === selectedCredit.id ? { ...c, status: 'Listed', price: listPrice } : c
        )
      );
      setShowListModal(false);
      setListPrice('');
    } else {
      addToast('error', result.error || 'Failed to list credit');
    }

    setIsProcessing(false);
  };

  // Transfer credit actions
  const handleTransferClick = (credit) => {
    setSelectedCredit(credit);
    setShowTransferModal(true);
  };

  const handleTransferConfirm = async () => {
    if (!selectedCredit || !contract) return;

    setIsProcessing(true);
    const result = await transferCredit(contract, selectedCredit.id, transferAddress);

    if (result.success) {
      setTxHash(result.data.txHash);
      addToast('success', 'Credit transferred!');
      setCredits((prev) => prev.filter((c) => c.id !== selectedCredit.id));
      setShowTransferModal(false);
      setTransferAddress('');
    } else {
      addToast('error', result.error || 'Failed to transfer credit');
    }

    setIsProcessing(false);
  };

  // Retire credit actions
  const handleRetireClick = (credit) => {
    setSelectedCredit(credit);
    setShowRetireModal(true);
  };

  const handleRetireConfirm = async () => {
    if (!selectedCredit || !contract) return;

    setIsProcessing(true);
    const result = await retireCredit(contract, selectedCredit.id);

    if (result.success) {
      setTxHash(result.data.txHash);
      addToast('success', 'Credit retired successfully!');
      setCredits((prev) =>
        prev.map((c) =>
          c.id === selectedCredit.id ? { ...c, isRetired: true, status: 'Retired' } : c
        )
      );
      setShowRetireModal(false);
    } else {
      addToast('error', result.error || 'Failed to retire credit');
    }

    setIsProcessing(false);
  };

  // View history actions
  const handleViewHistoryClick = async (credit) => {
    setSelectedCredit(credit);
    setShowHistoryModal(true);

    if (contract) {
      const result = await getCreditHistory(contract, credit.id);
      if (result.success) {
        setCreditHistory(result.data);
      }
    } else {
      // Mock history
      setCreditHistory([
        '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb',
        '0x8Ba1f109551bD432803012645Hac136c22C501e',
      ]);
    }
  };

  const tabs = [
    { id: 'all', label: 'All', icon: <Package size={18} /> },
    { id: 'listed', label: 'Listed', icon: <TrendingUp size={18} /> },
    { id: 'unlisted', label: 'Unlisted', icon: <Package size={18} /> },
    { id: 'retired', label: 'Retired', icon: <CheckCircle size={18} /> },
  ];

  const truncateAddress = (addr) => {
    if (!addr) return '';
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  return (
    <div className="pt-24 pb-24 bg-cream min-h-screen">
      <div className="max-w-content mx-auto px-6 lg:px-8">
        {/* Header */}
        <div className="mb-12">
          <h1 className="font-serif text-4xl text-forest-green mb-2">
            My Carbon Credits
          </h1>
          <p className="text-text-muted">
            Manage and track your carbon credit portfolio
          </p>
        </div>

        {/* Wallet Connection */}
        {!isConnected && (
          <Card className="mb-8 text-center">
            <h2 className="font-serif text-xl text-forest-green mb-4">
              Connect your wallet
            </h2>
            <p className="text-text-muted mb-6">
              Connect MetaMask to view and manage your carbon credits
            </p>
            <Button onClick={connectWallet}>Connect Wallet</Button>
          </Card>
        )}

        {/* Stats Summary */}
        {isConnected && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
            <Card className="text-center">
              <p className="text-3xl font-serif text-forest-green">
                {credits.length}
              </p>
              <p className="text-xs text-text-muted uppercase tracking-wider mt-1">
                Total Credits
              </p>
            </Card>
            <Card className="text-center">
              <p className="text-3xl font-serif text-forest-green">
                {credits.filter((c) => c.status === 'Listed').length}
              </p>
              <p className="text-xs text-text-muted uppercase tracking-wider mt-1">
                Listed
              </p>
            </Card>
            <Card className="text-center">
              <p className="text-3xl font-serif text-forest-green">
                {credits.filter((c) => c.isRetired).length}
              </p>
              <p className="text-xs text-text-muted uppercase tracking-wider mt-1">
                Retired
              </p>
            </Card>
            <Card className="text-center">
              <p className="text-3xl font-serif text-forest-green">
                {credits.reduce((sum, c) => sum + Number(c.carbonAmount), 0).toLocaleString()}
              </p>
              <p className="text-xs text-text-muted uppercase tracking-wider mt-1">
                Kg CO₂
              </p>
            </Card>
          </div>
        )}

        {/* Tabs */}
        {isConnected && (
          <>
            <div className="flex gap-2 mb-8 border-b border-sage-dark">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors ${
                    activeTab === tab.id
                      ? 'text-medium-green border-b-2 border-medium-green'
                      : 'text-text-muted hover:text-forest-green'
                  }`}
                >
                  {tab.icon}
                  {tab.label}
                  {tab.id === 'all' && (
                    <span className="bg-sage-dark/30 px-2 py-0.5 rounded-full text-xs">
                      {credits.length}
                    </span>
                  )}
                </button>
              ))}
            </div>

            {/* Credits Grid */}
            {isLoading ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map((i) => (
                  <Card key={i}>
                    <div className="animate-pulse space-y-4">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-sage-dark/30 rounded-full"></div>
                        <div className="flex-grow space-y-2">
                          <div className="h-4 bg-sage-dark/30 rounded w-32"></div>
                          <div className="h-3 bg-sage-dark/30 rounded w-20"></div>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <div className="h-3 bg-sage-dark/30 rounded"></div>
                        <div className="h-3 bg-sage-dark/30 rounded w-4/5"></div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            ) : filteredCredits.length === 0 ? (
              <Card className="text-center py-16">
                <Package size={48} className="mx-auto text-sage-dark mb-4" />
                <h3 className="font-serif text-xl text-forest-green mb-2">
                  No credits found
                </h3>
                <p className="text-text-muted mb-4">
                  {activeTab === 'all'
                    ? "You don't own any carbon credits yet"
                    : `No ${activeTab} credits`}
                </p>
                {activeTab === 'all' && (
                  <a href="/mint">
                    <Button showArrow>Mint Your First Credit</Button>
                  </a>
                )}
              </Card>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredCredits.map((credit) => (
                  <CreditCard
                    key={credit.id}
                    credit={{
                      ...credit,
                      projectType: credit.projectType || 'Reforestation',
                    }}
                    showActions
                    onList={handleListClick}
                    onTransfer={handleTransferClick}
                    onRetire={handleRetireClick}
                    onViewHistory={handleViewHistoryClick}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* List for Sale Modal */}
      <Modal
        isOpen={showListModal}
        onClose={() => {
          setShowListModal(false);
          setSelectedCredit(null);
          setListPrice('');
        }}
        title="List Credit for Sale"
      >
        {selectedCredit && (
          <div>
            <div className="bg-sage-green/50 p-4 rounded-sm mb-6">
              <p className="font-medium text-forest-green">Credit #{selectedCredit.id}</p>
              <p className="text-sm text-text-muted">{selectedCredit.projectLocation}</p>
              <p className="text-sm mt-2">
                <span className="text-text-muted">Carbon Amount:</span>{' '}
                <span className="font-medium">{Number(selectedCredit.carbonAmount).toLocaleString()} kg</span>
              </p>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-forest-green mb-2">
                Price (ETH)
              </label>
              <input
                type="number"
                step="0.01"
                value={listPrice}
                onChange={(e) => setListPrice(e.target.value)}
                placeholder="0.5"
                className="input"
                autoFocus
              />
            </div>

            <div className="flex gap-4">
              <Button
                variant="secondary"
                onClick={() => {
                  setShowListModal(false);
                  setSelectedCredit(null);
                  setListPrice('');
                }}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                onClick={handleListConfirm}
                disabled={!listPrice}
                loading={isProcessing}
                className="flex-1"
              >
                List Credit
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Transfer Modal */}
      <Modal
        isOpen={showTransferModal}
        onClose={() => {
          setShowTransferModal(false);
          setSelectedCredit(null);
          setTransferAddress('');
        }}
        title="Transfer Credit"
      >
        {selectedCredit && (
          <div>
            <div className="bg-sage-green/50 p-4 rounded-sm mb-6">
              <p className="font-medium text-forest-green">Credit #{selectedCredit.id}</p>
              <p className="text-sm text-text-muted">{selectedCredit.projectLocation}</p>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-forest-green mb-2">
                Recipient Address
              </label>
              <input
                type="text"
                value={transferAddress}
                onChange={(e) => setTransferAddress(e.target.value)}
                placeholder="0x..."
                className="input font-mono text-sm"
                autoFocus
              />
            </div>

            <div className="flex gap-4">
              <Button
                variant="secondary"
                onClick={() => {
                  setShowTransferModal(false);
                  setSelectedCredit(null);
                  setTransferAddress('');
                }}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                onClick={handleTransferConfirm}
                disabled={!transferAddress || !transferAddress.startsWith('0x')}
                loading={isProcessing}
                className="flex-1"
              >
                Transfer
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Retire Modal */}
      <Modal
        isOpen={showRetireModal}
        onClose={() => {
          setShowRetireModal(false);
          setSelectedCredit(null);
        }}
        title="Retire Credit"
      >
        {selectedCredit && (
          <div>
            <div className="bg-sage-green/50 p-4 rounded-sm mb-6">
              <p className="font-medium text-forest-green">Credit #{selectedCredit.id}</p>
              <p className="text-sm text-text-muted">{selectedCredit.projectLocation}</p>
              <p className="text-sm mt-2">
                <span className="text-text-muted">Carbon Amount:</span>{' '}
                <span className="font-medium">{Number(selectedCredit.carbonAmount).toLocaleString()} kg</span>
              </p>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-sm mb-6">
              <p className="text-sm text-yellow-800">
                <strong>Warning:</strong> Retiring a credit is permanent and cannot be undone.
                The credit will be permanently removed from circulation.
              </p>
            </div>

            <div className="flex gap-4">
              <Button
                variant="secondary"
                onClick={() => {
                  setShowRetireModal(false);
                  setSelectedCredit(null);
                }}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                onClick={handleRetireConfirm}
                loading={isProcessing}
                variant="danger"
                className="flex-1"
              >
                Confirm Retirement
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* History Modal */}
      <Modal
        isOpen={showHistoryModal}
        onClose={() => {
          setShowHistoryModal(false);
          setSelectedCredit(null);
          setCreditHistory([]);
        }}
        title="Ownership History"
      >
        {selectedCredit && (
          <div>
            <div className="bg-sage-green/50 p-4 rounded-sm mb-6">
              <p className="font-medium text-forest-green">Credit #{selectedCredit.id}</p>
              <p className="text-sm text-text-muted">{selectedCredit.projectLocation}</p>
            </div>

            <div className="space-y-4">
              <h4 className="text-sm font-medium text-forest-green mb-4">Ownership Chain</h4>
              {creditHistory.length > 0 ? (
                <div className="space-y-3">
                  {creditHistory.map((owner, idx) => (
                    <div key={idx} className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-sage-green flex items-center justify-center text-xs font-medium text-forest-green">
                        {idx + 1}
                      </div>
                      <div className="flex-grow bg-sage-green/30 p-3 rounded-sm">
                        <p className="font-mono text-sm text-forest-green">
                          {truncateAddress(owner)}
                        </p>
                        <p className="text-xs text-text-muted">
                          {idx === 0 ? 'Original Minter' : idx === creditHistory.length - 1 ? 'Current Owner' : 'Previous Owner'}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-text-muted text-center py-8">
                  No ownership history available
                </p>
              )}
            </div>
          </div>
        )}
      </Modal>

      <TransactionPendingModal
        txHash={isProcessing ? null : txHash}
        onClose={() => setTxHash(null)}
      />

      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </div>
  );
};

export default MyCredits;
