import { useState, useEffect } from 'react';
import { Filter, ArrowUpDown, ShoppingCart, Search } from 'lucide-react';
import { useWeb3 } from '../hooks/useWeb3';
import { Card, CreditCard, Button, ToastContainer, ConfirmModal, TransactionPendingModal } from '../components';
import { getAllListedCredits, purchaseCredit } from '../utils/contractUtils';

const Marketplace = () => {
  const { account, isConnected, connectWallet, contract } = useWeb3();
  const [credits, setCredits] = useState([]);
  const [filteredCredits, setFilteredCredits] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [toasts, setToasts] = useState([]);

  // Filters
  const [filters, setFilters] = useState({
    projectType: 'all',
    minCarbon: '',
    maxCarbon: '',
    minPrice: '',
    maxPrice: '',
  });

  // Sorting
  const [sortBy, setSortBy] = useState('newest');

  // Modal states
  const [selectedCredit, setSelectedCredit] = useState(null);
  const [showBuyModal, setShowBuyModal] = useState(false);
  const [isPurchasing, setIsPurchasing] = useState(false);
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

  // Fetch listed credits
  useEffect(() => {
    const fetchCredits = async () => {
      setIsLoading(true);

      if (contract) {
        const result = await getAllListedCredits(contract);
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
            owner: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb',
            carbonAmount: '25000',
            projectLocation: 'Amazon Basin, Brazil',
            projectType: 'Reforestation',
            verificationIPFSHash: 'QmX7Kd9fJ3pL2mN8qR5tU6vW9xY1zA2bC3dE4fG5hI6jK',
            mintedAt: new Date().toISOString(),
            status: 'Listed',
            price: '0.5',
          },
          {
            id: '2',
            owner: '0x8Ba1f109551bD432803012645Hac136c22C501e',
            carbonAmount: '50000',
            projectLocation: 'Rajasthan, India',
            projectType: 'Solar',
            verificationIPFSHash: 'QmY8Le0gK4qM3nO9rS6uV7wX0yZ2aB3cD4eF5gH6iJ7kL',
            mintedAt: new Date(Date.now() - 86400000).toISOString(),
            status: 'Listed',
            price: '0.8',
          },
          {
            id: '3',
            owner: '0x9Cb2g210662cE543914123756Ibd247d33D612f',
            carbonAmount: '35000',
            projectLocation: 'North Sea, Denmark',
            projectType: 'Wind',
            verificationIPFSHash: 'QmZ9Mf1hL5rN4oP0sT7vW8xY1zA2bC3dE4fG5hI6jK7lM',
            mintedAt: new Date(Date.now() - 172800000).toISOString(),
            status: 'Listed',
            price: '0.65',
          },
          {
            id: '4',
            owner: '0xADc3h321773dF654025234867Jce358e44E723g',
            carbonAmount: '80000',
            projectLocation: 'Pacific Ocean, California',
            projectType: 'Ocean',
            verificationIPFSHash: 'QmA0Ng2iM6sO5pQ1tU8wX9yZ0aB1cD2eF3gH4iJ5kL6mN',
            mintedAt: new Date(Date.now() - 259200000).toISOString(),
            status: 'Listed',
            price: '1.2',
          },
          {
            id: '5',
            owner: '0xBEd4i432884eG765136345978Kdf469f55F834h',
            carbonAmount: '15000',
            projectLocation: 'Texas, USA',
            projectType: 'Methane Capture',
            verificationIPFSHash: 'QmB1Oh3jN7tP6qR2uV9xY0zA1bC2dE3fG4hI5jK6lM7nO',
            mintedAt: new Date(Date.now() - 345600000).toISOString(),
            status: 'Listed',
            price: '0.35',
          },
        ];
        setCredits(mockCredits);
      }

      setIsLoading(false);
    };

    fetchCredits();
  }, [contract]);

  // Apply filters and sorting
  useEffect(() => {
    let result = [...credits];

    // Filter by project type
    if (filters.projectType !== 'all') {
      result = result.filter((c) => c.projectType === filters.projectType);
    }

    // Filter by carbon amount
    if (filters.minCarbon) {
      result = result.filter((c) => Number(c.carbonAmount) >= Number(filters.minCarbon));
    }
    if (filters.maxCarbon) {
      result = result.filter((c) => Number(c.carbonAmount) <= Number(filters.maxCarbon));
    }

    // Filter by price
    if (filters.minPrice) {
      result = result.filter((c) => Number(c.price) >= Number(filters.minPrice));
    }
    if (filters.maxPrice) {
      result = result.filter((c) => Number(c.price) <= Number(filters.maxPrice));
    }

    // Sort
    switch (sortBy) {
      case 'newest':
        result.sort((a, b) => new Date(b.mintedAt) - new Date(a.mintedAt));
        break;
      case 'price-asc':
        result.sort((a, b) => Number(a.price) - Number(b.price));
        break;
      case 'price-desc':
        result.sort((a, b) => Number(b.price) - Number(a.price));
        break;
      case 'carbon-asc':
        result.sort((a, b) => Number(a.carbonAmount) - Number(b.carbonAmount));
        break;
      case 'carbon-desc':
        result.sort((a, b) => Number(b.carbonAmount) - Number(a.carbonAmount));
        break;
      default:
        break;
    }

    setFilteredCredits(result);
  }, [credits, filters, sortBy]);

  const handleBuyClick = (credit) => {
    if (!isConnected) {
      addToast('error', 'Please connect your wallet to purchase');
      connectWallet();
      return;
    }
    setSelectedCredit(credit);
    setShowBuyModal(true);
  };

  const handlePurchase = async () => {
    if (!selectedCredit || !contract) return;

    setIsPurchasing(true);

    const result = await purchaseCredit(
      contract,
      selectedCredit.id,
      selectedCredit.price
    );

    if (result.success) {
      setTxHash(result.data.txHash);
      addToast('success', 'Credit purchased successfully!');
      // Remove purchased credit from list
      setCredits((prev) => prev.filter((c) => c.id !== selectedCredit.id));
    } else {
      addToast('error', result.error || 'Failed to purchase credit');
    }

    setIsPurchasing(false);
    setShowBuyModal(false);
    setSelectedCredit(null);
  };

  const projectTypes = ['all', 'Reforestation', 'Solar', 'Wind', 'Ocean', 'Methane Capture'];

  const truncateAddress = (addr) => {
    if (!addr) return '';
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  return (
    <div className="pt-24 pb-24 bg-sage-green/30 min-h-screen">
      <div className="max-w-content mx-auto px-6 lg:px-8">
        {/* Header */}
        <div className="mb-12">
          <h1 className="font-serif text-4xl text-forest-green mb-2">
            Carbon Credit Marketplace
          </h1>
          <p className="text-text-muted">
            Buy verified carbon credits from projects worldwide
          </p>
        </div>

        {/* Wallet Connection */}
        {!isConnected && (
          <Card className="mb-8 text-center">
            <h2 className="font-serif text-xl text-forest-green mb-4">
              Connect your wallet to purchase
            </h2>
            <Button onClick={connectWallet}>Connect Wallet</Button>
          </Card>
        )}

        {/* Filters & Sorting */}
        <Card className="mb-8">
          <div className="flex flex-col lg:flex-row lg:items-end gap-6">
            {/* Search/Filter Section */}
            <div className="flex-grow grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {/* Project Type */}
              <div>
                <label className="block text-xs text-text-muted mb-2">
                  Project Type
                </label>
                <select
                  value={filters.projectType}
                  onChange={(e) => setFilters((prev) => ({ ...prev, projectType: e.target.value }))}
                  className="select text-sm"
                >
                  {projectTypes.map((type) => (
                    <option key={type} value={type}>
                      {type === 'all' ? 'All Types' : type}
                    </option>
                  ))}
                </select>
              </div>

              {/* Min Carbon */}
              <div>
                <label className="block text-xs text-text-muted mb-2">
                  Min Carbon (kg)
                </label>
                <input
                  type="number"
                  value={filters.minCarbon}
                  onChange={(e) => setFilters((prev) => ({ ...prev, minCarbon: e.target.value }))}
                  placeholder="0"
                  className="input text-sm"
                />
              </div>

              {/* Max Carbon */}
              <div>
                <label className="block text-xs text-text-muted mb-2">
                  Max Carbon (kg)
                </label>
                <input
                  type="number"
                  value={filters.maxCarbon}
                  onChange={(e) => setFilters((prev) => ({ ...prev, maxCarbon: e.target.value }))}
                  placeholder="No limit"
                  className="input text-sm"
                />
              </div>

              {/* Min Price */}
              <div>
                <label className="block text-xs text-text-muted mb-2">
                  Min Price (ETH)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={filters.minPrice}
                  onChange={(e) => setFilters((prev) => ({ ...prev, minPrice: e.target.value }))}
                  placeholder="0"
                  className="input text-sm"
                />
              </div>

              {/* Max Price */}
              <div>
                <label className="block text-xs text-text-muted mb-2">
                  Max Price (ETH)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={filters.maxPrice}
                  onChange={(e) => setFilters((prev) => ({ ...prev, maxPrice: e.target.value }))}
                  placeholder="No limit"
                  className="input text-sm"
                />
              </div>
            </div>

            {/* Sort */}
            <div className="lg:w-48">
              <label className="block text-xs text-text-muted mb-2">
                Sort By
              </label>
              <div className="relative">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="select text-sm pr-10"
                >
                  <option value="newest">Newest First</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="carbon-asc">Carbon: Low to High</option>
                  <option value="carbon-desc">Carbon: High to Low</option>
                </select>
                <ArrowUpDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Active Filters Summary */}
          {(filters.projectType !== 'all' || filters.minCarbon || filters.maxCarbon || filters.minPrice || filters.maxPrice) && (
            <div className="mt-4 flex items-center gap-2 flex-wrap">
              <span className="text-xs text-text-muted">Active filters:</span>
              {filters.projectType !== 'all' && (
                <span className="badge bg-medium-green/10 text-medium-green">
                  {filters.projectType}
                </span>
              )}
              {(filters.minCarbon || filters.maxCarbon) && (
                <span className="badge bg-medium-green/10 text-medium-green">
                  {filters.minCarbon || 0} - {filters.maxCarbon || '∞'} kg
                </span>
              )}
              {(filters.minPrice || filters.maxPrice) && (
                <span className="badge bg-medium-green/10 text-medium-green">
                  {filters.minPrice || 0} - {filters.maxPrice || '∞'} ETH
                </span>
              )}
              <button
                onClick={() => setFilters({
                  projectType: 'all',
                  minCarbon: '',
                  maxCarbon: '',
                  minPrice: '',
                  maxPrice: '',
                })}
                className="text-xs text-text-muted hover:text-forest-green underline"
              >
                Clear all
              </button>
            </div>
          )}
        </Card>

        {/* Results Count */}
        <div className="mb-6 flex items-center justify-between">
          <p className="text-sm text-text-muted">
            Showing {filteredCredits.length} of {credits.length} credits
          </p>
        </div>

        {/* Credits Grid */}
        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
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
            <Search size={48} className="mx-auto text-sage-dark mb-4" />
            <h3 className="font-serif text-xl text-forest-green mb-2">
              No credits found
            </h3>
            <p className="text-text-muted">
              Try adjusting your filters to see more results
            </p>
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
                onBuy={handleBuyClick}
              />
            ))}
          </div>
        )}
      </div>

      {/* Buy Confirmation Modal */}
      <ConfirmModal
        isOpen={showBuyModal}
        onClose={() => {
          setShowBuyModal(false);
          setSelectedCredit(null);
        }}
        onConfirm={handlePurchase}
        title="Confirm Purchase"
        message={
          selectedCredit ? (
            <div className="space-y-4">
              <p>You are about to purchase:</p>
              <div className="bg-sage-green/50 p-4 rounded-sm">
                <p className="font-medium text-forest-green">Credit #{selectedCredit.id}</p>
                <p className="text-sm text-text-muted">{selectedCredit.projectLocation}</p>
                <div className="flex justify-between mt-3">
                  <span className="text-sm text-text-muted">Carbon Amount</span>
                  <span className="font-medium">{Number(selectedCredit.carbonAmount).toLocaleString()} kg</span>
                </div>
                <div className="flex justify-between mt-2">
                  <span className="text-sm text-text-muted">Price</span>
                  <span className="font-medium text-forest-green">{selectedCredit.price} ETH</span>
                </div>
              </div>
            </div>
          ) : null
        }
        confirmText="Confirm Purchase"
        isDestructive={false}
      />

      <TransactionPendingModal
        txHash={isPurchasing ? null : txHash}
        onClose={() => setTxHash(null)}
      />

      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </div>
  );
};

export default Marketplace;
