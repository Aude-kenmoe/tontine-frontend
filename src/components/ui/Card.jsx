const Card = ({ children, className = '', ...props }) => {
  return (
    <div
      className={`bg-surface rounded-2xl border border-border shadow-sm p-6 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export default Card;
