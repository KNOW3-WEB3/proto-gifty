
import { CreditCard, Shield, Zap, BarChart, RefreshCw, Lock } from "lucide-react";
import { Motion } from "@/components/ui/motion";

const features = [
  {
    icon: <Shield className="h-6 w-6 text-primary" />,
    title: "Segurança Aprimorada",
    description: "Criptografia avançada e autenticação em múltiplos níveis para proteger suas transações financeiras."
  },
  {
    icon: <Zap className="h-6 w-6 text-primary" />,
    title: "Transações Instantâneas",
    description: "Transferências e pagamentos em tempo real, eliminando atrasos dos sistemas tradicionais."
  },
  {
    icon: <BarChart className="h-6 w-6 text-primary" />,
    title: "Rastreabilidade Total",
    description: "Histórico completo e imutável de todas as transações, garantindo transparência e auditabilidade."
  },
  {
    icon: <RefreshCw className="h-6 w-6 text-primary" />,
    title: "Interoperabilidade",
    description: "Compatibilidade com diversos sistemas financeiros e plataformas de blockchain."
  },
  {
    icon: <CreditCard className="h-6 w-6 text-primary" />,
    title: "Controle de Gastos",
    description: "Gerencie seus limites e categorias de gastos com precisão, recebendo alertas personalizados."
  },
  {
    icon: <Lock className="h-6 w-6 text-primary" />,
    title: "Propriedade Digital",
    description: "Seus ativos digitais são verdadeiramente seus, com controle total sobre suas chaves privadas."
  }
];

const Features = () => {
  return (
    <section id="features" className="py-20 px-6 md:px-10 bg-secondary/50">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <Motion animation="fade-up">
            <div className="chip mx-auto mb-4">Recursos</div>
          </Motion>
          
          <Motion animation="fade-up" delay={100}>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
              Revolucionando a Forma de Pagar
            </h2>
          </Motion>
          
          <Motion animation="fade-up" delay={200}>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Nossa tecnologia baseada em NFT oferece vantagens significativas sobre os métodos de pagamento tradicionais.
            </p>
          </Motion>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <Motion 
              key={index} 
              animation="fade-up" 
              delay={300 + index * 100}
              className="relative"
            >
              <div className="h-full p-6 rounded-xl bg-white border border-border shadow-sm card-hover">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </div>
            </Motion>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;
