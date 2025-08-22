
import { Motion, LazyImage } from "@/components/ui/motion";

const steps = [
  {
    number: "01",
    title: "Criação de Identidade Digital",
    description: "Estabeleça sua identidade digital segura usando criptografia de chave pública, permitindo autenticação sem dependência de terceiros."
  },
  {
    number: "02",
    title: "Emissão de NFT de Pagamento",
    description: "Seus instrumentos de pagamento são emitidos como NFTs únicos, contendo regras programáveis e limites de gastos personalizados."
  },
  {
    number: "03",
    title: "Processamento Descentralizado",
    description: "As transações são processadas através de uma rede descentralizada, eliminando intermediários e reduzindo custos."
  },
  {
    number: "04",
    title: "Liquidação Instantânea",
    description: "Pagamentos são liquidados em segundos, com confirmação imediata e registro permanente no blockchain."
  }
];

const HowItWorks = () => {
  return (
    <section id="how-it-works" className="py-20 px-6 md:px-10 overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <Motion animation="fade-up">
            <div className="chip mx-auto mb-4">Processo</div>
          </Motion>
          
          <Motion animation="fade-up" delay={100}>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
              Como Funciona
            </h2>
          </Motion>
          
          <Motion animation="fade-up" delay={200}>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Um sistema simples e poderoso que combina a segurança do blockchain com a facilidade de uso que você espera.
            </p>
          </Motion>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <div className="space-y-12">
              {steps.map((step, index) => (
                <Motion 
                  key={index} 
                  animation="fade-up" 
                  delay={300 + index * 100}
                >
                  <div className="flex">
                    <div className="mr-6">
                      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                        {step.number}
                      </div>
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold mb-2">{step.title}</h3>
                      <p className="text-muted-foreground">{step.description}</p>
                    </div>
                  </div>
                </Motion>
              ))}
            </div>
          </div>
          
          <Motion animation="slide-in-right" delay={700}>
            <div className="relative rounded-2xl overflow-hidden shadow-2xl">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-primary/20 to-primary/5 rounded-2xl blur-xl opacity-70"></div>
              <div className="relative">
                <LazyImage 
                  src="https://images.unsplash.com/photo-1639322537504-6427a16b0a28?ixlib=rb-4.0.3&auto=format&fit=crop&q=80&w=800&h=1000" 
                  alt="NFT Payment Process" 
                  className="w-full h-auto rounded-2xl"
                />
                
                <div className="absolute bottom-0 left-0 right-0 p-6 glassmorphism rounded-b-2xl">
                  <div className="flex items-center mb-4">
                    <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center mr-4">
                      <div className="w-6 h-6 rounded-full bg-primary"></div>
                    </div>
                    <div>
                      <p className="text-sm text-foreground/70">Status da Transação</p>
                      <p className="font-semibold">Confirmada • 0.5s</p>
                    </div>
                  </div>
                  
                  <div className="w-full h-1.5 bg-white/30 rounded-full overflow-hidden">
                    <div className="h-full w-full bg-primary rounded-full animate-pulse"></div>
                  </div>
                </div>
              </div>
            </div>
          </Motion>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
