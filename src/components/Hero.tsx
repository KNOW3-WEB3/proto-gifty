
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { Motion, LazyImage } from "@/components/ui/motion";
import { useWeb3 } from "@/contexts/Web3Context";
import ConnectWallet from "./ConnectWallet";

const Hero = () => {
  const { isConnected } = useWeb3();
  
  return (
    <section className="pt-32 pb-20 px-6 md:px-10 overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-8 items-center">
          <div className="order-2 lg:order-1">
            <Motion animation="fade-up" delay={100}>
              <div className="chip mb-4">Revolução nos Pagamentos</div>
            </Motion>
            
            <Motion animation="fade-up" delay={200}>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-6 text-balance">
                O Futuro dos Pagamentos com Tecnologia NFT
              </h1>
            </Motion>
            
            <Motion animation="fade-up" delay={300}>
              <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-xl text-balance">
                Substituindo a tecnologia de cartão de crédito pré-pago por aplicações em NFT, 
                criando uma experiência mais segura, transparente e eficiente.
              </p>
            </Motion>
            
            <Motion animation="fade-up" delay={400}>
              <div className="flex flex-col sm:flex-row gap-4">
                {isConnected ? (
                  <Button className="button-primary group">
                    Acesse Sua Carteira NFT
                    <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Button>
                ) : (
                  <ConnectWallet className="button-primary group" />
                )}
                <Button variant="outline" className="button-secondary">
                  Saiba Mais
                </Button>
              </div>
            </Motion>
          </div>
          
          <div className="order-1 lg:order-2 flex justify-center lg:justify-end">
            <Motion animation="scale-in" delay={500}>
              <div className="relative">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-primary/30 to-primary/10 rounded-3xl blur-xl opacity-70"></div>
                <div className="relative bg-white/90 backdrop-blur-sm p-6 rounded-3xl shadow-xl max-w-md">
                  <LazyImage 
                    src="https://images.unsplash.com/photo-1618044733300-9472054094ee?ixlib=rb-4.0.3&auto=format&fit=crop&q=80&w=600&h=400" 
                    alt="NFT Payment Technology" 
                    className="w-full h-auto rounded-xl mb-6 object-cover"
                  />
                  
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Saldo Disponível</p>
                      <p className="text-2xl font-bold">R$ 2.468,00</p>
                    </div>
                    <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                      <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center">
                        <div className="w-4 h-4 bg-primary rounded-full"></div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center mr-3">
                          <div className="w-4 h-4 bg-primary/60 rounded-full"></div>
                        </div>
                        <span className="font-medium">Café Matinal</span>
                      </div>
                      <span className="font-medium">R$ 12,50</span>
                    </div>
                    
                    <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center mr-3">
                          <div className="w-4 h-4 bg-primary/60 rounded-full"></div>
                        </div>
                        <span className="font-medium">Supermercado</span>
                      </div>
                      <span className="font-medium">R$ 137,82</span>
                    </div>
                  </div>
                  
                  <div className="mt-6 pt-4 border-t border-border">
                    <div className="relative h-2 bg-muted rounded-full overflow-hidden">
                      <div className="absolute top-0 left-0 h-full w-3/4 bg-primary rounded-full"></div>
                    </div>
                    <div className="flex justify-between mt-2 text-xs text-muted-foreground">
                      <span>Limite Utilizado: 75%</span>
                      <span>R$ 3.000,00</span>
                    </div>
                  </div>
                </div>
              </div>
            </Motion>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
