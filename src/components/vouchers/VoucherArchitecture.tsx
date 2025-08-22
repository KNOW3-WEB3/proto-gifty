
import React from 'react';
import { Card, CardContent } from "@/components/ui/card";

const VoucherArchitecture = () => {
  return (
    <div className="space-y-8">
      <div className="bg-white p-6 rounded-lg border shadow-sm">
        <h3 className="text-lg font-medium mb-4">NFT Voucher System Architecture</h3>
        
        <div className="overflow-x-auto">
          <div className="min-w-[800px] p-4">
            {/* Architecture Diagram */}
            <div className="relative" style={{ height: "500px" }}>
              {/* Registry */}
              <div className="absolute left-[50px] top-[50px] w-[200px] border border-gray-300 rounded-md p-4 bg-blue-50">
                <h4 className="font-semibold mb-2">NFTVoucherRegistry</h4>
                <ul className="text-sm space-y-1">
                  <li>+ registerVoucher()</li>
                  <li>+ isRegistered()</li>
                  <li>+ revokeVoucher()</li>
                </ul>
              </div>
              
              {/* Genesis Contract */}
              <div className="absolute left-[300px] top-[50px] w-[200px] border border-gray-300 rounded-md p-4 bg-green-50">
                <h4 className="font-semibold mb-2">NFTGenesisContract</h4>
                <ul className="text-sm space-y-1">
                  <li>+ mint()</li>
                  <li>+ setCampaignMetadata()</li>
                  <li>+ getCampaignMetadata()</li>
                </ul>
              </div>
              
              {/* Voucher Implementation */}
              <div className="absolute left-[300px] top-[200px] w-[200px] border border-gray-300 rounded-md p-4 bg-yellow-50">
                <h4 className="font-semibold mb-2">VoucherImplementation</h4>
                <ul className="text-sm space-y-1">
                  <li>+ mint()</li>
                  <li>+ redeem()</li>
                  <li>+ isValid()</li>
                  <li>+ transferVoucher()</li>
                </ul>
              </div>
              
              {/* ERC6551 */}
              <div className="absolute left-[550px] top-[200px] w-[200px] border border-gray-300 rounded-md p-4 bg-purple-50">
                <h4 className="font-semibold mb-2">ERC6551Account</h4>
                <ul className="text-sm space-y-1">
                  <li>+ execute()</li>
                  <li>+ isValidSigner()</li>
                </ul>
              </div>
              
              {/* Campaign Manager */}
              <div className="absolute left-[50px] top-[350px] w-[200px] border border-gray-300 rounded-md p-4 bg-red-50">
                <h4 className="font-semibold mb-2">CampaignManager</h4>
                <ul className="text-sm space-y-1">
                  <li>+ createCampaign()</li>
                  <li>+ issueBatchVouchers()</li>
                  <li>+ pauseCampaign()</li>
                  <li>+ getCampaignStats()</li>
                </ul>
              </div>
              
              {/* Voucher Service */}
              <div className="absolute left-[550px] top-[350px] w-[200px] border border-gray-300 rounded-md p-4 bg-indigo-50">
                <h4 className="font-semibold mb-2">VoucherService</h4>
                <ul className="text-sm space-y-1">
                  <li>+ redeemVoucher()</li>
                  <li>+ verifyVoucher()</li>
                  <li>+ getVoucherHistory()</li>
                  <li>+ transferVoucher()</li>
                </ul>
              </div>
              
              {/* Connection Lines */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none">
                {/* Registry to Genesis */}
                <line x1="250" y1="75" x2="300" y2="75" stroke="black" strokeDasharray="4" />
                
                {/* Genesis to Voucher */}
                <line x1="400" y1="125" x2="400" y2="200" stroke="black" strokeDasharray="4" />
                
                {/* Voucher to ERC6551 */}
                <line x1="500" y1="225" x2="550" y2="225" stroke="black" strokeDasharray="4" />
                
                {/* Campaign to Genesis */}
                <line x1="150" y1="350" x2="150" y2="200" stroke="black" strokeDasharray="4" />
                <line x1="150" y1="200" x2="300" y2="100" stroke="black" strokeDasharray="4" />
                
                {/* Service to Voucher */}
                <line x1="650" y1="350" x2="650" y2="275" stroke="black" strokeDasharray="4" />
                <line x1="650" y1="275" x2="500" y2="225" stroke="black" strokeDasharray="4" />
              </svg>
            </div>
          </div>
        </div>
      </div>
      
      <div className="space-y-4">
        <h3 className="text-lg font-medium">Key Components</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card>
            <CardContent className="pt-6">
              <h4 className="font-medium mb-2">NFTVoucherRegistry</h4>
              <p className="text-sm text-muted-foreground">
                Maintains a registry of valid voucher contract implementations that can be used in the system.
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <h4 className="font-medium mb-2">NFTGenesisContract</h4>
              <p className="text-sm text-muted-foreground">
                The main ERC721 contract that represents campaigns and manages metadata for voucher issuance.
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <h4 className="font-medium mb-2">VoucherImplementation</h4>
              <p className="text-sm text-muted-foreground">
                Implements the core voucher functionality including minting, redemption and transfers.
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <h4 className="font-medium mb-2">ERC6551Account</h4>
              <p className="text-sm text-muted-foreground">
                Token-bound account standard that allows NFTs to own assets and interact with other contracts.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default VoucherArchitecture;
