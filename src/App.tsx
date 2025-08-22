
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from "@/components/ui/sonner";
import { SidebarProvider } from '@/components/ui/sidebar';

import { AppSidebar } from './components/AppSidebar';
import Header from './components/Header';
import Footer from './components/Footer';
import Index from './pages/Index';
import Dashboard from './pages/Dashboard';
import Marketplace from './pages/Marketplace';
import GiftCardMarketplace from './pages/GiftCardMarketplace';
import TradingCards from './pages/TradingCards';
import VoucherSystem from './pages/VoucherSystem';
import MyVouchers from './pages/MyVouchers';
import ZKVouchers from './pages/ZKVouchers';
import TokenBoundAccounts from './pages/TokenBoundAccounts';
import PhygitalExperiencePage from './pages/PhygitalExperience';
import NFTStaking from './pages/NFTStaking';
import NotFound from './pages/NotFound';
import { Web3Provider } from './contexts/Web3Context';
import { ThirdWebProviderWrapper } from './contexts/ThirdWebContext';

const queryClient = new QueryClient();

function App() {
  return (
    <Router>
      <Web3Provider>
        <ThirdWebProviderWrapper>
          <QueryClientProvider client={queryClient}>
            <SidebarProvider>
              <div className="min-h-screen bg-background flex w-full">
                <AppSidebar />
                <div className="flex-1 flex flex-col">
                  <Header />
                  <main className="flex-1">
                    <Routes>
                      <Route path="/" element={<Index />} />
                      <Route path="/dashboard" element={<Dashboard />} />
                      <Route path="/marketplace" element={<Marketplace />} />
                      <Route path="/gift-marketplace" element={<GiftCardMarketplace />} />
                      <Route path="/trading-cards" element={<TradingCards />} />
                      <Route path="/voucher-system" element={<VoucherSystem />} />
                      <Route path="/my-vouchers" element={<MyVouchers />} />
                      <Route path="/zk-vouchers" element={<ZKVouchers />} />
                      <Route path="/token-bound-accounts" element={<TokenBoundAccounts />} />
                      <Route path="/phygital" element={<PhygitalExperiencePage />} />
                      <Route path="/nft-staking" element={<NFTStaking />} />
                      <Route path="*" element={<NotFound />} />
                    </Routes>
                  </main>
                  <Footer />
                </div>
              </div>
              <Toaster />
            </SidebarProvider>
          </QueryClientProvider>
        </ThirdWebProviderWrapper>
      </Web3Provider>
    </Router>
  );
}

export default App;
