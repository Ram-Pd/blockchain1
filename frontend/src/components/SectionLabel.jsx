/**
 * Section Label Component
 * Displays uppercase spaced label for section headers
 * @param {Object} props
 * @param {string} props.text - Label text
 * @param {string} props.className - Additional CSS classes
 */
const SectionLabel = ({ text, className = '' }) => {
  return (
    <p
      className={`section-label ${className}`}
      style={{
        fontFamily: "'DM Sans', sans-serif",
        fontSize: '11px',
        textTransform: 'uppercase',
        letterSpacing: '0.15em',
        color: '#2D5A27',
      }}
    >
      {text}
    </p>
  );
};

export default SectionLabel;
