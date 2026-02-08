import { useState, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Plus, Search, Users, Star, UserPlus, ChevronDown, ChevronRight, Baby, Pencil, Trash2 } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useIsMobile } from "@/hooks/use-mobile";
import { GuestCard } from "@/components/guests/GuestCard";
import { PullToRefresh } from "@/components/PullToRefresh";
import type { Tables } from "@/integrations/supabase/types";

export type Guest = Tables<'guests'>;

const Guests = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isChildDialogOpen, setIsChildDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isEditChildDialogOpen, setIsEditChildDialogOpen] = useState(false);
  const [selectedParentId, setSelectedParentId] = useState<string | null>(null);
  const [selectedGuest, setSelectedGuest] = useState<Guest | null>(null);
  const [expandedGuests, setExpandedGuests] = useState<Set<string>>(new Set());
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const isMobile = useIsMobile();

  const { data: guests, isLoading, refetch } = useQuery({
    queryKey: ["guests"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("guests")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as Guest[];
    },
  });

  const handleRefresh = useCallback(async () => {
    await refetch();
    toast({ title: "Refreshed", description: "Guest list updated" });
  }, [refetch, toast]);

  const createGuest = useMutation({
    mutationFn: async (formData: FormData) => {
      const { error } = await supabase.from("guests").insert({
        full_name: formData.get("full_name") as string,
        email: formData.get("email") as string || null,
        phone: formData.get("phone") as string || null,
        address: formData.get("address") as string || null,
        country: formData.get("country") as string || null,
        dietary_requirements: formData.get("dietary_requirements") as string || null,
        notes: formData.get("notes") as string || null,
        is_vip: formData.get("is_vip") === "on",
        is_child: false,
        parent_id: null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["guests"] });
      setIsDialogOpen(false);
      toast({ title: "Guest created successfully" });
    },
    onError: (error) => {
      toast({ title: "Failed to create guest", description: error.message, variant: "destructive" });
    },
  });

  const createChild = useMutation({
    mutationFn: async (formData: FormData) => {
      const ageValue = formData.get("age") as string;
      const { error } = await supabase.from("guests").insert({
        full_name: formData.get("full_name") as string,
        dietary_requirements: formData.get("dietary_requirements") as string || null,
        notes: formData.get("notes") as string || null,
        is_child: true,
        age: ageValue ? parseInt(ageValue) : null,
        parent_id: selectedParentId,
        is_vip: false,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["guests"] });
      setIsChildDialogOpen(false);
      setSelectedParentId(null);
      toast({ title: "Child added successfully" });
    },
    onError: (error) => {
      toast({ title: "Failed to add child", description: error.message, variant: "destructive" });
    },
  });

  const updateGuest = useMutation({
    mutationFn: async (formData: FormData) => {
      if (!selectedGuest) throw new Error("No guest selected");
      const updates: Partial<Guest> = {
        full_name: formData.get("full_name") as string,
        email: formData.get("email") as string || null,
        phone: formData.get("phone") as string || null,
        address: formData.get("address") as string || null,
        country: formData.get("country") as string || null,
        dietary_requirements: formData.get("dietary_requirements") as string || null,
        notes: formData.get("notes") as string || null,
        is_vip: formData.get("is_vip") === "on",
      };
      const { error } = await supabase
        .from("guests")
        .update(updates)
        .eq("id", selectedGuest.id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["guests"] });
      setIsEditDialogOpen(false);
      setSelectedGuest(null);
      toast({ title: "Guest updated successfully" });
    },
    onError: (error) => {
      toast({ title: "Failed to update guest", description: error.message, variant: "destructive" });
    },
  });

  const updateChild = useMutation({
    mutationFn: async (formData: FormData) => {
      if (!selectedGuest) throw new Error("No child selected");
      const ageValue = formData.get("age") as string;
      const updates: Partial<Guest> = {
        full_name: formData.get("full_name") as string,
        dietary_requirements: formData.get("dietary_requirements") as string || null,
        notes: formData.get("notes") as string || null,
        age: ageValue ? parseInt(ageValue) : null,
      };
      const { error } = await supabase
        .from("guests")
        .update(updates)
        .eq("id", selectedGuest.id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["guests"] });
      setIsEditChildDialogOpen(false);
      setSelectedGuest(null);
      toast({ title: "Child updated successfully" });
    },
    onError: (error) => {
      toast({ title: "Failed to update child", description: error.message, variant: "destructive" });
    },
  });

  const deleteGuest = useMutation({
    mutationFn: async (guestId: string) => {
      const { error } = await supabase
        .from("guests")
        .delete()
        .eq("id", guestId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["guests"] });
      toast({ title: "Guest deleted successfully" });
    },
    onError: (error) => {
      toast({ title: "Failed to delete guest", description: error.message, variant: "destructive" });
    },
  });

  const toggleExpanded = (guestId: string) => {
    setExpandedGuests((prev) => {
      const next = new Set(prev);
      if (next.has(guestId)) {
        next.delete(guestId);
      } else {
        next.add(guestId);
      }
      return next;
    });
  };

  const openAddChildDialog = (parentId: string) => {
    setSelectedParentId(parentId);
    setIsChildDialogOpen(true);
  };

  const openEditDialog = (guest: Guest) => {
    setSelectedGuest(guest);
    setIsEditDialogOpen(true);
  };

  const openEditChildDialog = (child: Guest) => {
    setSelectedGuest(child);
    setIsEditChildDialogOpen(true);
  };

  // Separate primary guests (adults) from children
  const primaryGuests = guests?.filter((g) => !g.is_child && !g.parent_id) || [];
  const getChildren = (parentId: string) => guests?.filter((g) => g.parent_id === parentId) || [];

  const filteredGuests = primaryGuests.filter((guest) =>
    guest.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    guest.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    guest.country?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Guests</h2>
          <p className="text-muted-foreground">Manage guest information and family members</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              New Guest
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Add New Guest</DialogTitle>
            </DialogHeader>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                createGuest.mutate(new FormData(e.currentTarget));
              }}
              className="space-y-4"
            >
              <div className="space-y-2">
                <Label htmlFor="full_name">Full Name *</Label>
                <Input name="full_name" required placeholder="John Doe" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input name="email" type="email" placeholder="john@example.com" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input name="phone" placeholder="+1 234 567 890" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="address">Address</Label>
                <Input name="address" placeholder="123 Main Street, City" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="country">Country</Label>
                <Input name="country" placeholder="Germany" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dietary_requirements">Dietary Requirements</Label>
                <Input name="dietary_requirements" placeholder="Vegetarian, allergies..." />
              </div>
              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Input name="notes" placeholder="Any special notes..." />
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox id="is_vip" name="is_vip" />
                <Label htmlFor="is_vip">VIP Guest</Label>
              </div>
              <Button type="submit" className="w-full" disabled={createGuest.isPending}>
                {createGuest.isPending ? "Creating..." : "Add Guest"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Add Child Dialog */}
      <Dialog open={isChildDialogOpen} onOpenChange={setIsChildDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Baby className="h-5 w-5" />
              Add Family Member / Child
            </DialogTitle>
          </DialogHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              createChild.mutate(new FormData(e.currentTarget));
            }}
            className="space-y-4"
          >
            <div className="space-y-2">
              <Label htmlFor="full_name">Name *</Label>
              <Input name="full_name" required placeholder="Child's name" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="age">Age</Label>
              <Input name="age" type="number" min="0" max="17" placeholder="e.g. 8" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dietary_requirements">Dietary Requirements</Label>
              <Input name="dietary_requirements" placeholder="Allergies, preferences..." />
            </div>
            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Input name="notes" placeholder="Any special notes..." />
            </div>
            <Button type="submit" className="w-full" disabled={createChild.isPending}>
              {createChild.isPending ? "Adding..." : "Add Family Member"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Guest Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Pencil className="h-5 w-5" />
              Edit Guest
            </DialogTitle>
          </DialogHeader>
          {selectedGuest && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateGuest.mutate(new FormData(e.currentTarget));
              }}
              className="space-y-4"
            >
              <div className="space-y-2">
                <Label htmlFor="full_name">Full Name *</Label>
                <Input name="full_name" required defaultValue={selectedGuest.full_name} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input name="email" type="email" defaultValue={selectedGuest.email || ""} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input name="phone" defaultValue={selectedGuest.phone || ""} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="address">Address</Label>
                <Input name="address" defaultValue={(selectedGuest as any).address || ""} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="country">Country</Label>
                <Input name="country" defaultValue={selectedGuest.country || ""} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dietary_requirements">Dietary Requirements</Label>
                <Input name="dietary_requirements" defaultValue={selectedGuest.dietary_requirements || ""} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Input name="notes" defaultValue={selectedGuest.notes || ""} />
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox id="is_vip" name="is_vip" defaultChecked={selectedGuest.is_vip || false} />
                <Label htmlFor="is_vip">VIP Guest</Label>
              </div>
              <Button type="submit" className="w-full" disabled={updateGuest.isPending}>
                {updateGuest.isPending ? "Saving..." : "Save Changes"}
              </Button>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Child Dialog */}
      <Dialog open={isEditChildDialogOpen} onOpenChange={setIsEditChildDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Baby className="h-5 w-5" />
              Edit Child
            </DialogTitle>
          </DialogHeader>
          {selectedGuest && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateChild.mutate(new FormData(e.currentTarget));
              }}
              className="space-y-4"
            >
              <div className="space-y-2">
                <Label htmlFor="full_name">Name *</Label>
                <Input name="full_name" required defaultValue={selectedGuest.full_name} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="age">Age</Label>
                <Input name="age" type="number" min="0" max="17" defaultValue={selectedGuest.age || ""} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dietary_requirements">Dietary Requirements</Label>
                <Input name="dietary_requirements" defaultValue={selectedGuest.dietary_requirements || ""} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Input name="notes" defaultValue={selectedGuest.notes || ""} />
              </div>
              <Button type="submit" className="w-full" disabled={updateChild.isPending}>
                {updateChild.isPending ? "Saving..." : "Save Changes"}
              </Button>
            </form>
          )}
        </DialogContent>
      </Dialog>

      <Card className="md:block hidden">
        <CardHeader>
          <div className="flex items-center gap-4">
            <Search className="h-5 w-5 text-muted-foreground" />
            <Input
              placeholder="Search guests..."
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
          ) : filteredGuests && filteredGuests.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-8"></TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Country</TableHead>
                  <TableHead>Dietary</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredGuests.map((guest) => {
                  const children = getChildren(guest.id);
                  const hasChildren = children.length > 0;
                  const isExpanded = expandedGuests.has(guest.id);

                  return (
                    <Collapsible key={guest.id} open={isExpanded} onOpenChange={() => toggleExpanded(guest.id)} asChild>
                      <>
                        <TableRow className="group">
                          <TableCell>
                            {hasChildren ? (
                              <CollapsibleTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-6 w-6">
                                  {isExpanded ? (
                                    <ChevronDown className="h-4 w-4" />
                                  ) : (
                                    <ChevronRight className="h-4 w-4" />
                                  )}
                                </Button>
                              </CollapsibleTrigger>
                            ) : null}
                          </TableCell>
                          <TableCell className="font-medium">
                            <div className="flex items-center gap-2">
                              {guest.full_name}
                              {hasChildren && (
                                <Badge variant="secondary" className="text-xs">
                                  <Users className="h-3 w-3 mr-1" />
                                  {children.length}
                                </Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>{guest.email || "-"}</TableCell>
                          <TableCell>{guest.phone || "-"}</TableCell>
                          <TableCell>{guest.country || "-"}</TableCell>
                          <TableCell>{guest.dietary_requirements || "-"}</TableCell>
                          <TableCell>
                            {guest.is_vip && (
                              <Badge className="bg-yellow-100 text-yellow-800">
                                <Star className="h-3 w-3 mr-1" />
                                VIP
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => openEditDialog(guest)}
                                className="h-8 w-8"
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 text-destructive hover:text-destructive"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Delete Guest</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      Are you sure you want to delete {guest.full_name}?
                                      {hasChildren && " This will also remove all associated children."}
                                      This action cannot be undone.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction
                                      onClick={() => deleteGuest.mutate(guest.id)}
                                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                    >
                                      Delete
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => openAddChildDialog(guest.id)}
                                className="opacity-0 group-hover:opacity-100 transition-opacity"
                              >
                                <UserPlus className="h-4 w-4 mr-1" />
                                Add Child
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                        {hasChildren && (
                          <CollapsibleContent asChild>
                            <>
                              {children.map((child) => (
                                <TableRow key={child.id} className="bg-muted/50 group">
                                  <TableCell></TableCell>
                                  <TableCell className="pl-8">
                                    <div className="flex items-center gap-2">
                                      <Baby className="h-4 w-4 text-muted-foreground" />
                                      <span>{child.full_name}</span>
                                      {child.age && (
                                        <Badge variant="outline" className="text-xs">
                                          {child.age} yrs
                                        </Badge>
                                      )}
                                    </div>
                                  </TableCell>
                                  <TableCell className="text-muted-foreground">-</TableCell>
                                  <TableCell className="text-muted-foreground">-</TableCell>
                                  <TableCell className="text-muted-foreground">-</TableCell>
                                  <TableCell>{child.dietary_requirements || "-"}</TableCell>
                                  <TableCell>
                                    <Badge variant="secondary" className="text-xs">
                                      Child
                                    </Badge>
                                  </TableCell>
                                  <TableCell>
                                    <div className="flex items-center gap-1">
                                      <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => openEditChildDialog(child)}
                                        className="h-8 w-8"
                                      >
                                        <Pencil className="h-4 w-4" />
                                      </Button>
                                      <AlertDialog>
                                        <AlertDialogTrigger asChild>
                                          <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-8 w-8 text-destructive hover:text-destructive"
                                          >
                                            <Trash2 className="h-4 w-4" />
                                          </Button>
                                        </AlertDialogTrigger>
                                        <AlertDialogContent>
                                          <AlertDialogHeader>
                                            <AlertDialogTitle>Delete Child</AlertDialogTitle>
                                            <AlertDialogDescription>
                                              Are you sure you want to remove {child.full_name}? This action cannot be undone.
                                            </AlertDialogDescription>
                                          </AlertDialogHeader>
                                          <AlertDialogFooter>
                                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                                            <AlertDialogAction
                                              onClick={() => deleteGuest.mutate(child.id)}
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
                            </>
                          </CollapsibleContent>
                        )}
                      </>
                    </Collapsible>
                  );
                })}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-12">
              <Users className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
              <p className="text-muted-foreground">No guests found</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Mobile View */}
      <div className="md:hidden">
        <div className="flex items-center gap-3 px-1 mb-4">
          <Search className="h-5 w-5 text-muted-foreground shrink-0" />
          <Input
            placeholder="Search guests..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <PullToRefresh
          onRefresh={handleRefresh}
          isEnabled={isMobile}
          className="min-h-[200px]"
        >
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-32 w-full" />
              ))}
            </div>
          ) : filteredGuests && filteredGuests.length > 0 ? (
            <div className="space-y-3">
              {filteredGuests.map((guest) => (
                <GuestCard
                  key={guest.id}
                  guest={guest}
                  children={getChildren(guest.id)}
                  isExpanded={expandedGuests.has(guest.id)}
                  onToggleExpand={() => toggleExpanded(guest.id)}
                  onEdit={openEditDialog}
                  onEditChild={openEditChildDialog}
                  onDelete={(id) => deleteGuest.mutate(id)}
                  onAddChild={openAddChildDialog}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Users className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
              <p className="text-muted-foreground">No guests found</p>
            </div>
          )}
        </PullToRefresh>
      </div>
    </div>
  );
};

export default Guests;
