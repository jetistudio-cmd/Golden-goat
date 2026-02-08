import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Plus, Search, Calendar, Pencil, Trash2, FileText } from "lucide-react";
import { format } from "date-fns";
import type { Tables } from "@/integrations/supabase/types";
import { CreateInvoiceDialog } from "@/components/invoices/CreateInvoiceDialog";

type Booking = Tables<'bookings'> & {
  guests: { full_name: string; email: string | null } | null;
};

const bookingTypes = [
  { value: "guesthouse", label: "Guesthouse" },
  { value: "campervan", label: "Campervan" },
  { value: "day_hike", label: "Day Hike" },
  { value: "multi_day_trek", label: "Multi-Day Trek" },
  { value: "private_trek", label: "Private Trek" },
  { value: "shuttle", label: "Shuttle" },
];

const paymentStatuses = [
  { value: "pending", label: "Pending", color: "bg-yellow-100 text-yellow-800" },
  { value: "partial", label: "Partial", color: "bg-blue-100 text-blue-800" },
  { value: "paid", label: "Paid", color: "bg-green-100 text-green-800" },
  { value: "refunded", label: "Refunded", color: "bg-red-100 text-red-800" },
];

const Bookings = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isInvoiceDialogOpen, setIsInvoiceDialogOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [invoiceBookingId, setInvoiceBookingId] = useState<string | null>(null);
  const [invoiceGuestId, setInvoiceGuestId] = useState<string | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: bookings, isLoading } = useQuery({
    queryKey: ["bookings"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("bookings")
        .select("*, guests(full_name, email)")
        .order("check_in", { ascending: false });
      if (error) throw error;
      return data as Booking[];
    },
  });

  const { data: guests } = useQuery({
    queryKey: ["guests-list"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("guests")
        .select("id, full_name")
        .eq("is_child", false)
        .order("full_name");
      if (error) throw error;
      return data;
    },
  });

  const createBooking = useMutation({
    mutationFn: async (formData: FormData) => {
      const guestId = formData.get("guest_id") as string;
      const bookingType = formData.get("booking_type") as "guesthouse" | "campervan" | "day_hike" | "multi_day_trek" | "private_trek" | "shuttle";
      
      const { error } = await supabase.from("bookings").insert({
        guest_id: guestId || null,
        booking_type: bookingType,
        check_in: formData.get("check_in") as string,
        check_out: formData.get("check_out") as string,
        adults: parseInt(formData.get("adults") as string) || 1,
        children: parseInt(formData.get("children") as string) || 0,
        total_price: parseFloat(formData.get("total_price") as string) || 0,
        notes: formData.get("notes") as string || null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
      setIsDialogOpen(false);
      toast({ title: "Booking created successfully" });
    },
    onError: (error) => {
      toast({ title: "Failed to create booking", description: error.message, variant: "destructive" });
    },
  });

  const updateBooking = useMutation({
    mutationFn: async (formData: FormData) => {
      if (!selectedBooking) throw new Error("No booking selected");
      const guestId = formData.get("guest_id") as string;
      const bookingType = formData.get("booking_type") as "guesthouse" | "campervan" | "day_hike" | "multi_day_trek" | "private_trek" | "shuttle";
      const paymentStatus = formData.get("payment_status") as "pending" | "partial" | "paid" | "refunded";
      
      const { error } = await supabase
        .from("bookings")
        .update({
          guest_id: guestId || null,
          booking_type: bookingType,
          check_in: formData.get("check_in") as string,
          check_out: formData.get("check_out") as string,
          adults: parseInt(formData.get("adults") as string) || 1,
          children: parseInt(formData.get("children") as string) || 0,
          total_price: parseFloat(formData.get("total_price") as string) || 0,
          payment_status: paymentStatus,
          notes: formData.get("notes") as string || null,
        })
        .eq("id", selectedBooking.id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
      setIsEditDialogOpen(false);
      setSelectedBooking(null);
      toast({ title: "Booking updated successfully" });
    },
    onError: (error) => {
      toast({ title: "Failed to update booking", description: error.message, variant: "destructive" });
    },
  });

  const deleteBooking = useMutation({
    mutationFn: async (bookingId: string) => {
      const { error } = await supabase
        .from("bookings")
        .delete()
        .eq("id", bookingId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
      toast({ title: "Booking deleted successfully" });
    },
    onError: (error) => {
      toast({ title: "Failed to delete booking", description: error.message, variant: "destructive" });
    },
  });

  const openEditDialog = (booking: Booking) => {
    setSelectedBooking(booking);
    setIsEditDialogOpen(true);
  };

  const filteredBookings = bookings?.filter((booking) =>
    booking.guests?.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    booking.booking_type.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusBadge = (status: string | null) => {
    const statusConfig = paymentStatuses.find((s) => s.value === status) || paymentStatuses[0];
    return <Badge className={statusConfig.color}>{statusConfig.label}</Badge>;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Bookings</h2>
          <p className="text-muted-foreground">Manage all reservations</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              New Booking
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Create New Booking</DialogTitle>
            </DialogHeader>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                createBooking.mutate(new FormData(e.currentTarget));
              }}
              className="space-y-4"
            >
              <div className="space-y-2">
                <Label htmlFor="guest_id">Guest</Label>
                <Select name="guest_id">
                  <SelectTrigger>
                    <SelectValue placeholder="Select a guest" />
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
                <Label htmlFor="booking_type">Booking Type</Label>
                <Select name="booking_type" required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {bookingTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="check_in">Check In</Label>
                  <Input type="date" name="check_in" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="check_out">Check Out</Label>
                  <Input type="date" name="check_out" required />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="adults">Adults</Label>
                  <Input type="number" name="adults" defaultValue={1} min={1} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="children">Children</Label>
                  <Input type="number" name="children" defaultValue={0} min={0} />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="total_price">Total Price (€)</Label>
                <Input type="number" name="total_price" step="0.01" min={0} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Input name="notes" placeholder="Any special requirements..." />
              </div>
              <Button type="submit" className="w-full" disabled={createBooking.isPending}>
                {createBooking.isPending ? "Creating..." : "Create Booking"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Edit Booking Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Pencil className="h-5 w-5" />
              Edit Booking
            </DialogTitle>
          </DialogHeader>
          {selectedBooking && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateBooking.mutate(new FormData(e.currentTarget));
              }}
              className="space-y-4"
            >
              <div className="space-y-2">
                <Label htmlFor="guest_id">Guest</Label>
                <Select name="guest_id" defaultValue={selectedBooking.guest_id || undefined}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a guest" />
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
                <Label htmlFor="booking_type">Booking Type</Label>
                <Select name="booking_type" defaultValue={selectedBooking.booking_type}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {bookingTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="check_in">Check In</Label>
                  <Input type="date" name="check_in" defaultValue={selectedBooking.check_in} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="check_out">Check Out</Label>
                  <Input type="date" name="check_out" defaultValue={selectedBooking.check_out} required />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="adults">Adults</Label>
                  <Input type="number" name="adults" defaultValue={selectedBooking.adults} min={1} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="children">Children</Label>
                  <Input type="number" name="children" defaultValue={selectedBooking.children || 0} min={0} />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="total_price">Total Price (€)</Label>
                <Input type="number" name="total_price" step="0.01" min={0} defaultValue={selectedBooking.total_price} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="payment_status">Payment Status</Label>
                <Select name="payment_status" defaultValue={selectedBooking.payment_status || "pending"}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    {paymentStatuses.map((status) => (
                      <SelectItem key={status.value} value={status.value}>
                        {status.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Input name="notes" defaultValue={selectedBooking.notes || ""} placeholder="Any special requirements..." />
              </div>
              <Button type="submit" className="w-full" disabled={updateBooking.isPending}>
                {updateBooking.isPending ? "Saving..." : "Save Changes"}
              </Button>
            </form>
          )}
        </DialogContent>
      </Dialog>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <Search className="h-5 w-5 text-muted-foreground" />
            <Input
              placeholder="Search bookings..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="max-w-sm"
            />
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : filteredBookings && filteredBookings.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Guest</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Dates</TableHead>
                  <TableHead>Guests</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-24">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredBookings.map((booking) => (
                  <TableRow key={booking.id}>
                    <TableCell className="font-medium">
                      {booking.guests?.full_name || "No guest"}
                    </TableCell>
                    <TableCell className="capitalize">
                      {booking.booking_type.replace("_", " ")}
                    </TableCell>
                    <TableCell>
                      {format(new Date(booking.check_in), "MMM d")} - {format(new Date(booking.check_out), "MMM d")}
                    </TableCell>
                    <TableCell>
                      {booking.adults} adults{booking.children ? `, ${booking.children} children` : ""}
                    </TableCell>
                    <TableCell>€{booking.total_price}</TableCell>
                    <TableCell>{getStatusBadge(booking.payment_status)}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            setInvoiceBookingId(booking.id);
                            setInvoiceGuestId(booking.guest_id);
                            setIsInvoiceDialogOpen(true);
                          }}
                          title="Create Invoice"
                        >
                          <FileText className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openEditDialog(booking)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete Booking</AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to delete this booking? This action cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => deleteBooking.mutate(booking.id)}
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              >
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-12">
              <Calendar className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
              <p className="text-muted-foreground">No bookings found</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Invoice Dialog */}
      <CreateInvoiceDialog
        open={isInvoiceDialogOpen}
        onOpenChange={setIsInvoiceDialogOpen}
        bookingId={invoiceBookingId}
        guestId={invoiceGuestId}
      />
    </div>
  );
};

export default Bookings;
