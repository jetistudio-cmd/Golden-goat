import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { Tables } from '@/integrations/supabase/types';

export type PricingConfig = Tables<'pricing_config'>;

export interface ServicePrice {
  id: string;
  name: string;
  price: number;
  unit: string;
  description?: string;
}

export function usePricingConfig() {
  return useQuery({
    queryKey: ['pricing-config'],
    queryFn: async (): Promise<PricingConfig[]> => {
      const { data, error } = await supabase
        .from('pricing_config')
        .select('*')
        .order('config_key', { ascending: true });

      if (error) throw error;
      return data || [];
    },
  });
}

export function useUpdatePricingConfig() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, config_value }: { id: string; config_value: number }) => {
      const { data, error } = await supabase
        .from('pricing_config')
        .update({ config_value })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pricing-config'] });
    },
  });
}

export function useCreatePricingConfig() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (config: { config_key: string; config_value: number; description?: string }) => {
      const { data, error } = await supabase
        .from('pricing_config')
        .insert(config)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pricing-config'] });
    },
  });
}

export function useUpsertPricingConfigs() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (configs: { config_key: string; config_value: number; description?: string }[]) => {
      // For each config, try to update existing or insert new
      const results = await Promise.all(
        configs.map(async (config) => {
          // First check if it exists
          const { data: existing } = await supabase
            .from('pricing_config')
            .select('id')
            .eq('config_key', config.config_key)
            .maybeSingle();

          if (existing) {
            // Update
            const { data, error } = await supabase
              .from('pricing_config')
              .update({ config_value: config.config_value, description: config.description })
              .eq('id', existing.id)
              .select()
              .single();

            if (error) throw error;
            return data;
          } else {
            // Insert
            const { data, error } = await supabase
              .from('pricing_config')
              .insert(config)
              .select()
              .single();

            if (error) throw error;
            return data;
          }
        })
      );

      return results;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pricing-config'] });
    },
  });
}
