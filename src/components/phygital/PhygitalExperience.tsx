
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { QrCode, Scan, Gift, Smartphone, Store } from 'lucide-react';
import QRCodeGenerator from './QRCodeGenerator';
import QRCodeScanner from './QRCodeScanner';
import PhysicalItemClaim from './PhysicalItemClaim';
import DigitalExperience from './DigitalExperience';

const PhygitalExperience: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');

  console.log('PhygitalExperience component loaded');

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
          Experiência Phygital NFT
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Conecte o mundo físico ao digital através de NFTs únicos e experiências interativas
        </p>
      </div>

      {/* Features Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="text-center">
            <QrCode className="h-12 w-12 mx-auto text-purple-600 mb-2" />
            <CardTitle className="text-lg">QR Code Integration</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground text-center">
              Gere e escaneie QR codes para conectar itens físicos a NFTs digitais
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="text-center">
            <Gift className="h-12 w-12 mx-auto text-pink-600 mb-2" />
            <CardTitle className="text-lg">Physical Claims</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground text-center">
              Reivindique NFTs através de produtos físicos autênticos
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="text-center">
            <Smartphone className="h-12 w-12 mx-auto text-blue-600 mb-2" />
            <CardTitle className="text-lg">Digital Experience</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground text-center">
              Desbloqueie experiências digitais exclusivas com seus NFTs
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Interface */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Visão Geral</TabsTrigger>
          <TabsTrigger value="generate">Gerar QR</TabsTrigger>
          <TabsTrigger value="claim">Reivindicar</TabsTrigger>
          <TabsTrigger value="experience">Experiência</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Store className="h-5 w-5" />
                Como Funciona a Experiência Phygital
              </CardTitle>
              <CardDescription>
                Entenda o processo completo de conexão física-digital
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <h3 className="font-semibold text-lg">Para Marcas/Criadores:</h3>
                  <ol className="list-decimal list-inside space-y-2 text-sm">
                    <li>Crie NFTs únicos para seus produtos físicos</li>
                    <li>Gere QR codes vinculados aos NFTs</li>
                    <li>Anexe os QR codes aos produtos físicos</li>
                    <li>Configure experiências digitais exclusivas</li>
                  </ol>
                </div>
                <div className="space-y-3">
                  <h3 className="font-semibold text-lg">Para Consumidores:</h3>
                  <ol className="list-decimal list-inside space-y-2 text-sm">
                    <li>Adquira o produto físico com QR code</li>
                    <li>Escaneie o QR code com o aplicativo</li>
                    <li>Reivindique o NFT associado</li>
                    <li>Acesse experiências digitais exclusivas</li>
                  </ol>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="generate">
          <QRCodeGenerator />
        </TabsContent>

        <TabsContent value="claim">
          <PhysicalItemClaim />
        </TabsContent>

        <TabsContent value="experience">
          <DigitalExperience />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default PhygitalExperience;
