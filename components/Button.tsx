
import React from 'react';
import { LoaderIcon } from './icons';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  isLoading?: boolean;
  children: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({ isLoading, children, ...props }) => {
  return (
    <button
      {...props}
      className="w-full flex items-center justify-center text-lg font-semibold text-white bg-gradient-to-r from-brand-primary to-brand-secondary rounded-lg px-6 py-3 transition-all duration-300 ease-in-out hover:shadow-lg hover:shadow-brand-primary/40 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none"
    >
      {isLoading ? (
        <>
          <LoaderIcon className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" />
          Generating...
        </>
      ) : (
        children
      )}
    </button>
  );
};
