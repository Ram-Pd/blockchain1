import { ArrowRight } from 'lucide-react';

/**
 * Reusable Button Component
 * @param {Object} props
 * @param {'primary' | 'secondary' | 'ghost'} props.variant - Button style variant
 * @param {React.ReactNode} props.children - Button content
 * @param {Function} props.onClick - Click handler
 * @param {string} props.type - Button type (button, submit)
 * @param {boolean} props.disabled - Disabled state
 * @param {boolean} props.loading - Loading state
 * @param {string} props.className - Additional CSS classes
 * @param {boolean} props.showArrow - Show arrow icon
 */
const Button = ({
  variant = 'primary',
  children,
  onClick,
  type = 'button',
  disabled = false,
  loading = false,
  className = '',
  showArrow = false,
  ...props
}) => {
  const baseStyles = `
    inline-flex items-center justify-center gap-2
    font-medium transition-all duration-200
    disabled:opacity-50 disabled:cursor-not-allowed
    focus:outline-none focus:ring-2 focus:ring-offset-2
  `;

  const variantStyles = {
    primary: `
      bg-forest-green text-white
      hover:bg-medium-green hover:scale-[1.02]
      px-7 py-3.5 rounded-full
      focus:ring-forest-green
    `,
    secondary: `
      bg-white text-forest-green
      border border-sage-dark
      hover:border-medium-green hover:scale-[1.02]
      px-7 py-3.5 rounded-full
      focus:ring-medium-green
    `,
    ghost: `
      bg-transparent text-text-muted
      hover:bg-sage-green hover:text-forest-green
      px-5 py-2.5 rounded-full
      focus:ring-sage-dark
    `,
    danger: `
      bg-red-600 text-white
      hover:bg-red-700 hover:scale-[1.02]
      px-7 py-3.5 rounded-full
      focus:ring-red-500
    `,
  };

  return (
    <button
      type={type}
      className={`${baseStyles} ${variantStyles[variant]} ${className}`}
      onClick={onClick}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <>
          <span className="spinner spinner-sm"></span>
          <span>Processing...</span>
        </>
      ) : (
        <>
          {children}
          {showArrow && <ArrowRight size={18} />}
        </>
      )}
    </button>
  );
};

export default Button;
