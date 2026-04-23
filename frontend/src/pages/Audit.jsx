import { useState, useEffect } from 'react';
import { Search, FileText, CheckCircle, Clock, Users, Download, ExternalLink, Activity } from 'lucide-react';
import { useWeb3 } from '../hooks/useWeb3';
import { Card, Button, ToastContainer, Modal } from '../components';
import { getCredit, getCreditHistory } from '../utils/contractUtils';

const Audit = () => {
  const { contract } = useWeb3();
  const [searchId, setSearchId] = useState('');
  const [creditData, setCreditData] = useState(null);
  const [creditHistory, setCreditHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [recentEvents, setRecentEvents] = useState([]);
  const [toasts, setToasts] = useState([]);
  const [showCertificateModal, setShowCertificateModal] = useState(false);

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

  // Mock recent events
  useEffect(() => {
    setRecentEvents([
      {
        id: 1,
        type: 'CreditMinted',
        creditId: '1247',
        from: '0x000...000',
        to: '0x742d...f0bEb',
        timestamp: '2 min ago',
        txHash: '0xabc123...',
      },
      {
        id: 2,
        type: 'CreditPurchased',
        creditId: '1246',
        from: '0x8Ba1...501e',
        to: '0x9Cb2...12f',
        timestamp: '15 min ago',
        txHash: '0xdef456...',
      },
      {
        id: 3,
        type: 'CreditRetired',
        creditId: '1245',
        from: '0xADc3...723g',
        to: '0x000...000',
        timestamp: '1 hour ago',
        txHash: '0xghi789...',
      },
      {
        id: 4,
        type: 'CreditListed',
        creditId: '1244',
        from: '0xBEd4...834h',
        to: 'Marketplace',
        timestamp: '2 hours ago',
        txHash: '0xjkl012...',
      },
      {
        id: 5,
        type: 'CreditTransferred',
        creditId: '1243',
        from: '0xCFf5...945i',
        to: '0xDGg6...056j',
        timestamp: '3 hours ago',
        txHash: '0xmno345...',
      },
      {
        id: 6,
        type: 'CreditMinted',
        creditId: '1242',
        from: '0x000...000',
        to: '0xEHh7...167k',
        timestamp: '4 hours ago',
        txHash: '0xpqr678...',
      },
      {
        id: 7,
        type: 'CreditPurchased',
        creditId: '1241',
        from: '0xFIi8...278l',
        to: '0xGJj9...389m',
        timestamp: '5 hours ago',
        txHash: '0xstu901...',
      },
      {
        id: 8,
        type: 'CreditTransferred',
        creditId: '1240',
        from: '0xHKk0...490n',
        to: '0xILl1...501o',
        timestamp: '6 hours ago',
        txHash: '0xvwx234...',
      },
    ]);
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();

    if (!searchId) {
      addToast('error', 'Please enter a credit ID');
      return;
    }

    setIsLoading(true);
    setCreditData(null);
    setCreditHistory([]);

    try {
      if (contract) {
        const creditResult = await getCredit(contract, searchId);
        if (creditResult.success) {
          setCreditData(creditResult.data);

          const historyResult = await getCreditHistory(contract, searchId);
          if (historyResult.success) {
            setCreditHistory(historyResult.data);
          }
        } else {
          addToast('error', creditResult.error || 'Credit not found');
        }
      } else {
        // Mock data for demo
        const mockCredit = {
          id: searchId,
          owner: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb',
          carbonAmount: '25000',
          projectLocation: 'Amazon Basin, Brazil',
          projectType: 'Reforestation',
          verificationIPFSHash: 'QmX7Kd9fJ3pL2mN8qR5tU6vW9xY1zA2bC3dE4fG5hI6jK',
          mintedAt: new Date(Date.now() - 86400000 * 30).toISOString(),
          isRetired: false,
          status: 'Listed',
          price: '0.5',
        };
        setCreditData(mockCredit);
        setCreditHistory([
          '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb',
          '0x8Ba1f109551bD432803012645Hac136c22C501e',
        ]);
        addToast('success', 'Credit found');
      }
    } catch (error) {
      console.error('Search error:', error);
      addToast('error', 'Failed to fetch credit data');
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      Minted: 'bg-green-100 text-green-800',
      Listed: 'bg-yellow-100 text-yellow-800',
      Transferred: 'bg-blue-100 text-blue-800',
      Retired: 'bg-gray-100 text-gray-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getEventTypeColor = (type) => {
    const colors = {
      CreditMinted: 'text-green-600 bg-green-50',
      CreditPurchased: 'text-blue-600 bg-blue-50',
      CreditRetired: 'text-gray-600 bg-gray-50',
      CreditListed: 'text-yellow-600 bg-yellow-50',
      CreditTransferred: 'text-purple-600 bg-purple-50',
    };
    return colors[type] || 'text-gray-600 bg-gray-50';
  };

  const truncateAddress = (addr) => {
    if (!addr) return '';
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  const generateCertificate = () => {
    setShowCertificateModal(true);
  };

  const downloadCertificate = () => {
    // In a real app, this would generate a PDF
    addToast('success', 'Certificate downloaded!');
    setShowCertificateModal(false);
  };

  return (
    <div className="pt-24 pb-24 bg-cream min-h-screen">
      <div className="max-w-content mx-auto px-6 lg:px-8">
        {/* Header */}
        <div className="mb-12">
          <h1 className="font-serif text-4xl text-forest-green mb-2">
            Audit Trail
          </h1>
          <p className="text-text-muted">
            Verify and track carbon credits on the blockchain
          </p>
        </div>

        {/* Search Section */}
        <Card className="mb-12">
          <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4">
            <div className="flex-grow">
              <label className="block text-sm font-medium text-forest-green mb-2">
                Search by Credit ID
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={searchId}
                  onChange={(e) => setSearchId(e.target.value)}
                  placeholder="Enter credit ID (e.g., 1247)"
                  className="input pr-12"
                />
                <Search
                  size={20}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-text-muted"
                />
              </div>
            </div>
            <div className="flex items-end">
              <Button type="submit" loading={isLoading} showArrow>
                Search
              </Button>
            </div>
          </form>
        </Card>

        {/* Credit Details */}
        {creditData && (
          <div className="mb-12">
            <h2 className="font-serif text-2xl text-forest-green mb-6">
              Credit Details
            </h2>

            <div className="grid md:grid-cols-2 gap-8">
              {/* Main Info Card */}
              <Card>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif text-xl text-forest-green">
                      Credit #{creditData.id}
                    </h3>
                    <span className={`badge ${getStatusColor(creditData.status)}`}>
                      {creditData.status}
                    </span>
                  </div>

                  <div className="border-t border-sage-dark pt-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-text-muted mb-1">Carbon Amount</p>
                        <p className="font-medium text-forest-green">
                          {Number(creditData.carbonAmount).toLocaleString()} kg
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-text-muted mb-1">Project Type</p>
                        <p className="font-medium text-forest-green">
                          {creditData.projectType || 'Reforestation'}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-text-muted mb-1">Location</p>
                        <p className="font-medium text-forest-green text-sm">
                          {creditData.projectLocation}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-text-muted mb-1">Owner</p>
                        <p className="font-mono text-forest-green text-sm">
                          {truncateAddress(creditData.owner)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-text-muted mb-1">Minted Date</p>
                        <p className="font-medium text-forest-green text-sm">
                          {new Date(creditData.mintedAt).toLocaleDateString()}
                        </p>
                      </div>
                      {creditData.price && creditData.price !== '0' && (
                        <div>
                          <p className="text-xs text-text-muted mb-1">Price</p>
                          <p className="font-medium text-forest-green">
                            {creditData.price} ETH
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {creditData.verificationIPFSHash && (
                    <div className="border-t border-sage-dark pt-4">
                      <p className="text-xs text-text-muted mb-2">Verification Document</p>
                      <a
                        href={`https://gateway.pinata.cloud/ipfs/${creditData.verificationIPFSHash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-medium-green hover:underline text-sm inline-flex items-center gap-1"
                      >
                        <ExternalLink size={14} />
                        View on IPFS
                      </a>
                    </div>
                  )}
                </div>
              </Card>

              {/* Lifecycle Timeline */}
              <Card>
                <h3 className="font-serif text-xl text-forest-green mb-6">
                  Lifecycle Timeline
                </h3>

                <div className="relative">
                  {/* Timeline Line */}
                  <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-sage-dark"></div>

                  {/* Timeline Items */}
                  <div className="space-y-6 relative">
                    {/* Minted */}
                    <div className="flex items-start gap-4">
                      <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center flex-shrink-0 z-10">
                        <CheckCircle size={16} className="text-white" />
                      </div>
                      <div>
                        <p className="font-medium text-forest-green">Minted</p>
                        <p className="text-sm text-text-muted">
                          {new Date(creditData.mintedAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    {/* Listed (if applicable) */}
                    {creditData.status === 'Listed' && (
                      <div className="flex items-start gap-4">
                        <div className="w-8 h-8 rounded-full bg-yellow-500 flex items-center justify-center flex-shrink-0 z-10">
                          <Clock size={16} className="text-white" />
                        </div>
                        <div>
                          <p className="font-medium text-forest-green">Listed for Sale</p>
                          <p className="text-sm text-text-muted">
                            {creditData.price} ETH
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Transferred (if history exists) */}
                    {creditHistory.length > 1 && (
                      <div className="flex items-start gap-4">
                        <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center flex-shrink-0 z-10">
                          <Users size={16} className="text-white" />
                        </div>
                        <div>
                          <p className="font-medium text-forest-green">
                            Transferred {creditHistory.length - 1} time(s)
                          </p>
                          <p className="text-sm text-text-muted">
                            {creditHistory.length} total owners
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Retired (if applicable) */}
                    {creditData.isRetired && (
                      <div className="flex items-start gap-4">
                        <div className="w-8 h-8 rounded-full bg-gray-500 flex items-center justify-center flex-shrink-0 z-10">
                          <CheckCircle size={16} className="text-white" />
                        </div>
                        <div>
                          <p className="font-medium text-forest-green">Retired</p>
                          <p className="text-sm text-text-muted">
                            Permanently removed from circulation
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="mt-6 pt-6 border-t border-sage-dark">
                  <Button
                    variant="secondary"
                    onClick={generateCertificate}
                    className="w-full"
                    showArrow={false}
                  >
                    <Download size={18} />
                    Generate Certificate
                  </Button>
                </div>
              </Card>
            </div>

            {/* Ownership History */}
            {creditHistory.length > 0 && (
              <Card className="mt-8">
                <h3 className="font-serif text-xl text-forest-green mb-6">
                  Ownership History
                </h3>
                <div className="space-y-3">
                  {creditHistory.map((owner, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-4 p-4 bg-sage-green/30 rounded-sm"
                    >
                      <div className="w-8 h-8 rounded-full bg-forest-green flex items-center justify-center text-white text-sm font-medium">
                        {idx + 1}
                      </div>
                      <div className="flex-grow">
                        <p className="font-mono text-forest-green">
                          {truncateAddress(owner)}
                        </p>
                        <p className="text-xs text-text-muted">
                          {idx === 0 ? 'Original Minter' : idx === creditHistory.length - 1 ? 'Current Owner' : `Previous Owner #${idx}`}
                        </p>
                      </div>
                      <a
                        href={`https://mumbai.polygonscan.com/address/${owner}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-medium-green hover:underline text-sm inline-flex items-center gap-1"
                      >
                        <ExternalLink size={14} />
                      </a>
                    </div>
                  ))}
                </div>
              </Card>
            )}
          </div>
        )}

        {/* Recent Events Log */}
        <div>
          <h2 className="font-serif text-2xl text-forest-green mb-6">
            Recent Blockchain Events
          </h2>
          <Card>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-sage-dark">
                    <th className="text-left py-4 px-4 text-xs text-text-muted uppercase tracking-wider">
                      Event Type
                    </th>
                    <th className="text-left py-4 px-4 text-xs text-text-muted uppercase tracking-wider">
                      Credit ID
                    </th>
                    <th className="text-left py-4 px-4 text-xs text-text-muted uppercase tracking-wider">
                      From
                    </th>
                    <th className="text-left py-4 px-4 text-xs text-text-muted uppercase tracking-wider">
                      To
                    </th>
                    <th className="text-left py-4 px-4 text-xs text-text-muted uppercase tracking-wider">
                      Time
                    </th>
                    <th className="text-left py-4 px-4 text-xs text-text-muted uppercase tracking-wider">
                      Tx Hash
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {recentEvents.map((event) => (
                    <tr
                      key={event.id}
                      className="border-b border-sage-dark last:border-0 hover:bg-sage-green/30"
                    >
                      <td className="py-4 px-4">
                        <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium ${getEventTypeColor(event.type)}`}>
                          <Activity size={12} />
                          {event.type.replace('Credit', '')}
                        </span>
                      </td>
                      <td className="py-4 px-4 font-medium text-forest-green">
                        #{event.creditId}
                      </td>
                      <td className="py-4 px-4 font-mono text-sm text-text-muted">
                        {truncateAddress(event.from)}
                      </td>
                      <td className="py-4 px-4 font-mono text-sm text-text-muted">
                        {truncateAddress(event.to)}
                      </td>
                      <td className="py-4 px-4 text-sm text-text-muted">
                        {event.timestamp}
                      </td>
                      <td className="py-4 px-4">
                        <a
                          href={`https://mumbai.polygonscan.com/tx/${event.txHash}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-medium-green hover:underline text-sm inline-flex items-center gap-1"
                        >
                          {event.txHash.slice(0, 10)}...
                          <ExternalLink size={12} />
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </div>

      {/* Certificate Modal */}
      <Modal
        isOpen={showCertificateModal}
        onClose={() => setShowCertificateModal(false)}
        title="Carbon Offset Certificate"
      >
        {creditData && (
          <div className="text-center">
            <div className="border-4 border-forest-green p-8 mb-6">
              <h3 className="font-serif text-2xl text-forest-green mb-2">
                Carbon Offset Certificate
              </h3>
              <p className="text-sm text-text-muted mb-6">
                This certifies the retirement of carbon credits
              </p>

              <div className="bg-sage-green/30 p-6 mb-6">
                <p className="text-4xl font-serif text-forest-green mb-2">
                  {Number(creditData.carbonAmount).toLocaleString()} kg
                </p>
                <p className="text-sm text-text-muted">CO₂ Equivalent Offset</p>
              </div>

              <div className="text-left space-y-2 text-sm">
                <p><span className="text-text-muted">Credit ID:</span> #{creditData.id}</p>
                <p><span className="text-text-muted">Project:</span> {creditData.projectLocation}</p>
                <p><span className="text-text-muted">Date:</span> {new Date().toLocaleDateString()}</p>
                <p><span className="text-text-muted">Verification:</span> {creditData.verificationIPFSHash?.slice(0, 20)}...</p>
              </div>
            </div>

            <Button onClick={downloadCertificate} className="w-full">
              <Download size={18} />
              Download Certificate
            </Button>
          </div>
        )}
      </Modal>

      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </div>
  );
};

export default Audit;
