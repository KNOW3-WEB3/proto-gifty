
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { QrCode, Download, Share2 } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import QRCode from 'qrcode';

interface NFTMetadata {
  name: string;
  description: string;
  image: string;
  attributes: Array<{ trait_type: string; value: string }>;
}

interface QRData {
  nft: NFTMetadata;
  productType: string;
  claimUrl: string;
  timestamp: number;
  claimId: string;
}

const QRCodeGenerator: React.FC = () => {
  const [nftData, setNftData] = useState<NFTMetadata>({
    name: '',
    description: '',
    image: '',
    attributes: []
  });
  const [productType, setProductType] = useState('');
  const [qrCodeUrl, setQrCodeUrl] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);
  const { toast } = useToast();

  const addAttribute = () => {
    setNftData(prev => ({
      ...prev,
      attributes: [...prev.attributes, { trait_type: '', value: '' }]
    }));
  };

  const updateAttribute = (index: number, field: 'trait_type' | 'value', value: string) => {
    setNftData(prev => ({
      ...prev,
      attributes: prev.attributes.map((attr, i) => 
        i === index ? { ...attr, [field]: value } : attr
      )
    }));
  };

  const removeAttribute = (index: number) => {
    setNftData(prev => ({
      ...prev,
      attributes: prev.attributes.filter((_, i) => i !== index)
    }));
  };

  const generateQRCode = async () => {
    if (!nftData.name || !nftData.description || !productType) {
      toast({
        title: "Erro",
        description: "Preencha todos os campos obrigatórios.",
        variant: "destructive",
      });
      return;
    }

    setIsGenerating(true);

    try {
      const claimId = `claim_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const baseUrl = window.location.origin;
      
      const qrData: QRData = {
        nft: nftData,
        productType,
        claimUrl: `${baseUrl}/phygital?tab=claim`,
        timestamp: Date.now(),
        claimId
      };

      const dataString = encodeURIComponent(JSON.stringify(qrData));
      const qrContent = `${baseUrl}/phygital?tab=claim&data=${dataString}`;

      const qrCodeDataUrl = await QRCode.toDataURL(qrContent, {
        width: 400,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      });

      setQrCodeUrl(qrCodeDataUrl);

      toast({
        title: "Sucesso!",
        description: "QR Code gerado com sucesso!",
      });

    } catch (error) {
      console.error('Error generating QR code:', error);
      toast({
        title: "Erro",
        description: "Não foi possível gerar o QR code.",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadQRCode = () => {
    if (!qrCodeUrl) return;

    const link = document.createElement('a');
    link.download = `qr-code-${nftData.name.replace(/\s+/g, '-').toLowerCase()}.png`;
    link.href = qrCodeUrl;
    link.click();
  };

  const shareQRCode = async () => {
    if (!qrCodeUrl) return;

    try {
      const response = await fetch(qrCodeUrl);
      const blob = await response.blob();
      const file = new File([blob], `qr-code-${nftData.name}.png`, { type: 'image/png' });

      if (navigator.share && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: `QR Code - ${nftData.name}`,
          text: `QR Code para reivindicar o NFT: ${nftData.name}`,
          files: [file]
        });
      } else {
        downloadQRCode();
      }
    } catch (error) {
      console.error('Error sharing QR code:', error);
      downloadQRCode();
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <QrCode className="h-5 w-5" />
            Gerar QR Code para NFT
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* NFT Metadata Form */}
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="nft-name">Nome do NFT *</Label>
                <Input
                  id="nft-name"
                  placeholder="Ex: Camiseta Exclusiva #001"
                  value={nftData.name}
                  onChange={(e) => setNftData(prev => ({ ...prev, name: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="nft-description">Descrição *</Label>
                <Textarea
                  id="nft-description"
                  placeholder="Descreva o NFT e suas características especiais..."
                  value={nftData.description}
                  onChange={(e) => setNftData(prev => ({ ...prev, description: e.target.value }))}
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="nft-image">URL da Imagem</Label>
                <Input
                  id="nft-image"
                  placeholder="https://exemplo.com/imagem.jpg"
                  value={nftData.image}
                  onChange={(e) => setNftData(prev => ({ ...prev, image: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="product-type">Tipo de Produto *</Label>
                <Input
                  id="product-type"
                  placeholder="Ex: Vestuário, Acessório, Colecionável"
                  value={productType}
                  onChange={(e) => setProductType(e.target.value)}
                />
              </div>

              {/* Attributes */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label>Atributos</Label>
                  <Button onClick={addAttribute} variant="outline" size="sm">
                    Adicionar Atributo
                  </Button>
                </div>
                
                {nftData.attributes.map((attr, index) => (
                  <div key={index} className="grid grid-cols-2 gap-2">
                    <Input
                      placeholder="Tipo (ex: Cor)"
                      value={attr.trait_type}
                      onChange={(e) => updateAttribute(index, 'trait_type', e.target.value)}
                    />
                    <div className="flex gap-1">
                      <Input
                        placeholder="Valor (ex: Azul)"
                        value={attr.value}
                        onChange={(e) => updateAttribute(index, 'value', e.target.value)}
                      />
                      <Button
                        onClick={() => removeAttribute(index)}
                        variant="outline"
                        size="sm"
                        className="px-2"
                      >
                        ×
                      </Button>
                    </div>
                  </div>
                ))}
              </div>

              <Button 
                onClick={generateQRCode} 
                disabled={isGenerating}
                className="w-full"
              >
                {isGenerating ? 'Gerando...' : 'Gerar QR Code'}
              </Button>
            </div>

            {/* QR Code Preview */}
            <div className="space-y-4">
              <div className="border rounded-lg p-6 text-center min-h-[400px] flex flex-col items-center justify-center">
                {qrCodeUrl ? (
                  <div className="space-y-4">
                    <img 
                      src={qrCodeUrl} 
                      alt="QR Code" 
                      className="max-w-full max-h-80 rounded-lg shadow-lg"
                    />
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">
                        QR Code gerado para: <strong>{nftData.name}</strong>
                      </p>
                      <div className="flex gap-2">
                        <Button onClick={downloadQRCode} variant="outline" size="sm">
                          <Download className="mr-2 h-4 w-4" />
                          Download
                        </Button>
                        <Button onClick={shareQRCode} variant="outline" size="sm">
                          <Share2 className="mr-2 h-4 w-4" />
                          Compartilhar
                        </Button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center space-y-4">
                    <QrCode className="h-16 w-16 mx-auto text-muted-foreground" />
                    <div>
                      <h3 className="font-semibold mb-2">Pré-visualização do QR Code</h3>
                      <p className="text-muted-foreground">
                        Preencha os dados e clique em "Gerar QR Code"
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default QRCodeGenerator;
