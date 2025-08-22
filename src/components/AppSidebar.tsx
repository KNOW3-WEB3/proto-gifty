
import { Calendar, Home, Store, Gift, Ticket, Shield, Wallet, Gamepad2, Package, Coins, ChevronRight, User } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import ConnectWallet from './ConnectWallet';

const menuItems = [
  {
    title: "Dashboard",
    url: "/dashboard",
    icon: Home,
    description: "Visão geral da conta"
  },
  {
    title: "Trading Cards",
    url: "/trading-cards",
    icon: Gamepad2,
    description: "Crie e gerencie trading cards"
  },
  {
    title: "Marketplace",
    url: "/marketplace",
    icon: Store,
    description: "Compre e venda NFTs"
  },
  {
    title: "Gift Cards",
    url: "/gift-marketplace",
    icon: Gift,
    description: "Gift cards NFT"
  },
  {
    title: "Vouchers",
    url: "/voucher-system",
    icon: Ticket,
    description: "Sistema de vouchers"
  },
  {
    title: "ZK Vouchers",
    url: "/zk-vouchers",
    icon: Shield,
    description: "Vouchers com zero-knowledge"
  },
  {
    title: "Token Bound Accounts",
    url: "/token-bound-accounts",
    icon: Wallet,
    description: "Contas vinculadas a tokens"
  },
  {
    title: "Phygital Experience",
    url: "/phygital",
    icon: Package,
    description: "Experiências físicas e digitais"
  },
  {
    title: "NFT Staking",
    url: "/nft-staking",
    icon: Coins,
    description: "Stake seus NFTs"
  },
  {
    title: "Meus Vouchers",
    url: "/my-vouchers",
    icon: User,
    description: "Seus vouchers pessoais"
  },
];

export function AppSidebar() {
  const location = useLocation();

  return (
    <Sidebar className="border-r">
      <SidebarHeader className="p-4">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
            <span className="text-primary-foreground font-bold text-sm">NP</span>
          </div>
          <span className="font-bold text-lg">NFTPay</span>
        </Link>
      </SidebarHeader>
      
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Ferramentas</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={location.pathname === item.url}>
                    <Link to={item.url} className="flex items-center gap-3 w-full">
                      <item.icon className="h-4 w-4" />
                      <div className="flex-1">
                        <span className="font-medium">{item.title}</span>
                        <p className="text-xs text-muted-foreground">{item.description}</p>
                      </div>
                      <ChevronRight className="h-3 w-3 opacity-50" />
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      
      <SidebarFooter className="p-4">
        <ConnectWallet className="w-full justify-start" />
      </SidebarFooter>
    </Sidebar>
  );
}
