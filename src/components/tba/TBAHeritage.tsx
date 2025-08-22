
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  TreePine, 
  ArrowRight, 
  Users, 
  Crown, 
  Gift,
  Sparkles,
  ChevronRight
} from 'lucide-react';
import { toast } from "@/hooks/use-toast";

interface TBAHeritageProps {
  selectedTBA: number | null;
}

interface HeritageNode {
  id: number;
  name: string;
  generation: number;
  children: HeritageNode[];
  assets: {
    eth: string;
    tokens: number;
    nfts: number;
  };
  isOriginal?: boolean;
}

const TBAHeritage: React.FC<TBAHeritageProps> = ({ selectedTBA }) => {
  const [heritagePercentage, setHeritagePercentage] = useState(50);
  const [selectedAssetType, setSelectedAssetType] = useState('all');
  const [isCreatingHeir, setIsCreatingHeir] = useState(false);

  // Mock heritage tree data
  const mockHeritageTree: HeritageNode = {
    id: 1,
    name: "Genesis Avatar",
    generation: 0,
    isOriginal: true,
    assets: { eth: "2.5", tokens: 5, nfts: 3 },
    children: [
      {
        id: 2,
        name: "Heir Alpha",
        generation: 1,
        assets: { eth: "1.25", tokens: 2, nfts: 1 },
        children: [
          {
            id: 4,
            name: "Heir Alpha-1",
            generation: 2,
            assets: { eth: "0.6", tokens: 1, nfts: 0 },
            children: []
          }
        ]
      },
      {
        id: 3,
        name: "Heir Beta",
        generation: 1,
        assets: { eth: "1.0", tokens: 3, nfts: 2 },
        children: []
      }
    ]
  };

  const createHeir = async () => {
    setIsCreatingHeir(true);
    
    try {
      // Simular criação de herdeiro
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      toast({
        title: "Herdeiro Criado!",
        description: `Novo NFT herdeiro foi criado com ${heritagePercentage}% dos assets do pai.`,
      });
      
    } catch (error) {
      toast({
        title: "Erro",
        description: "Falha ao criar herdeiro.",
        variant: "destructive",
      });
    } finally {
      setIsCreatingHeir(false);
    }
  };

  const renderHeritageNode = (node: HeritageNode, level: number = 0) => (
    <div key={node.id} className="space-y-4">
      <Card className={`ml-${level * 8} ${node.isOriginal ? 'border-gold ring-2 ring-yellow-200' : ''}`}>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {node.isOriginal && <Crown className="h-5 w-5 text-yellow-500" />}
              <div>
                <h4 className="font-semibold">{node.name}</h4>
                <p className="text-sm text-muted-foreground">
                  Geração {node.generation} • ID #{node.id}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right text-sm">
                <p>{node.assets.eth} ETH</p>
                <p>{node.assets.tokens} Tokens • {node.assets.nfts} NFTs</p>
              </div>
              <Badge variant={node.generation === 0 ? "default" : "secondary"}>
                Gen {node.generation}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {node.children.length > 0 && (
        <div className="space-y-4">
          {node.children.map(child => renderHeritageNode(child, level + 1))}
        </div>
      )}
    </div>
  );

  if (!selectedTBA) {
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <TreePine className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">Sistema de Herança</h3>
          <p className="text-muted-foreground">
            Selecione um TBA para visualizar e gerenciar a árvore de herança.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Heritage Creation */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Gift className="h-5 w-5" />
            Criar Herdeiro
          </CardTitle>
          <CardDescription>
            Crie um novo NFT que herdará assets do TBA selecionado
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Porcentagem de Herança</Label>
                <div className="space-y-2">
                  <Progress value={heritagePercentage} className="w-full" />
                  <Input
                    type="range"
                    min="1"
                    max="100"
                    value={heritagePercentage}
                    onChange={(e) => setHeritagePercentage(Number(e.target.value))}
                    className="w-full"
                  />
                  <p className="text-center text-sm text-muted-foreground">
                    {heritagePercentage}% dos assets serão transferidos
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Tipo de Assets</Label>
                <Select value={selectedAssetType} onValueChange={setSelectedAssetType}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos os Assets</SelectItem>
                    <SelectItem value="eth">Apenas ETH</SelectItem>
                    <SelectItem value="tokens">Apenas Tokens ERC-20</SelectItem>
                    <SelectItem value="nfts">Apenas NFTs</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button 
                onClick={createHeir} 
                disabled={isCreatingHeir}
                className="w-full"
              >
                {isCreatingHeir ? (
                  <>
                    <Sparkles className="mr-2 h-4 w-4 animate-spin" />
                    Criando Herdeiro...
                  </>
                ) : (
                  <>
                    <Gift className="mr-2 h-4 w-4" />
                    Criar Herdeiro
                  </>
                )}
              </Button>
            </div>

            <div className="space-y-4">
              <h4 className="font-medium">Preview da Herança</h4>
              <div className="p-4 bg-muted rounded-lg space-y-2">
                <div className="flex justify-between">
                  <span>ETH a transferir:</span>
                  <span className="font-medium">
                    {(2.5 * heritagePercentage / 100).toFixed(3)} ETH
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Tokens ERC-20:</span>
                  <span className="font-medium">
                    {Math.floor(5 * heritagePercentage / 100)} tokens
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>NFTs:</span>
                  <span className="font-medium">
                    {Math.floor(3 * heritagePercentage / 100)} NFTs
                  </span>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">
                Os assets serão transferidos automaticamente para o novo TBA após a criação.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Heritage Tree */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TreePine className="h-5 w-5" />
            Árvore de Herança
          </CardTitle>
          <CardDescription>
            Visualize a hierarquia de herança dos seus TBAs
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {renderHeritageNode(mockHeritageTree)}
          </div>
        </CardContent>
      </Card>

      {/* Heritage Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6 text-center">
            <Users className="h-8 w-8 mx-auto mb-2 text-blue-500" />
            <div className="text-2xl font-bold">4</div>
            <div className="text-sm text-muted-foreground">Total de Herdeiros</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 text-center">
            <TreePine className="h-8 w-8 mx-auto mb-2 text-green-500" />
            <div className="text-2xl font-bold">3</div>
            <div className="text-sm text-muted-foreground">Gerações</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 text-center">
            <Gift className="h-8 w-8 mx-auto mb-2 text-purple-500" />
            <div className="text-2xl font-bold">5.35</div>
            <div className="text-sm text-muted-foreground">ETH Total na Árvore</div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default TBAHeritage;
