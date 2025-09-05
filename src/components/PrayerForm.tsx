
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { addPrayerRequest } from '@/lib/firestore';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

const MAX_PRAYER_LENGTH = 500;

const prayerFormSchema = z.object({
  intention: z
    .string()
    .min(10, { message: 'Seu pedido deve ter pelo menos 10 caracteres.' })
    .max(MAX_PRAYER_LENGTH, { message: `Seu pedido não pode exceder ${MAX_PRAYER_LENGTH} caracteres.` }),
  isAnonymous: z.boolean().default(false),
});

type PrayerFormValues = z.infer<typeof prayerFormSchema>;

const defaultFormValues: PrayerFormValues = {
  intention: '',
  isAnonymous: false,
};

const ADMIN_EMAIL = 'cruzterrasanta@outlook.com';

export function PrayerForm() {
  const [isLoading, setIsLoading] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  const form = useForm<PrayerFormValues>({
    resolver: zodResolver(prayerFormSchema),
    defaultValues: defaultFormValues,
    mode: 'onChange',
  });
  
  const intentionValue = form.watch('intention');
  const characterCount = intentionValue?.length || 0;

  const onSubmit = async (data: PrayerFormValues) => {
    if (!user || !user.email) {
      toast({
        variant: "destructive",
        title: "Login Necessário",
        description: "Você precisa estar logado para enviar um pedido.",
      });
      return;
    }

    setIsLoading(true);
    
    try {
      let userName = data.isAnonymous ? 'Anônimo' : user.displayName || 'Anônimo';
      const userPhotoURL = data.isAnonymous ? '' : user.photoURL || '';

      // Adiciona uma verificação para o usuário administrador
      if (user.email === ADMIN_EMAIL && !data.isAnonymous) {
        userName = 'Cruz Terra Santa';
      }

      const isAutoApproved = user.email === ADMIN_EMAIL;

      await addPrayerRequest({
        userId: user.uid,
        userName: userName,
        userPhotoURL: userPhotoURL,
        intention: data.intention,
      }, user.email);
      
      toast({
        title: isAutoApproved ? "Pedido Publicado!" : "Pedido Enviado para Moderação!",
        description: isAutoApproved 
            ? "Sua intenção foi publicada diretamente no mural da comunidade."
            : "Sua intenção foi recebida e será revisada em breve pela nossa equipe. Obrigado!",
        className: 'bg-green-100 dark:bg-green-800'
      });

      form.reset(defaultFormValues);
    } catch (error) {
       toast({
        variant: "destructive",
        title: "Erro ao Enviar",
        description: "Não foi possível salvar seu pedido. Tente novamente.",
      });
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Deixe seu Pedido de Oração</CardTitle>
        <CardDescription>
          Compartilhe sua intenção com a comunidade. Seu pedido será revisado antes de ser publicado.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="intention"
              render={({ field }) => (
                <FormItem>
                  <FormLabel htmlFor="intention">Minha Intenção</FormLabel>
                  <FormControl>
                    <Textarea
                      id="intention"
                      placeholder="Escreva aqui seu pedido de oração, sua súplica ou agradecimento..."
                      {...field}
                      disabled={isLoading}
                      maxLength={MAX_PRAYER_LENGTH}
                    />
                  </FormControl>
                   <div className="flex justify-between items-start">
                    <FormMessage />
                    <span className={cn(
                      "text-xs ml-auto",
                      characterCount > MAX_PRAYER_LENGTH ? "text-destructive" : "text-muted-foreground"
                    )}>
                      {characterCount}/{MAX_PRAYER_LENGTH}
                    </span>
                  </div>
                </FormItem>
              )}
            />
             <FormField
              control={form.control}
              name="isAnonymous"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center space-x-2 space-y-0">
                  <FormControl>
                    <Checkbox
                      id="isAnonymous"
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      disabled={isLoading}
                    />
                  </FormControl>
                  <Label htmlFor="isAnonymous" className="font-normal cursor-pointer">
                    Publicar como anônimo
                  </Label>
                </FormItem>
              )}
            />
            <div className="flex justify-end">
              <Button type="submit" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Enviar Pedido
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
