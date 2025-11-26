import React from 'react';

interface ButtonProps {
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
  disabled?: boolean;
  variant?: 'primary' | 'secondary' | 'accent' | 'danger';
}

const Button: React.FC<ButtonProps> = ({ onClick, children, className = '', disabled = false, variant = 'primary' }) => {
  
  const variants = {
    primary: "bg-blue-500 hover:bg-blue-600 border-blue-700 text-white",
    secondary: "bg-white hover:bg-gray-50 border-gray-300 text-gray-700",
    accent: "bg-yellow-400 hover:bg-yellow-500 border-yellow-600 text-yellow-900",
    danger: "bg-red-500 hover:bg-red-600 border-red-700 text-white"
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`
        relative px-6 py-3 rounded-2xl font-bold text-xl shadow-[0_6px_0_rgb(0,0,0,0.2)] 
        active:shadow-[0_2px_0_rgb(0,0,0,0.2)] active:translate-y-1 transition-all
        disabled:opacity-50 disabled:cursor-not-allowed border-b-4
        ${variants[variant]}
        ${className}
      `}
    >
      {children}
    </button>
  );
};

export default Button;
