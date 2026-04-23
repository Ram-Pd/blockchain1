/**
 * Skeleton Loader Component
 * @param {Object} props
 * @param {'text' | 'card' | 'circle' | 'image'} props.variant - Skeleton type
 * @param {string} props.className - Additional CSS classes
 */
const Skeleton = ({ variant = 'text', className = '' }) => {
  const baseStyles = 'skeleton';

  const variantStyles = {
    text: 'h-4 rounded',
    card: 'h-48 rounded-lg',
    circle: 'h-12 w-12 rounded-full',
    image: 'h-64 w-full rounded',
  };

  return (
    <div
      className={`${baseStyles} ${variantStyles[variant]} ${className}`}
    />
  );
};

/**
 * Card Skeleton for loading states
 */
export const CardSkeleton = () => {
  return (
    <div className="card p-8">
      <div className="flex items-start gap-4 mb-6">
        <Skeleton variant="circle" className="h-12 w-12" />
        <div className="flex-grow space-y-2">
          <Skeleton variant="text" className="w-32" />
          <Skeleton variant="text" className="w-20" />
        </div>
      </div>
      <div className="space-y-3">
        <Skeleton variant="text" className="w-full" />
        <Skeleton variant="text" className="w-4/5" />
        <Skeleton variant="text" className="w-3/5" />
      </div>
    </div>
  );
};

/**
 * Stats Card Skeleton
 */
export const StatsSkeleton = () => {
  return (
    <div className="card p-8 text-center">
      <Skeleton variant="text" className="w-24 h-12 mx-auto mb-4" />
      <Skeleton variant="text" className="w-32 mx-auto" />
    </div>
  );
};

export default Skeleton;
