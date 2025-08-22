
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useWeb3 } from '@/contexts/Web3Context';
import { mintZKVoucher } from '@/services/zk/zkVoucherService';
import { Loader2, CheckCircle, Wallet, AlertTriangle } from 'lucide-react';
import { Alert, AlertDescription } from "@/components/ui/alert";

const ZKVoucherIssuer: React.FC = () => {
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [metadata, setMetadata] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [lastMintedToken, setLastMintedToken] = useState<number | null>(null);
  
  const { account, isConnected, chainId, connectWallet } = useWeb3();
  const { toast } = useToast();
  
  // ID da rede Polygon Amoy
  const AMOY_CHAIN_ID = 80002;
  const isAmoy = chainId === AMOY_CHAIN_ID;
  
  const handleIssuance = async () => {
    if (!isConnected || !account) {
      toast({
        title: "Carteira não conectada",
        description: "Conecte sua carteira MetaMask para emitir um voucher ZK.",
        variant: "destructive",
      });
      return;
    }
    
    if (!isAmoy) {
      toast({
        title: "Rede incorreta",
        description: "Conecte-se à rede Polygon Amoy Testnet.",
        variant: "destructive",
      });
      return;
    }
    
    if (!amount) {
      toast({
        title: "Campos incompletos",
        description: "Preencha o valor do voucher.",
        variant: "destructive",
      });
      return;
    }
    
    const amountValue = parseInt(amount, 10);
    if (isNaN(amountValue) || amountValue <= 0) {
      toast({
        title: "Valor inválido",
        description: "O valor deve ser um número positivo.",
        variant: "destructive",
      });
      return;
    }
    
    // Destinatário padrão é o próprio emissor se não especificado
    const targetAddress = recipient || account;
    
    console.log('Iniciando processo de mintagem via MetaMask...', {
      targetAddress,
      amountValue,
      metadata: metadata || 'Voucher ZK padrão',
      chainId,
      account
    });
    
    setIsLoading(true);
    
    try {
      const tokenId = await mintZKVoucher(
        targetAddress,
        amountValue,
        metadata || JSON.stringify({
          name: "ZK Voucher",
          description: "Voucher com privacidade garantida por ZK Proofs",
          value: amountValue,
          issuer: account,
          timestamp: Date.now()
        })
      );
      
      if (tokenId !== null) {
        setLastMintedToken(tokenId);
        
        // Limpa o formulário
        setRecipient('');
        setAmount('');
        setMetadata('');
        
        console.log('Voucher ZK criado com sucesso:', { tokenId, targetAddress });
      }
    } catch (error) {
      console.error("Erro ao emitir voucher ZK:", error);
      toast({
        title: "Erro na emissão",
        description: "Ocorreu um erro ao emitir o voucher ZK.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  if (!isConnected) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Emitir Voucher ZK</CardTitle>
          <CardDescription>
            Conecte sua carteira MetaMask para começar
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center py-8">
          <Wallet className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
          <p className="text-muted-foreground mb-4">
            Para emitir vouchers ZK, você precisa conectar sua carteira MetaMask
          </p>
          <Button onClick={connectWallet}>
            <Wallet className="mr-2 h-4 w-4" />
            Conectar MetaMask
          </Button>
        </CardContent>
      </Card>
    );
  }
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Emitir Voucher ZK</CardTitle>
        <CardDescription>
          Crie vouchers com privacidade garantida por ZK Proofs usando sua MetaMask
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {!isAmoy && (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              Você precisa estar conectado à rede Polygon Amoy Testnet para emitir vouchers ZK.
            </AlertDescription>
          </Alert>
        )}
        
        {lastMintedToken && (
          <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <p className="text-green-800 font-medium">
                Voucher #{lastMintedToken} criado com sucesso!
              </p>
            </div>
          </div>
        )}
        
        <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-800">
            <strong>Carteira Conectada:</strong> {account?.substring(0, 8)}...{account?.substring(38)}
          </p>
          <p className="text-xs text-blue-600 mt-1">
            Rede: {isAmoy ? 'Polygon Amoy Testnet ✓' : `Rede ${chainId} (Incorreta)`}
          </p>
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="recipient">Destinatário</Label>
          <Input
            id="recipient"
            placeholder="Endereço 0x... (deixe vazio para você mesmo)"
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            disabled={isLoading || !isAmoy}
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="amount">Valor</Label>
          <Input
            id="amount"
            type="number"
            placeholder="100"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            disabled={isLoading || !isAmoy}
          />
          <p className="text-xs text-muted-foreground">
            Taxa de emissão: 0.4% ({amount ? (parseInt(amount, 10) * 0.004).toFixed(2) : '0.00'} MATIC)
          </p>
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="metadata">Metadados (opcional)</Label>
          <Textarea
            id="metadata"
            placeholder='{ "name": "Meu Voucher", "description": "Descrição do voucher" }'
            value={metadata}
            onChange={(e) => setMetadata(e.target.value)}
            disabled={isLoading || !isAmoy}
          />
        </div>
        
        <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg">
          <p className="text-sm text-amber-800">
            <strong>Modo Demonstração:</strong> O contrato ainda não foi deployado na rede Amoy. 
            As transações são simuladas até que o deploy seja realizado.
          </p>
        </div>
      </CardContent>
      <CardFooter>
        <Button 
          onClick={handleIssuance} 
          disabled={isLoading || !isAmoy} 
          className="w-full"
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Processando via MetaMask...
            </>
          ) : (
            "Emitir Voucher ZK via MetaMask"
          )}
        </Button>
      </CardFooter>
    </Card>
  );
};

export default ZKVoucherIssuer;
