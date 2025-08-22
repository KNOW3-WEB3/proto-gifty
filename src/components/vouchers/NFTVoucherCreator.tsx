import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useWeb3 } from '@/contexts/Web3Context';
import { 
  Gift, 
  Shield, 
  Coins, 
  TrendingUp, 
  Gamepad2, 
  CreditCard,
  Loader2,
  CheckCircle,
  AlertTriangle,
  Wallet,
  Eye
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { nftVoucherSystem, CONTRACT_ADDRESSES } from '@/services/nftVoucherSystem';

const NFTVoucherCreator = () => {
  const { isConnected, account, chainId } = useWeb3();
  const [isInitialized, setIsInitialized] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [systemStatus, setSystemStatus] = useState<any>(null);
  
  // Estados dos formulários
  const [giftCardForm, setGiftCardForm] = useState({
    recipient: '',
    value: '',
    category: 'compras',
    validity: '365',
    customURI: ''
  });

  const [voucherForm, setVoucherForm] = useState({
    recipient: '',
    campaignId: '',
    value: '',
    duration: '30',
    metadata: ''
  });

  const [zkVoucherForm, setZkVoucherForm] = useState({
    recipient: '',
    initialBalance: '',
    uri: ''
  });

  const [tradingCardForm, setTradingCardForm] = useState({
    recipient: '',
    attack: '',
    defense: '',
    rarity: '',
    element: 'fire',
    uri: ''
  });

  const isAmoy = chainId === 80002;

  // Inicializa o sistema ao conectar
  useEffect(() => {
    if (isConnected && isAmoy && !isInitialized) {
      initializeSystem();
    }
  }, [isConnected, isAmoy, isInitialized]);

  const initializeSystem = async () => {
    setIsLoading(true);
    try {
      const success = await nftVoucherSystem.initialize();
      if (success) {
        setIsInitialized(true);
        setSystemStatus(nftVoucherSystem.getSystemStatus());
        toast({
          title: "Sistema Inicializado!",
          description: "NFT Voucher System conectado com sucesso.",
        });
      } else {
        toast({
          title: "Erro na Inicialização",
          description: "Falha ao conectar com os contratos.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Erro ao inicializar sistema:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateGiftCard = async () => {
    if (!giftCardForm.recipient || !giftCardForm.value) {
      toast({ title: "Erro", description: "Preencha todos os campos obrigatórios", variant: "destructive" });
      return;
    }

    setIsLoading(true);
    try {
      const recipient = giftCardForm.recipient || account!;
      const uri = giftCardForm.customURI || `ipfs://giftcard/${giftCardForm.category}/${Date.now()}`;
      
      const tokenId = await nftVoucherSystem.createGiftCard(
        recipient,
        parseInt(giftCardForm.value),
        giftCardForm.category,
        parseInt(giftCardForm.validity),
        uri
      );

      if (tokenId) {
        setGiftCardForm({ recipient: '', value: '', category: 'compras', validity: '365', customURI: '' });
      }
    } catch (error) {
      console.error('Erro ao criar gift card:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateVoucher = async () => {
    if (!voucherForm.recipient || !voucherForm.value || !voucherForm.campaignId) {
      toast({ title: "Erro", description: "Preencha todos os campos obrigatórios", variant: "destructive" });
      return;
    }

    setIsLoading(true);
    try {
      const recipient = voucherForm.recipient || account!;
      const expiryDate = Math.floor(Date.now() / 1000) + (parseInt(voucherForm.duration) * 24 * 60 * 60);
      
      const tokenId = await nftVoucherSystem.createVoucher(
        recipient,
        parseInt(voucherForm.campaignId),
        parseInt(voucherForm.value),
        expiryDate,
        voucherForm.metadata || `Voucher da campanha ${voucherForm.campaignId}`
      );

      if (tokenId) {
        setVoucherForm({ recipient: '', campaignId: '', value: '', duration: '30', metadata: '' });
      }
    } catch (error) {
      console.error('Erro ao criar voucher:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateZKVoucher = async () => {
    if (!zkVoucherForm.recipient || !zkVoucherForm.initialBalance) {
      toast({ title: "Erro", description: "Preencha todos os campos obrigatórios", variant: "destructive" });
      return;
    }

    setIsLoading(true);
    try {
      const recipient = zkVoucherForm.recipient || account!;
      const uri = zkVoucherForm.uri || `ipfs://zkvoucher/${Date.now()}`;
      
      const tokenId = await nftVoucherSystem.createZKVoucher(
        recipient,
        parseInt(zkVoucherForm.initialBalance),
        uri
      );

      if (tokenId) {
        setZkVoucherForm({ recipient: '', initialBalance: '', uri: '' });
      }
    } catch (error) {
      console.error('Erro ao criar ZK voucher:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateTradingCard = async () => {
    if (!tradingCardForm.recipient || !tradingCardForm.attack || !tradingCardForm.defense) {
      toast({ title: "Erro", description: "Preencha todos os campos obrigatórios", variant: "destructive" });
      return;
    }

    setIsLoading(true);
    try {
      const recipient = tradingCardForm.recipient || account!;
      const uri = tradingCardForm.uri || `ipfs://tradingcard/${Date.now()}`;
      const stats = {
        attack: parseInt(tradingCardForm.attack),
        defense: parseInt(tradingCardForm.defense),
        rarity: parseInt(tradingCardForm.rarity) || 1,
        element: tradingCardForm.element
      };
      
      const tokenId = await nftVoucherSystem.createTradingCard(recipient, uri, stats);

      if (tokenId) {
        setTradingCardForm({ recipient: '', attack: '', defense: '', rarity: '', element: 'fire', uri: '' });
      }
    } catch (error) {
      console.error('Erro ao criar trading card:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isConnected) {
    return (
      <Alert>
        <Wallet className="h-5 w-5" />
        <AlertTitle>Conecte sua carteira</AlertTitle>
        <AlertDescription>
          Para criar NFT Vouchers, conecte sua carteira MetaMask à rede Polygon Amoy.
        </AlertDescription>
      </Alert>
    );
  }

  if (!isAmoy) {
    return (
      <Alert variant="destructive">
        <AlertTriangle className="h-5 w-5" />
        <AlertTitle>Rede Incorreta</AlertTitle>
        <AlertDescription>
          Mude para a rede Polygon Amoy Testnet para usar o NFT Voucher System.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6">
      {/* Status do Sistema */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            NFT Voucher System ERC721
            {isInitialized && <Badge variant="secondary">Ativo</Badge>}
          </CardTitle>
          <CardDescription>
            Sistema completo para criação de NFTs: Gift Cards, Vouchers, ZK Vouchers, TBAs, Staking e Trading Cards
          </CardDescription>
        </CardHeader>
        
        {!isInitialized && (
          <CardContent>
            <Button onClick={initializeSystem} disabled={isLoading} className="w-full">
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Inicializando Sistema...
                </>
              ) : (
                <>
                  <Shield className="mr-2 h-4 w-4" />
                  Inicializar NFT Voucher System
                </>
              )}
            </Button>
          </CardContent>
        )}

        {systemStatus && (
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <span>Contratos Ativos: {systemStatus.activeContracts.length}</span>
              </div>
              <div className="flex items-center gap-2">
                <Eye className="h-4 w-4 text-blue-500" />
                <span>Deployed: {systemStatus.fullyDeployed ? 'Sim' : 'Parcial'}</span>
              </div>
              <div className="flex items-center gap-2">
                <Wallet className="h-4 w-4 text-purple-500" />
                <span>Carteira: {account?.substring(0, 8)}...</span>
              </div>
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-orange-500" />
                <span>Rede: Amoy</span>
              </div>
            </div>
          </CardContent>
        )}
      </Card>

      {/* Contratos Disponíveis */}
      {isInitialized && (
        <Card>
          <CardHeader>
            <CardTitle>Contratos Disponíveis</CardTitle>
            <CardDescription>Status dos contratos no sistema</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Object.entries(CONTRACT_ADDRESSES).map(([name, address]) => (
                <div key={name} className="flex items-center justify-between p-3 border rounded-lg">
                  <span className="font-medium">{name.replace('_', ' ')}</span>
                  <Badge variant={address !== "0x0000000000000000000000000000000000000000" ? "default" : "secondary"}>
                    {address !== "0x0000000000000000000000000000000000000000" ? "Deployed" : "Pending"}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Formulários de Criação */}
      {isInitialized && (
        <Tabs defaultValue="giftcard" className="space-y-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="giftcard" className="flex items-center gap-2">
              <Gift className="h-4 w-4" />
              Gift Cards
            </TabsTrigger>
            <TabsTrigger value="voucher" className="flex items-center gap-2">
              <CreditCard className="h-4 w-4" />
              Vouchers
            </TabsTrigger>
            <TabsTrigger value="zkvoucher" className="flex items-center gap-2">
              <Shield className="h-4 w-4" />
              ZK Vouchers
            </TabsTrigger>
            <TabsTrigger value="tradingcard" className="flex items-center gap-2">
              <Gamepad2 className="h-4 w-4" />
              Trading Cards
            </TabsTrigger>
          </TabsList>

          {/* Gift Card Creator */}
          <TabsContent value="giftcard">
            <Card>
              <CardHeader>
                <CardTitle>Criar Gift Card NFT</CardTitle>
                <CardDescription>NFT cartão presente com categorias e validade</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="gc-recipient">Destinatário</Label>
                    <Input
                      id="gc-recipient"
                      placeholder={account ? `${account.slice(0, 8)}...` : "0x..."}
                      value={giftCardForm.recipient}
                      onChange={(e) => setGiftCardForm({...giftCardForm, recipient: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="gc-value">Valor</Label>
                    <Input
                      id="gc-value"
                      type="number"
                      placeholder="100"
                      value={giftCardForm.value}
                      onChange={(e) => setGiftCardForm({...giftCardForm, value: e.target.value})}
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="gc-category">Categoria</Label>
                    <Select value={giftCardForm.category} onValueChange={(value) => setGiftCardForm({...giftCardForm, category: value})}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="alimentacao">🍽️ Alimentação</SelectItem>
                        <SelectItem value="entretenimento">🎭 Entretenimento</SelectItem>
                        <SelectItem value="compras">🛍️ Compras</SelectItem>
                        <SelectItem value="servicos">⚙️ Serviços</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="gc-validity">Validade (dias)</Label>
                    <Input
                      id="gc-validity"
                      type="number"
                      value={giftCardForm.validity}
                      onChange={(e) => setGiftCardForm({...giftCardForm, validity: e.target.value})}
                    />
                  </div>
                </div>

                <Button onClick={handleCreateGiftCard} disabled={isLoading} className="w-full">
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Criando Gift Card...
                    </>
                  ) : (
                    <>
                      <Gift className="mr-2 h-4 w-4" />
                      Criar Gift Card NFT
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Voucher Creator */}
          <TabsContent value="voucher">
            <Card>
              <CardHeader>
                <CardTitle>Criar Voucher NFT</CardTitle>
                <CardDescription>Voucher tradicional para campanhas</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="v-recipient">Destinatário</Label>
                    <Input
                      id="v-recipient"
                      placeholder={account ? `${account.slice(0, 8)}...` : "0x..."}
                      value={voucherForm.recipient}
                      onChange={(e) => setVoucherForm({...voucherForm, recipient: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="v-campaign">ID da Campanha</Label>
                    <Input
                      id="v-campaign"
                      type="number"
                      placeholder="1"
                      value={voucherForm.campaignId}
                      onChange={(e) => setVoucherForm({...voucherForm, campaignId: e.target.value})}
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="v-value">Valor</Label>
                    <Input
                      id="v-value"
                      type="number"
                      placeholder="50"
                      value={voucherForm.value}
                      onChange={(e) => setVoucherForm({...voucherForm, value: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="v-duration">Duração (dias)</Label>
                    <Input
                      id="v-duration"
                      type="number"
                      value={voucherForm.duration}
                      onChange={(e) => setVoucherForm({...voucherForm, duration: e.target.value})}
                    />
                  </div>
                </div>

                <Button onClick={handleCreateVoucher} disabled={isLoading} className="w-full">
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Criando Voucher...
                    </>
                  ) : (
                    <>
                      <CreditCard className="mr-2 h-4 w-4" />
                      Criar Voucher NFT
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ZK Voucher Creator */}
          <TabsContent value="zkvoucher">
            <Card>
              <CardHeader>
                <CardTitle>Criar ZK Voucher NFT</CardTitle>
                <CardDescription>Voucher com privacidade garantida por ZK Proofs</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="zk-recipient">Destinatário</Label>
                    <Input
                      id="zk-recipient"
                      placeholder={account ? `${account.slice(0, 8)}...` : "0x..."}
                      value={zkVoucherForm.recipient}
                      onChange={(e) => setZkVoucherForm({...zkVoucherForm, recipient: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="zk-balance">Saldo Inicial</Label>
                    <Input
                      id="zk-balance"
                      type="number"
                      placeholder="100"
                      value={zkVoucherForm.initialBalance}
                      onChange={(e) => setZkVoucherForm({...zkVoucherForm, initialBalance: e.target.value})}
                    />
                  </div>
                </div>

                <Button onClick={handleCreateZKVoucher} disabled={isLoading} className="w-full">
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Criando ZK Voucher...
                    </>
                  ) : (
                    <>
                      <Shield className="mr-2 h-4 w-4" />
                      Criar ZK Voucher NFT
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Trading Card Creator */}
          <TabsContent value="tradingcard">
            <Card>
              <CardHeader>
                <CardTitle>Criar Trading Card NFT</CardTitle>
                <CardDescription>Carta de jogo com atributos e batalhas</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="tc-recipient">Destinatário</Label>
                    <Input
                      id="tc-recipient"
                      placeholder={account ? `${account.slice(0, 8)}...` : "0x..."}
                      value={tradingCardForm.recipient}
                      onChange={(e) => setTradingCardForm({...tradingCardForm, recipient: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="tc-element">Elemento</Label>
                    <Select value={tradingCardForm.element} onValueChange={(value) => setTradingCardForm({...tradingCardForm, element: value})}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="fire">🔥 Fogo</SelectItem>
                        <SelectItem value="water">💧 Água</SelectItem>
                        <SelectItem value="earth">🌍 Terra</SelectItem>
                        <SelectItem value="air">🌪️ Ar</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="tc-attack">Ataque</Label>
                    <Input
                      id="tc-attack"
                      type="number"
                      placeholder="100"
                      value={tradingCardForm.attack}
                      onChange={(e) => setTradingCardForm({...tradingCardForm, attack: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="tc-defense">Defesa</Label>
                    <Input
                      id="tc-defense"
                      type="number"
                      placeholder="80"
                      value={tradingCardForm.defense}
                      onChange={(e) => setTradingCardForm({...tradingCardForm, defense: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="tc-rarity">Raridade</Label>
                    <Input
                      id="tc-rarity"
                      type="number"
                      placeholder="1"
                      value={tradingCardForm.rarity}
                      onChange={(e) => setTradingCardForm({...tradingCardForm, rarity: e.target.value})}
                    />
                  </div>
                </div>

                <Button onClick={handleCreateTradingCard} disabled={isLoading} className="w-full">
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Criando Trading Card...
                    </>
                  ) : (
                    <>
                      <Gamepad2 className="mr-2 h-4 w-4" />
                      Criar Trading Card NFT
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
};

export default NFTVoucherCreator;