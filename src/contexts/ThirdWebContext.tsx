
import React, { createContext, useContext, ReactNode } from 'react';

interface ThirdWebContextType {
  // Add any additional context methods here
}

const ThirdWebContext = createContext<ThirdWebContextType | undefined>(undefined);

interface ThirdWebProviderProps {
  children: ReactNode;
}

export const ThirdWebProviderWrapper = ({ children }: ThirdWebProviderProps) => {
  return (
    <ThirdWebContext.Provider value={{}}>
      {children}
    </ThirdWebContext.Provider>
  );
};

export const useThirdWeb = (): ThirdWebContextType => {
  const context = useContext(ThirdWebContext);
  if (context === undefined) {
    throw new Error('useThirdWeb must be used within a ThirdWebProvider');
  }
  return context;
};
