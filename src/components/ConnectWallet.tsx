
import { Button } from "@/components/ui/button";
import { useWeb3 } from "@/contexts/Web3Context";
import { Wallet, Loader2 } from "lucide-react";

interface ConnectWalletProps {
  variant?: "default" | "outline" | "secondary" | "ghost" | "link" | "destructive";
  size?: "default" | "sm" | "lg" | "icon";
  className?: string;
}

const ConnectWallet = ({ 
  variant = "default", 
  size = "default", 
  className = "" 
}: ConnectWalletProps) => {
  const { account, isConnected, isConnecting, connectWallet, disconnectWallet } = useWeb3();

  const formatAddress = (address: string) => {
    return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
  };

  return isConnected ? (
    <Button
      variant={variant}
      size={size}
      className={`font-medium ${className}`}
      onClick={disconnectWallet}
    >
      <Wallet className="mr-2 h-4 w-4" />
      {account ? formatAddress(account) : "Conectado"}
    </Button>
  ) : (
    <Button
      variant={variant}
      size={size}
      className={`font-medium ${className}`}
      onClick={connectWallet}
      disabled={isConnecting}
    >
      {isConnecting ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Conectando...
        </>
      ) : (
        <>
          <Wallet className="mr-2 h-4 w-4" />
          Conectar Carteira
        </>
      )}
    </Button>
  );
};

export default ConnectWallet;
