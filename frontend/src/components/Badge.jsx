/**
 * Badge Component for status indicators
 * @param {Object} props
 * @param {'minted' | 'listed' | 'transferred' | 'retired' | 'default'} props.status - Badge status type
 * @param {string} props.text - Custom text (overrides status)
 * @param {string} props.className - Additional CSS classes
 */
const Badge = ({ status = 'default', text, className = '' }) => {
  const statusConfig = {
    minted: {
      className: 'badge-minted',
      defaultText: 'Minted',
    },
    listed: {
      className: 'badge-listed',
      defaultText: 'Listed',
    },
    transferred: {
      className: 'badge-transferred',
      defaultText: 'Transferred',
    },
    retired: {
      className: 'badge-retired',
      defaultText: 'Retired',
    },
    verified: {
      className: 'bg-green-100 text-green-800',
      defaultText: 'Verified',
    },
    pending: {
      className: 'bg-yellow-100 text-yellow-800',
      defaultText: 'Pending',
    },
    default: {
      className: 'bg-gray-100 text-gray-800',
      defaultText: '',
    },
  };

  const config = statusConfig[status] || statusConfig.default;

  return (
    <span
      className={`badge ${config.className} ${className}`}
      style={{ fontFamily: "'DM Sans', sans-serif" }}
    >
      {text || config.defaultText}
    </span>
  );
};

export default Badge;
