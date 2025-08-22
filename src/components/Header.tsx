
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SidebarTrigger } from '@/components/ui/sidebar';
import ConnectWallet from './ConnectWallet';
import { useWeb3 } from '@/contexts/Web3Context';

const Header = () => {
  const { isConnected } = useWeb3();

  return (
    <header className="sticky top-0 z-40 w-full bg-background/80 backdrop-blur-md border-b">
      <div className="flex items-center justify-between h-16 px-4 md:px-6">
        <div className="flex items-center gap-4">
          <SidebarTrigger />
          <div className="hidden md:block">
            <h1 className="text-lg font-semibold">NFTPay Platform</h1>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden md:flex">
            <ConnectWallet />
          </div>
          
          {/* Mobile wallet connection */}
          <div className="md:hidden">
            <ConnectWallet />
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
