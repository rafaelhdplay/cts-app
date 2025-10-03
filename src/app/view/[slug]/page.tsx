
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { notFound } from 'next/navigation';
import { cn } from '@/lib/utils';

const sections = {
  'versiculo-salmo-do-dia': { url: 'https://cruzterrasanta.com.br/biblia-sagrada/versiculo-do-dia', title: 'Versículo/Salmo do Dia' },
  'santo-do-dia': { url: 'https://cruzterrasanta.com.br/santos-e-icones-catolicos/', title: 'Santos do Mês' },
  'biblia-online': { url: 'https://cruzterrasanta.com.br/biblia-sagrada/livros', title: 'Bíblia Online' },
  'oracoes': { url: 'https://cruzterrasanta.com.br/oracao-terco-de-santo/', title: 'Oração, Terço de Santos' },
  'todos-os-santos': { url: 'https://cruzterrasanta.com.br/lista-completa-de-santos-e-icones-catolicos/', title: 'Todos os Santos' },
  'shop-premium': { url: 'https://shop.cruzterrasanta.com.br/catalogo/', title: 'Shopping Premium' },
};

type SectionPageProps = {
  params: {
    slug: string;
  };
};

export async function generateMetadata({ params }: SectionPageProps) {
  const section = sections[params.slug as keyof typeof sections];
  if (!section) {
    return {
      title: 'Página não encontrada',
    };
  }
  return {
    title: `${section.title} | Cruz Terra Santa`,
  };
}

export async function generateStaticParams() {
  return Object.keys(sections).map((slug) => ({
    slug,
  }));
}

export default function SectionPage({ params }: SectionPageProps) {
  const section = sections[params.slug as keyof typeof sections];

  if (!section) {
    notFound();
  }

  return (
    <div className="flex flex-col h-dvh bg-background">
      <header className="flex items-center justify-between p-3 border-b border-border bg-card shadow-sm sticky top-0 z-10">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/" aria-label="Voltar para a página inicial">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <h1 className={cn('text-lg font-headline font-semibold text-foreground truncate', 'sm:text-xl')}>
          {section.title}
        </h1>
        <div className="w-10"></div> {/* Spacer to balance the header */}
      </header>
      <main className="flex-1 overflow-hidden bg-white">
        <iframe
          src={section.url}
          title={section.title}
          className="w-full h-full border-0"
          // Note: Some websites may prevent embedding via X-Frame-Options headers.
          // This iframe will only work if cruzterrasanta.com.br allows it.
        />
      </main>
    </div>
  );
}
