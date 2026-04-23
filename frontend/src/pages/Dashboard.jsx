import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Leaf, TrendingUp, CheckCircle, Package, Plus, ShoppingCart, FileText, Activity } from 'lucide-react';
import { useWeb3 } from '../hooks/useWeb3';
import { StatCard, Card, Button, ToastContainer } from '../components';
import { getContractStats } from '../utils/contractUtils';

const Dashboard = () => {
  const { account, isConnected, connectWallet, contract } = useWeb3();
  const [stats, setStats] = useState({
    myCredits: '0',
    listedCredits: '0',
    retiredCredits: '0',
    totalCarbon: '0',
  });
  const [globalStats, setGlobalStats] = useState({
    totalCredits: '0',
    totalRetired: '0',
    totalCarbon: '0',
    activeListings: '0',
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [toasts, setToasts] = useState([]);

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

  // Fetch global stats
  useEffect(() => {
    const fetchGlobalStats = async () => {
      if (contract) {
        const result = await getContractStats(contract);
        if (result.success) {
          setGlobalStats(result.data);
        }
      } else {
        // Mock data for demo
        setGlobalStats({
          totalCredits: '1,247',
          totalRetired: '892',
          totalCarbon: '2.4M',
          activeListings: '156',
        });
      }
      setIsLoading(false);
    };

    fetchGlobalStats();
  }, [contract]);

  // Fetch user stats when connected
  useEffect(() => {
    const fetchUserStats = async () => {
      if (isConnected && account && contract) {
        try {
          const creditIds = await contract.getCreditsByOwner(account);
          const credits = [];

          for (const id of creditIds) {
            const credit = await contract.getCredit(id);
            credits.push(credit);
          }

          const listedCount = credits.filter((c) => c.status === 1).length; // Listed status
          const retiredCount = credits.filter((c) => c.isRetired).length;
          const totalCarbon = credits.reduce((sum, c) => sum + Number(c.carbonAmount), 0);

          setStats({
            myCredits: credits.length.toString(),
            listedCredits: listedCount.toString(),
            retiredCredits: retiredCount.toString(),
            totalCarbon: totalCarbon.toLocaleString(),
          });
        } catch (error) {
          console.error('Error fetching user stats:', error);
        }
      } else {
        // Mock data for demo
        setStats({
          myCredits: '0',
          listedCredits: '0',
          retiredCredits: '0',
          totalCarbon: '0',
        });
      }
    };

    fetchUserStats();
  }, [isConnected, account, contract]);

  // Mock recent activity
  useEffect(() => {
    setRecentActivity([
      {
        id: 1,
        type: 'minted',
        message: 'Credit #1247 minted',
        timestamp: '2 minutes ago',
      },
      {
        id: 2,
        type: 'purchased',
        message: 'Credit #1246 purchased for 0.5 ETH',
        timestamp: '15 minutes ago',
      },
      {
        id: 3,
        type: 'retired',
        message: 'Credit #1245 retired',
        timestamp: '1 hour ago',
      },
      {
        id: 4,
        type: 'listed',
        message: 'Credit #1244 listed for 0.75 ETH',
        timestamp: '2 hours ago',
      },
      {
        id: 5,
        type: 'transferred',
        message: 'Credit #1243 transferred',
        timestamp: '3 hours ago',
      },
    ]);
  }, []);

  const getActivityIcon = (type) => {
    const icons = {
      minted: <Leaf size={18} className="text-medium-green" />,
      purchased: <ShoppingCart size={18} className="text-blue-600" />,
      retired: <CheckCircle size={18} className="text-gray-500" />,
      listed: <TrendingUp size={18} className="text-yellow-600" />,
      transferred: <Activity size={18} className="text-purple-600" />,
    };
    return icons[type] || <Activity size={18} />;
  };

  const quickActions = [
    {
      label: 'Mint New Credit',
      icon: <Plus size={20} />,
      href: '/mint',
      color: 'bg-forest-green',
    },
    {
      label: 'View Marketplace',
      icon: <ShoppingCart size={20} />,
      href: '/marketplace',
      color: 'bg-medium-green',
    },
    {
      label: 'My Credits',
      icon: <Package size={20} />,
      href: '/my-credits',
      color: 'bg-sage-dark',
    },
    {
      label: 'Audit Trail',
      icon: <FileText size={20} />,
      href: '/audit',
      color: 'bg-gray-600',
    },
  ];

  return (
    <div className="pt-24 pb-24 bg-cream min-h-screen">
      <div className="max-w-content mx-auto px-6 lg:px-8">
        {/* Header */}
        <div className="mb-12">
          <h1 className="font-serif text-4xl text-forest-green mb-2">
            Dashboard
          </h1>
          <p className="text-text-muted">
            Welcome to your carbon credit management hub
          </p>
        </div>

        {/* Wallet Connection */}
        {!isConnected ? (
          <Card className="mb-12 text-center">
            <h2 className="font-serif text-xl text-forest-green mb-4">
              Connect your wallet to get started
            </h2>
            <p className="text-text-muted mb-6">
              Connect MetaMask to view your credits and manage your carbon offsets
            </p>
            <Button onClick={connectWallet} showArrow>
              Connect Wallet
            </Button>
          </Card>
        ) : (
          <Card className="mb-12">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-text-muted mb-1">Connected Wallet</p>
                <p className="font-mono text-forest-green">
                  {account?.slice(0, 10)}...{account?.slice(-8)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                <span className="text-sm text-medium-green">Connected</span>
              </div>
            </div>
          </Card>
        )}

        {/* Global Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
          <StatCard
            number={globalStats.totalCredits}
            label="Total Credits Minted"
          />
          <StatCard
            number={globalStats.totalRetired}
            label="Total Retired"
          />
          <StatCard
            number={globalStats.totalCarbon}
            label="Total CO₂ Offset (kg)"
          />
          <StatCard
            number={globalStats.activeListings}
            label="Active Listings"
          />
        </div>

        {/* User Stats */}
        {isConnected && (
          <>
            <h2 className="font-serif text-2xl text-forest-green mb-6">
              Your Portfolio
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
              <StatCard
                number={stats.myCredits}
                label="My Credits"
                icon={<Package size={24} />}
              />
              <StatCard
                number={stats.listedCredits}
                label="Credits Listed"
                icon={<TrendingUp size={24} />}
              />
              <StatCard
                number={stats.retiredCredits}
                label="Credits Retired"
                icon={<CheckCircle size={24} />}
              />
              <StatCard
                number={stats.totalCarbon}
                label="Total CO₂ Offset (kg)"
                icon={<Leaf size={24} />}
              />
            </div>
          </>
        )}

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Quick Actions */}
          <div className="lg:col-span-2">
            <h2 className="font-serif text-2xl text-forest-green mb-6">
              Quick Actions
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {quickActions.map((action, idx) => (
                <Link key={idx} to={action.href}>
                  <Card clickable className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-full ${action.color} flex items-center justify-center text-white`}>
                      {action.icon}
                    </div>
                    <span className="font-medium text-forest-green">
                      {action.label}
                    </span>
                  </Card>
                </Link>
              ))}
            </div>
          </div>

          {/* Recent Activity */}
          <div>
            <h2 className="font-serif text-2xl text-forest-green mb-6">
              Recent Activity
            </h2>
            <Card>
              <div className="space-y-4">
                {recentActivity.map((activity) => (
                  <div
                    key={activity.id}
                    className="flex items-start gap-3 pb-4 border-b border-sage-dark last:border-0 last:pb-0"
                  >
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-sage-green flex items-center justify-center">
                      {getActivityIcon(activity.type)}
                    </div>
                    <div className="flex-grow">
                      <p className="text-sm text-forest-green">{activity.message}</p>
                      <p className="text-xs text-text-muted">{activity.timestamp}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </div>

      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </div>
  );
};

export default Dashboard;
