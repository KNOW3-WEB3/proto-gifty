
import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { Motion } from '@/components/ui/motion';

const Contact = () => {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Simulate form submission
    setTimeout(() => {
      setIsSubmitting(false);
      toast({
        title: 'Mensagem enviada!',
        description: 'Entraremos em contato em breve.',
      });
      // Reset form
      setFormData({ name: '', email: '', message: '' });
    }, 1000);
  };

  return (
    <section id="contact" className="py-20 px-6 md:px-10">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <Motion animation="fade-up">
              <div className="chip mb-4">Contato</div>
            </Motion>
            
            <Motion animation="fade-up" delay={100}>
              <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
                Pronto para o Futuro dos Pagamentos?
              </h2>
            </Motion>
            
            <Motion animation="fade-up" delay={200}>
              <p className="text-lg text-muted-foreground mb-8">
                Estamos redefinindo o conceito de pagamentos digitais. Fale conosco para descobrir como podemos transformar sua experiência financeira.
              </p>
            </Motion>
            
            <Motion animation="fade-up" delay={300}>
              <div className="space-y-4">
                <div className="flex items-center">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center mr-4">
                    <div className="w-5 h-5 rounded-full bg-primary"></div>
                  </div>
                  <span>contato@nftpay.com</span>
                </div>
                
                <div className="flex items-center">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center mr-4">
                    <div className="w-5 h-5 rounded-full bg-primary"></div>
                  </div>
                  <span>+55 (11) 99999-9999</span>
                </div>
                
                <div className="flex items-center">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center mr-4">
                    <div className="w-5 h-5 rounded-full bg-primary"></div>
                  </div>
                  <span>São Paulo, Brasil</span>
                </div>
              </div>
            </Motion>
          </div>
          
          <Motion animation="fade-up" delay={400}>
            <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8 border border-border">
              <h3 className="text-2xl font-semibold mb-6">Entre em Contato</h3>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <label htmlFor="name" className="block text-sm font-medium">
                    Nome Completo
                  </label>
                  <Input
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className="w-full"
                    placeholder="Seu nome"
                  />
                </div>
                
                <div className="space-y-2">
                  <label htmlFor="email" className="block text-sm font-medium">
                    Email
                  </label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="w-full"
                    placeholder="seu@email.com"
                  />
                </div>
                
                <div className="space-y-2">
                  <label htmlFor="message" className="block text-sm font-medium">
                    Mensagem
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    required
                    className="w-full min-h-[120px] px-3 py-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-primary/30"
                    placeholder="Como podemos ajudar?"
                  />
                </div>
                
                <Button 
                  type="submit" 
                  className="button-primary w-full"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Enviando...' : 'Enviar Mensagem'}
                </Button>
              </form>
            </div>
          </Motion>
        </div>
      </div>
    </section>
  );
};

export default Contact;
