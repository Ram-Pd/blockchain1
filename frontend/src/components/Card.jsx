/**
 * Reusable Card Component
 * @param {Object} props
 * @param {React.ReactNode} props.children - Card content
 * @param {string} props.className - Additional CSS classes
 * @param {boolean} props.clickable - Make card clickable with hover effect
 * @param {Function} props.onClick - Click handler
 */
const Card = ({
  children,
  className = '',
  clickable = false,
  onClick,
  ...props
}) => {
  return (
    <div
      className={`
        card bg-white border border-[#E8EDE6] p-8
        transition-all duration-300
        ${clickable ? 'cursor-pointer hover:-translate-y-1 hover:shadow-lg hover:border-medium-green' : ''}
        ${className}
      `}
      onClick={onClick}
      {...props}
    >
      {children}
    </div>
  );
};

/**
 * Stat Card Component for displaying statistics
 */
export const StatCard = ({ number, label, subtext = '', icon = null }) => {
  return (
    <Card className="text-center">
      {icon && (
        <div className="mb-4 flex justify-center text-medium-green">
          {icon}
        </div>
      )}
      <p
        className="text-4xl md:text-5xl font-serif text-forest-green mb-2"
        style={{ fontFamily: "'Playfair Display', serif" }}
      >
        {number}
      </p>
      <p className="text-sm font-sans text-text-muted uppercase tracking-wider">
        {label}
      </p>
      {subtext && (
        <p className="text-xs text-text-muted mt-2">{subtext}</p>
      )}
    </Card>
  );
};

/**
 * Credit Card Component for displaying carbon credit info
 */
export const CreditCard = ({
  credit,
  showActions = false,
  onList,
  onTransfer,
  onRetire,
  onViewHistory,
  onBuy,
}) => {
  const statusStyles = {
    Minted: 'badge-minted',
    Listed: 'badge-listed',
    Transferred: 'badge-transferred',
    Retired: 'badge-retired',
  };

  const projectTypeIcons = {
    Reforestation: '🌲',
    Solar: '☀️',
    Wind: '💨',
    Ocean: '🌊',
    'Methane Capture': '🏭',
  };

  const truncateAddress = (addr) => {
    if (!addr) return '';
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  return (
    <Card className="flex flex-col">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <span className="text-3xl">
            {projectTypeIcons[credit.projectType] || '🌱'}
          </span>
          <div>
            <h3 className="font-serif text-lg text-forest-green">
              Credit #{credit.id}
            </h3>
            <span className={`badge ${statusStyles[credit.status]}`}>
              {credit.status}
            </span>
          </div>
        </div>
        {credit.price && (
          <p className="text-lg font-medium text-forest-green">
            {credit.price} ETH
          </p>
        )}
      </div>

      {/* Details */}
      <div className="space-y-3 mb-6 flex-grow">
        <div className="flex justify-between text-sm">
          <span className="text-text-muted">Carbon Amount</span>
          <span className="font-medium text-text-dark">
            {Number(credit.carbonAmount).toLocaleString()} kg CO₂
          </span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-text-muted">Location</span>
          <span className="font-medium text-text-dark">{credit.projectLocation}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-text-muted">Owner</span>
          <span className="font-mono text-text-dark">{truncateAddress(credit.owner)}</span>
        </div>
        {credit.verificationIPFSHash && (
          <div className="flex justify-between text-sm">
            <span className="text-text-muted">Verification</span>
            <a
              href={`https://gateway.pinata.cloud/ipfs/${credit.verificationIPFSHash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-medium-green hover:underline"
            >
              View on IPFS →
            </a>
          </div>
        )}
      </div>

      {/* Actions */}
      {showActions && (
        <div className="flex flex-wrap gap-2 pt-4 border-t border-sage-dark">
          {credit.status === 'Minted' && (
            <>
              <button
                onClick={() => onList?.(credit)}
                className="btn-ghost text-sm flex-1"
              >
                List for Sale
              </button>
              <button
                onClick={() => onRetire?.(credit)}
                className="btn-ghost text-sm"
              >
                Retire
              </button>
            </>
          )}
          {credit.status === 'Listed' && onBuy && (
            <button
              onClick={() => onBuy?.(credit)}
              className="btn-primary text-sm w-full"
            >
              Buy Credit
            </button>
          )}
          {(credit.status === 'Minted' || credit.status === 'Transferred') && (
            <>
              <button
                onClick={() => onTransfer?.(credit)}
                className="btn-ghost text-sm flex-1"
              >
                Transfer
              </button>
              <button
                onClick={() => onViewHistory?.(credit)}
                className="btn-ghost text-sm"
              >
                History
              </button>
            </>
          )}
        </div>
      )}
    </Card>
  );
};

export default Card;
