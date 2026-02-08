import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useCreateInvoice, InvoiceItem, InvoiceItemType } from '@/hooks/useInvoices';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Plus, Trash2 } from 'lucide-react';
import { format } from 'date-fns';

interface CreateInvoiceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  bookingId?: string | null;
  guestId?: string | null;
}

const itemTypes: { value: InvoiceItemType; label: string }[] = [
  { value: 'accommodation', label: 'Accommodation' },
  { value: 'meal', label: 'Meal' },
  { value: 'activity', label: 'Activity/Trek' },
  { value: 'shuttle', label: 'Shuttle/Transport' },
  { value: 'equipment', label: 'Equipment Rental' },
  { value: 'other', label: 'Other' },
];

export function CreateInvoiceDialog({ open, onOpenChange, bookingId, guestId }: CreateInvoiceDialogProps) {
  const createInvoice = useCreateInvoice();
  const [selectedGuestId, setSelectedGuestId] = useState<string>(guestId || '');
  const [issueDate, setIssueDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [dueDate, setDueDate] = useState('');
  const [taxRate, setTaxRate] = useState(0);
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState<Omit<InvoiceItem, 'id' | 'invoice_id'>[]>([
    { item_type: 'accommodation', description: '', quantity: 1, unit_price: 0, total_price: 0 }
  ]);

  const { data: guests } = useQuery({
    queryKey: ['guests-list'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('guests')
        .select('id, full_name')
        .eq('is_child', false)
        .order('full_name');
      if (error) throw error;
      return data;
    },
  });

  const { data: booking } = useQuery({
    queryKey: ['booking', bookingId],
    queryFn: async () => {
      if (!bookingId) return null;
      const { data, error } = await supabase
        .from('bookings')
        .select('*, guests(full_name)')
        .eq('id', bookingId)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!bookingId,
  });

  // Pre-fill from booking
  useEffect(() => {
    if (booking) {
      setSelectedGuestId(booking.guest_id || '');
      // Add accommodation item from booking
      const nights = Math.ceil(
        (new Date(booking.check_out).getTime() - new Date(booking.check_in).getTime()) / (1000 * 60 * 60 * 24)
      );
      const pricePerNight = booking.total_price / nights;
      setItems([
        {
          item_type: 'accommodation',
          description: `${booking.booking_type.replace('_', ' ')} - ${nights} night(s)`,
          quantity: nights,
          unit_price: pricePerNight,
          total_price: booking.total_price,
        }
      ]);
    }
  }, [booking]);

  useEffect(() => {
    if (guestId) {
      setSelectedGuestId(guestId);
    }
  }, [guestId]);

  const addItem = () => {
    setItems([...items, { item_type: 'other', description: '', quantity: 1, unit_price: 0, total_price: 0 }]);
  };

  const removeItem = (index: number) => {
    if (items.length > 1) {
      setItems(items.filter((_, i) => i !== index));
    }
  };

  const updateItem = (index: number, field: keyof Omit<InvoiceItem, 'id' | 'invoice_id'>, value: any) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], [field]: value };
    
    // Recalculate total_price when quantity or unit_price changes
    if (field === 'quantity' || field === 'unit_price') {
      newItems[index].total_price = newItems[index].quantity * newItems[index].unit_price;
    }
    
    setItems(newItems);
  };

  const subtotal = items.reduce((sum, item) => sum + item.total_price, 0);
  const taxAmount = subtotal * (taxRate / 100);
  const total = subtotal + taxAmount;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedGuestId) {
      return;
    }

    createInvoice.mutate({
      booking_id: bookingId || null,
      guest_id: selectedGuestId,
      issue_date: issueDate,
      due_date: dueDate || null,
      tax_rate: taxRate,
      notes: notes || null,
      items: items.filter(item => item.description && item.total_price > 0),
    }, {
      onSuccess: () => {
        onOpenChange(false);
        // Reset form
        setItems([{ item_type: 'accommodation', description: '', quantity: 1, unit_price: 0, total_price: 0 }]);
        setNotes('');
        setTaxRate(0);
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create Invoice</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Guest & Dates */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Guest *</Label>
              <Select value={selectedGuestId} onValueChange={setSelectedGuestId} required>
                <SelectTrigger>
                  <SelectValue placeholder="Select guest" />
                </SelectTrigger>
                <SelectContent>
                  {guests?.map((guest) => (
                    <SelectItem key={guest.id} value={guest.id}>
                      {guest.full_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Issue Date *</Label>
              <Input 
                type="date" 
                value={issueDate} 
                onChange={(e) => setIssueDate(e.target.value)}
                required 
              />
            </div>
            <div className="space-y-2">
              <Label>Due Date</Label>
              <Input 
                type="date" 
                value={dueDate} 
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>
          </div>

          {/* Line Items */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label className="text-base font-semibold">Line Items</Label>
              <Button type="button" variant="outline" size="sm" onClick={addItem}>
                <Plus className="h-4 w-4 mr-1" /> Add Item
              </Button>
            </div>

            <div className="space-y-3">
              {items.map((item, index) => (
                <div key={index} className="grid grid-cols-12 gap-2 items-end p-3 bg-muted/50 rounded-lg">
                  <div className="col-span-12 md:col-span-2">
                    <Label className="text-xs">Type</Label>
                    <Select 
                      value={item.item_type} 
                      onValueChange={(value) => updateItem(index, 'item_type', value as InvoiceItemType)}
                    >
                      <SelectTrigger className="h-9">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {itemTypes.map((type) => (
                          <SelectItem key={type.value} value={type.value}>
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="col-span-12 md:col-span-4">
                    <Label className="text-xs">Description</Label>
                    <Input 
                      className="h-9"
                      value={item.description}
                      onChange={(e) => updateItem(index, 'description', e.target.value)}
                      placeholder="e.g., Breakfast - 3 days"
                    />
                  </div>
                  <div className="col-span-4 md:col-span-2">
                    <Label className="text-xs">Qty</Label>
                    <Input 
                      className="h-9"
                      type="number"
                      min={1}
                      value={item.quantity}
                      onChange={(e) => updateItem(index, 'quantity', parseInt(e.target.value) || 1)}
                    />
                  </div>
                  <div className="col-span-4 md:col-span-2">
                    <Label className="text-xs">Unit Price (€)</Label>
                    <Input 
                      className="h-9"
                      type="number"
                      min={0}
                      step={0.01}
                      value={item.unit_price}
                      onChange={(e) => updateItem(index, 'unit_price', parseFloat(e.target.value) || 0)}
                    />
                  </div>
                  <div className="col-span-3 md:col-span-1">
                    <Label className="text-xs">Total</Label>
                    <div className="h-9 flex items-center font-medium">
                      €{item.total_price.toFixed(2)}
                    </div>
                  </div>
                  <div className="col-span-1">
                    <Button 
                      type="button" 
                      variant="ghost" 
                      size="icon"
                      className="h-9 w-9"
                      onClick={() => removeItem(index)}
                      disabled={items.length === 1}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Totals */}
          <div className="flex justify-end">
            <div className="w-64 space-y-2">
              <div className="flex justify-between text-sm">
                <span>Subtotal:</span>
                <span>€{subtotal.toFixed(2)}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm">Tax (%):</span>
                <Input 
                  className="h-8 w-20 text-right"
                  type="number"
                  min={0}
                  max={100}
                  value={taxRate}
                  onChange={(e) => setTaxRate(parseFloat(e.target.value) || 0)}
                />
              </div>
              {taxRate > 0 && (
                <div className="flex justify-between text-sm">
                  <span>Tax Amount:</span>
                  <span>€{taxAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-lg border-t pt-2">
                <span>Total:</span>
                <span>€{total.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label>Notes</Label>
            <Textarea 
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any additional notes for the invoice..."
              rows={3}
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={createInvoice.isPending || !selectedGuestId}>
              {createInvoice.isPending ? 'Creating...' : 'Create Invoice'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
