'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

const prayerFormSchema = z.object({
  intention: z
    .string()
    .min(10, { message: 'Seu pedido deve ter pelo menos 10 caracteres.' })
    .max(500, { message: 'Seu pedido não pode exceder 500 caracteres.' }),
});

type PrayerFormValues = z.infer<typeof prayerFormSchema>;

export function PrayerForm() {
  const [isLoading, setIsLoading] = useState(false);
  const { user } = useAuth();

  const form = useForm<PrayerFormValues>({
    resolver: zodResolver(prayerFormSchema),
    defaultValues: {
      intention: '',
    },
  });

  const onSubmit = async (data: PrayerFormValues) => {
    if (!user) {
      // This should not happen if the component is rendered, but it's a good safeguard.
      form.setError('root', { message: 'Você precisa estar logado para enviar um pedido.' });
      return;
    }

    setIsLoading(true);
    console.log('Enviando pedido:', data.intention, 'por', user.displayName);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));

    setIsLoading(false);
    form.reset();
    // Here we will eventually call the function to save to Firestore
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Deixe seu Pedido de Oração</CardTitle>
        <CardDescription>
          Compartilhe sua intenção com a comunidade. Seu pedido será visível para que outros possam rezar por você.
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
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="flex justify-end">
              <Button type="submit" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Enviar Pedido
              </Button>
            </div>
            {form.formState.errors.root && (
              <p className="text-sm font-medium text-destructive text-center pt-2">
                {form.formState.errors.root.message}
              </p>
            )}
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
