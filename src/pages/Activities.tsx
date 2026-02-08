import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Plus, Search, Mountain } from "lucide-react";
import { format } from "date-fns";

const activityTypes = [
  { value: "day_hike", label: "Day Hike" },
  { value: "multi_day_trek", label: "Multi-Day Trek" },
  { value: "private_trek", label: "Private Trek" },
  { value: "shuttle", label: "Shuttle Service" },
];

const trekLevels = [
  { value: "beginner", label: "Beginner", color: "bg-green-100 text-green-800" },
  { value: "intermediate", label: "Intermediate", color: "bg-yellow-100 text-yellow-800" },
  { value: "advanced", label: "Advanced", color: "bg-red-100 text-red-800" },
];

const Activities = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: activities, isLoading } = useQuery({
    queryKey: ["activities"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("activities")
        .select("*")
        .order("start_date", { ascending: true });
      if (error) throw error;
      return data;
    },
  });

  const createActivity = useMutation({
    mutationFn: async (formData: FormData) => {
      const { error } = await supabase.from("activities").insert({
        name: formData.get("name") as string,
        activity_type: formData.get("activity_type") as string,
        description: formData.get("description") as string || null,
        start_date: formData.get("start_date") as string,
        end_date: formData.get("end_date") as string,
        trek_level: formData.get("trek_level") as "beginner" | "intermediate" | "advanced" | null,
        max_participants: parseInt(formData.get("max_participants") as string) || 8,
        base_price: parseFloat(formData.get("base_price") as string) || 0,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["activities"] });
      setIsDialogOpen(false);
      toast({ title: "Activity created successfully" });
    },
    onError: (error) => {
      toast({ title: "Failed to create activity", description: error.message, variant: "destructive" });
    },
  });

  const filteredActivities = activities?.filter((activity) =>
    activity.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    activity.activity_type.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getLevelBadge = (level: string | null) => {
    const levelConfig = trekLevels.find((l) => l.value === level);
    if (!levelConfig) return null;
    return <Badge className={levelConfig.color}>{levelConfig.label}</Badge>;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Activities</h2>
          <p className="text-muted-foreground">Manage treks and activities</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              New Activity
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Create New Activity</DialogTitle>
            </DialogHeader>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                createActivity.mutate(new FormData(e.currentTarget));
              }}
              className="space-y-4"
            >
              <div className="space-y-2">
                <Label htmlFor="name">Activity Name *</Label>
                <Input name="name" required placeholder="Theth to Valbona Trek" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="activity_type">Type *</Label>
                <Select name="activity_type" required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {activityTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="trek_level">Difficulty Level</Label>
                <Select name="trek_level">
                  <SelectTrigger>
                    <SelectValue placeholder="Select level" />
                  </SelectTrigger>
                  <SelectContent>
                    {trekLevels.map((level) => (
                      <SelectItem key={level.value} value={level.value}>
                        {level.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="start_date">Start Date *</Label>
                  <Input type="date" name="start_date" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="end_date">End Date *</Label>
                  <Input type="date" name="end_date" required />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="max_participants">Max Participants</Label>
                  <Input type="number" name="max_participants" defaultValue={8} min={1} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="base_price">Base Price (€)</Label>
                  <Input type="number" name="base_price" step="0.01" min={0} />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Input name="description" placeholder="Trek description..." />
              </div>
              <Button type="submit" className="w-full" disabled={createActivity.isPending}>
                {createActivity.isPending ? "Creating..." : "Create Activity"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <Search className="h-5 w-5 text-muted-foreground" />
            <Input
              placeholder="Search activities..."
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
          ) : filteredActivities && filteredActivities.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Dates</TableHead>
                  <TableHead>Level</TableHead>
                  <TableHead>Participants</TableHead>
                  <TableHead>Price</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredActivities.map((activity) => (
                  <TableRow key={activity.id}>
                    <TableCell className="font-medium">{activity.name}</TableCell>
                    <TableCell className="capitalize">
                      {activity.activity_type.replace("_", " ")}
                    </TableCell>
                    <TableCell>
                      {format(new Date(activity.start_date), "MMM d")} - {format(new Date(activity.end_date), "MMM d")}
                    </TableCell>
                    <TableCell>{getLevelBadge(activity.trek_level)}</TableCell>
                    <TableCell>
                      {activity.current_participants || 0}/{activity.max_participants}
                    </TableCell>
                    <TableCell>€{activity.base_price}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-12">
              <Mountain className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
              <p className="text-muted-foreground">No activities found</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Activities;
