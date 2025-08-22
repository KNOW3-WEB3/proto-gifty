
import { Check, X } from "lucide-react";
import { Motion } from "@/components/ui/motion";

const comparisonData = [
  {
    feature: "Segurança",
    traditional: {
      status: false,
      description: "Vulnerável a fraudes e clonagens"
    },
    nft: {
      status: true,
      description: "Criptografia avançada e verificação em blockchain"
    }
  },
  {
    feature: "Transparência",
    traditional: {
      status: false,
      description: "Processos opacos gerenciados por instituições"
    },
    nft: {
      status: true,
      description: "Histórico de transações público e verificável"
    }
  },
  {
    feature: "Velocidade",
    traditional: {
      status: false,
      description: "Liquidação em 1-3 dias úteis"
    },
    nft: {
      status: true,
      description: "Liquidação quase instantânea (segundos)"
    }
  },
  {
    feature: "Custos",
    traditional: {
      status: false,
      description: "Taxas altas para comerciantes e consumidores"
    },
    nft: {
      status: true,
      description: "Taxas significativamente reduzidas"
    }
  },
  {
    feature: "Controle",
    traditional: {
      status: false,
      description: "Limitado pelo emissor do cartão"
    },
    nft: {
      status: true,
      description: "Total controle sobre limites e regras de uso"
    }
  },
  {
    feature: "Programabilidade",
    traditional: {
      status: false,
      description: "Funções fixas e limitadas"
    },
    nft: {
      status: true,
      description: "Contratos inteligentes personalizáveis"
    }
  }
];

const Comparison = () => {
  return (
    <section id="comparison" className="py-20 px-6 md:px-10 bg-secondary/50">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <Motion animation="fade-up">
            <div className="chip mx-auto mb-4">Comparação</div>
          </Motion>
          
          <Motion animation="fade-up" delay={100}>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
              NFT vs. Cartões Pré-pagos Tradicionais
            </h2>
          </Motion>
          
          <Motion animation="fade-up" delay={200}>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Descubra como nossa solução baseada em NFT supera as limitações dos cartões pré-pagos tradicionais.
            </p>
          </Motion>
        </div>
        
        <div className="overflow-x-auto">
          <Motion animation="fade-up" delay={300}>
            <table className="w-full min-w-[768px]">
              <thead>
                <tr>
                  <th className="p-4 text-left font-medium text-lg">Recurso</th>
                  <th className="p-4 text-left font-medium text-lg">Cartões Tradicionais</th>
                  <th className="p-4 text-left font-medium text-lg">Tecnologia NFT</th>
                </tr>
              </thead>
              <tbody>
                {comparisonData.map((item, index) => (
                  <tr 
                    key={index} 
                    className={index % 2 === 0 ? "bg-white/50" : "bg-white/20"}
                  >
                    <td className="p-4 font-medium">{item.feature}</td>
                    <td className="p-4">
                      <div className="flex items-start">
                        <div className="mr-3 mt-1">
                          <X className="h-5 w-5 text-destructive" />
                        </div>
                        <p>{item.traditional.description}</p>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-start">
                        <div className="mr-3 mt-1">
                          <Check className="h-5 w-5 text-primary" />
                        </div>
                        <p>{item.nft.description}</p>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Motion>
        </div>
      </div>
    </section>
  );
};

export default Comparison;
