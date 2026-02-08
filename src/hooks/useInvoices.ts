import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export type InvoiceStatus = 'draft' | 'sent' | 'paid' | 'cancelled';
export type InvoiceItemType = 'accommodation' | 'meal' | 'activity' | 'shuttle' | 'equipment' | 'other';

export interface InvoiceItem {
  id?: string;
  invoice_id?: string;
  item_type: InvoiceItemType;
  description: string;
  quantity: number;
  unit_price: number;
  total_price: number;
}

export interface Invoice {
  id: string;
  invoice_number: string;
  booking_id: string | null;
  guest_id: string | null;
  issue_date: string;
  due_date: string | null;
  subtotal: number;
  tax_rate: number;
  tax_amount: number;
  total_amount: number;
  status: InvoiceStatus;
  notes: string | null;
  created_at: string;
  updated_at: string;
  guests?: { full_name: string; email: string | null; phone: string | null; address: string | null; country: string | null } | null;
  bookings?: { check_in: string; check_out: string; booking_type: string } | null;
  invoice_items?: InvoiceItem[];
}

export interface CreateInvoiceData {
  booking_id?: string | null;
  guest_id: string;
  issue_date: string;
  due_date?: string | null;
  tax_rate?: number;
  notes?: string | null;
  items: Omit<InvoiceItem, 'id' | 'invoice_id'>[];
}

export function useInvoices() {
  return useQuery({
    queryKey: ['invoices'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('invoices')
        .select(`
          *,
          guests(full_name, email, phone, address, country),
          bookings(check_in, check_out, booking_type),
          invoice_items(*)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as Invoice[];
    },
  });
}

export function useInvoice(id: string | undefined) {
  return useQuery({
    queryKey: ['invoice', id],
    queryFn: async () => {
      if (!id) return null;
      const { data, error } = await supabase
        .from('invoices')
        .select(`
          *,
          guests(full_name, email, phone, address, country),
          bookings(check_in, check_out, booking_type),
          invoice_items(*)
        `)
        .eq('id', id)
        .maybeSingle();

      if (error) throw error;
      return data as Invoice | null;
    },
    enabled: !!id,
  });
}

export function useCreateInvoice() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: CreateInvoiceData) => {
      // Generate invoice number based on count + timestamp
      const { count } = await supabase
        .from('invoices')
        .select('*', { count: 'exact', head: true });
      
      const invoiceNumber = `INV-${String((count || 0) + 1001).padStart(5, '0')}`;

      // Calculate totals
      const subtotal = data.items.reduce((sum, item) => sum + item.total_price, 0);
      const taxRate = data.tax_rate || 0;
      const taxAmount = subtotal * (taxRate / 100);
      const totalAmount = subtotal + taxAmount;

      // Create invoice
      const { data: invoice, error: invoiceError } = await supabase
        .from('invoices')
        .insert({
          invoice_number: invoiceNumber,
          booking_id: data.booking_id || null,
          guest_id: data.guest_id,
          issue_date: data.issue_date,
          due_date: data.due_date || null,
          subtotal,
          tax_rate: taxRate,
          tax_amount: taxAmount,
          total_amount: totalAmount,
          status: 'draft',
          notes: data.notes || null,
        })
        .select()
        .single();

      if (invoiceError) throw invoiceError;

      // Create invoice items
      if (data.items.length > 0) {
        const { error: itemsError } = await supabase
          .from('invoice_items')
          .insert(
            data.items.map(item => ({
              invoice_id: invoice.id,
              item_type: item.item_type,
              description: item.description,
              quantity: item.quantity,
              unit_price: item.unit_price,
              total_price: item.total_price,
            }))
          );

        if (itemsError) throw itemsError;
      }

      return invoice;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      toast({
        title: 'Invoice created',
        description: 'The invoice has been created successfully.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
}

export function useUpdateInvoiceStatus() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: InvoiceStatus }) => {
      const { error } = await supabase
        .from('invoices')
        .update({ status })
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      toast({
        title: 'Status updated',
        description: 'Invoice status has been updated.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
}

export function useDeleteInvoice() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('invoices')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      toast({
        title: 'Invoice deleted',
        description: 'The invoice has been deleted.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
}
