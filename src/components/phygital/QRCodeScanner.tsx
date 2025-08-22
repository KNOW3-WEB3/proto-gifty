
import React, { useState, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Scan, Camera, Upload } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";

interface ScanResult {
  data: string;
  timestamp: number;
}

const QRCodeScanner: React.FC = () => {
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [manualInput, setManualInput] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleScan = (data: string) => {
    if (data) {
      setScanResult({
        data,
        timestamp: Date.now()
      });
      setIsScanning(false);
      
      toast({
        title: "QR Code escaneado!",
        description: "Dados do QR code capturados com sucesso.",
      });
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // In a real implementation, you would use a QR code reading library
      // For now, we'll simulate the process
      const reader = new FileReader();
      reader.onload = (e) => {
        // Simulate QR code reading from image
        toast({
          title: "Processando imagem...",
          description: "Analisando QR code na imagem.",
        });
        
        // Simulate processing delay
        setTimeout(() => {
          // This would be replaced with actual QR code detection
          toast({
            title: "QR Code detectado!",
            description: "Processamento da imagem concluído.",
          });
        }, 2000);
      };
      reader.readAsDataURL(file);
    }
  };

  const processManualInput = () => {
    if (manualInput.trim()) {
      handleScan(manualInput);
      setManualInput('');
    }
  };

  const startScanning = () => {
    setIsScanning(true);
    // In a real implementation, this would start the camera
    toast({
      title: "Scanner ativado",
      description: "Aponte a câmera para o QR code.",
    });
  };

  const stopScanning = () => {
    setIsScanning(false);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Scan className="h-5 w-5" />
            Scanner de QR Code
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Camera Scanner */}
          <div className="space-y-4">
            <div className="aspect-square bg-muted rounded-lg flex items-center justify-center">
              {isScanning ? (
                <div className="text-center space-y-4">
                  <Camera className="h-16 w-16 mx-auto animate-pulse" />
                  <p className="text-muted-foreground">Escaneando...</p>
                  <Button onClick={stopScanning} variant="outline">
                    Parar Scanner
                  </Button>
                </div>
              ) : (
                <div className="text-center space-y-4">
                  <Scan className="h-16 w-16 mx-auto text-muted-foreground" />
                  <p className="text-muted-foreground">Clique para ativar o scanner</p>
                  <Button onClick={startScanning}>
                    <Camera className="mr-2 h-4 w-4" />
                    Ativar Câmera
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* File Upload */}
          <div className="space-y-2">
            <Button 
              variant="outline" 
              className="w-full"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="mr-2 h-4 w-4" />
              Fazer Upload de Imagem
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              className="hidden"
            />
          </div>

          {/* Manual Input */}
          <div className="space-y-2">
            <div className="flex gap-2">
              <Input
                placeholder="Cole ou digite o código manualmente"
                value={manualInput}
                onChange={(e) => setManualInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && processManualInput()}
              />
              <Button onClick={processManualInput}>
                Processar
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Scan Result */}
      {scanResult && (
        <Card>
          <CardHeader>
            <CardTitle>Resultado do Scan</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="p-3 bg-muted rounded">
                <p className="text-sm font-mono break-all">{scanResult.data}</p>
              </div>
              <p className="text-xs text-muted-foreground">
                Escaneado em: {new Date(scanResult.timestamp).toLocaleString()}
              </p>
              <Button 
                onClick={() => {
                  // Process claim or redirect to claim page
                  if (scanResult.data.includes('/phygital/claim')) {
                    window.open(scanResult.data, '_blank');
                  }
                }}
                className="w-full"
              >
                Processar Reivindicação
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default QRCodeScanner;
