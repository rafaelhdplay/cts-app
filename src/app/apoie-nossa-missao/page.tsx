
'use client';

import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, Server, PenSquare, BrainCircuit } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import placeholderImages from '@/lib/placeholder-images.json';

const DONATION_URL = 'https://biolivre.com.br/cruzterrasanta';

const DonationButton = ({ children, className, ...props }: React.ComponentProps<typeof Button>) => (
  <a href={DONATION_URL} target="_blank" rel="noopener noreferrer">
    <Button className={cn('w-full', className)} {...props}>
      {children}
    </Button>
  </a>
);

export default function DonationPage() {
  const headerImage = placeholderImages.donation_header;

  return (
    <div className="flex flex-col min-h-screen bg-muted/20 dark:bg-background">
      <header className="flex items-center justify-between p-3 border-b border-border bg-card shadow-sm sticky top-0 z-20">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/" aria-label="Voltar para a página inicial">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <h1 className={cn('text-lg font-headline font-semibold text-foreground truncate', 'sm:text-xl')}>
          Apoie Nossa Missão
        </h1>
        <div className="w-10"></div> {/* Spacer */}
      </header>

      <main className="flex-1">
        {/* Seção 1: Cabeçalho Principal */}
        <section className="relative text-center bg-card dark:bg-background pt-10 pb-12 px-4">
          <div className="max-w-3xl mx-auto">
             <div className="mb-8 rounded-lg overflow-hidden shadow-xl">
                 <Image
                    src={headerImage.src}
                    alt="Mãos unidas em oração, simbolizando apoio e fé"
                    width={headerImage.width}
                    height={headerImage.height}
                    data-ai-hint={headerImage['data-ai-hint']}
                    className="w-full h-auto object-cover"
                    priority
                />
            </div>

            <h1 className="text-3xl sm:text-4xl font-headline font-bold text-foreground mb-4">
              Sua Fé em Ação: Faça Parte da Nossa Missão
            </h1>
            <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
              O Cruz Terra Santa é um portal 100% gratuito que alcança mais de 1 milhão fiéis todos os dias. Sua generosidade é a força que mantém esta obra de evangelização digital viva e no ar.
            </p>
            <DonationButton size="lg" className="shadow-lg font-bold text-base sm:text-lg h-12 max-w-md mx-auto">
              QUERO FAZER PARTE DA MISSÃO
            </DonationButton>
          </div>
        </section>

        {/* Seção 2: O Impacto da Sua Fé */}
        <section className="py-16 px-4 bg-background dark:bg-muted/20">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-2xl sm:text-3xl font-headline font-semibold text-foreground mb-4">
              Para Onde Vai a Sua Doação?
            </h2>
            <p className="text-muted-foreground mb-12 max-w-2xl mx-auto">
              Somos uma equipe pequena com uma missão gigante. Cada contribuição é usada diretamente para manter e expandir este trabalho:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
              <div className="flex flex-col items-center text-center">
                <div className="flex items-center justify-center h-16 w-16 rounded-full bg-primary/10 text-primary mb-4">
                  <Server className="h-8 w-8" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Manutenção do App</h3>
                <p className="text-sm text-muted-foreground">
                  Custos de servidores e tecnologia para manter o aplicativo rápido, seguro e sempre disponível para você, 24 horas por dia.
                </p>
              </div>
              <div className="flex flex-col items-center text-center">
                <div className="flex items-center justify-center h-16 w-16 rounded-full bg-primary/10 text-primary mb-4">
                  <PenSquare className="h-8 w-8" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Novos Conteúdos</h3>
                <p className="text-sm text-muted-foreground">
                  Investimento em pesquisa e criação de novas orações, estudos bíblicos e histórias de santos para alimentar sua fé.
                </p>
              </div>
              <div className="flex flex-col items-center text-center">
                <div className="flex items-center justify-center h-16 w-16 rounded-full bg-primary/10 text-primary mb-4">
                  <BrainCircuit className="h-8 w-8" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Evolução da FreiA</h3>
                <p className="text-sm text-muted-foreground">
                  Manter e aprimorar nossa inteligência artificial católica, a FreiA, para que ela possa continuar a ajudar milhares de fiéis em suas dúvidas e orações.
                </p>
              </div>
            </div>
            <div className="mt-12">
              <DonationButton variant="outline" size="lg" className="max-w-md mx-auto h-12 text-base">
                APOIAR A EVANGELIZAÇÃO DIGITAL
              </DonationButton>
            </div>
          </div>
        </section>

        {/* Seção 3: O Que Diz a Nossa Comunidade */}
        <section className="py-16 px-4 bg-card dark:bg-background">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-2xl sm:text-3xl font-headline font-semibold text-foreground mb-12">
              Vozes da Nossa Comunidade
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
              <Card className="bg-muted/30 dark:bg-muted/10 border-l-4 border-primary">
                <CardContent className="p-6 text-left">
                  <p className="italic text-muted-foreground mb-4">
                    "Encontrei no Cruz Terra Santa um refúgio diário. A FreiA me ajuda a rezar e entender a fé de uma forma que eu nunca imaginei."
                  </p>
                  <p className="font-bold text-sm text-foreground">- Maria S., São Paulo</p>
                </CardContent>
              </Card>
              <Card className="bg-muted/30 dark:bg-muted/10 border-l-4 border-primary">
                <CardContent className="p-6 text-left">
                  <p className="italic text-muted-foreground mb-4">
                    "Este aplicativo é uma bênção. Uso todos os dias para o versículo do dia e as orações. Já apoiei e peço que todos apoiem."
                  </p>
                  <p className="font-bold text-sm text-foreground">- João P., Ceará</p>
                </CardContent>
              </Card>
            </div>
            <DonationButton size="lg" className="max-w-md mx-auto h-12 text-base">
              JUNTAR-ME AOS APOIADORES
            </DonationButton>
          </div>
        </section>
        
        {/* Seção 4: A Chamada Final */}
        <section className="py-16 px-4 text-center bg-primary/5 dark:bg-muted/20">
          <div className="max-w-2xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-headline font-semibold text-foreground mb-4">
              Um Pequeno Gesto, Uma Obra Gigante
            </h2>
            <p className="text-muted-foreground mb-8">
              Não recebemos financiamento de nenhuma grande organização. Nossa obra é mantida pela providência divina e pela generosidade de pessoas como você. Considere fazer uma doação de qualquer valor e ajude a manter a chama da fé acesa na internet.
            </p>
            <DonationButton size="lg" className="h-14 text-lg font-bold shadow-xl animate-pulse">
              FAZER MINHA DOAÇÃO AGORA
            </DonationButton>
          </div>
        </section>
      </main>
    </div>
  );
}
