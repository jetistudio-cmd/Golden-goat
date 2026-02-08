import type { Tables } from "@/integrations/supabase/types";

type Guest = Tables<'guests'>;
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Star, Pencil, Trash2, UserPlus, ChevronDown, ChevronRight, Baby, Users } from "lucide-react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

interface GuestCardProps {
  guest: Guest;
  children: Guest[];
  isExpanded: boolean;
  onToggleExpand: () => void;
  onEdit: (guest: Guest) => void;
  onEditChild: (child: Guest) => void;
  onDelete: (id: string) => void;
  onAddChild: (parentId: string) => void;
}

export const GuestCard = ({
  guest,
  children,
  isExpanded,
  onToggleExpand,
  onEdit,
  onEditChild,
  onDelete,
  onAddChild,
}: GuestCardProps) => {
  const hasChildren = children.length > 0;

  return (
    <Collapsible open={isExpanded} onOpenChange={onToggleExpand}>
      <Card className="overflow-hidden">
        <CardContent className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-semibold text-base truncate">{guest.full_name}</h3>
                {guest.is_vip && (
                  <Badge className="bg-yellow-100 text-yellow-800 shrink-0">
                    <Star className="h-3 w-3 mr-1" />
                    VIP
                  </Badge>
                )}
                {hasChildren && (
                  <Badge variant="secondary" className="text-xs shrink-0">
                    <Users className="h-3 w-3 mr-1" />
                    {children.length}
                  </Badge>
                )}
              </div>
              
              <div className="mt-2 space-y-1 text-sm text-muted-foreground">
                {guest.email && <p className="truncate">{guest.email}</p>}
                {guest.phone && <p>{guest.phone}</p>}
                {guest.country && <p>{guest.country}</p>}
                {guest.dietary_requirements && (
                  <p className="text-xs">Diet: {guest.dietary_requirements}</p>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-1 shrink-0">
              <Button variant="ghost" size="icon" onClick={() => onEdit(guest)} className="h-10 w-10">
                <Pencil className="h-4 w-4" />
              </Button>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-10 w-10 text-destructive hover:text-destructive">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete Guest</AlertDialogTitle>
                    <AlertDialogDescription>
                      Are you sure you want to delete {guest.full_name}?
                      {hasChildren && " This will also remove all associated children."}
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => onDelete(guest.id)}
                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    >
                      Delete
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>

          <div className="flex items-center gap-2 mt-3 pt-3 border-t">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onAddChild(guest.id)}
              className="flex-1 min-h-[44px]"
            >
              <UserPlus className="h-4 w-4 mr-2" />
              Add Child
            </Button>
            {hasChildren && (
              <CollapsibleTrigger asChild>
                <Button variant="ghost" size="sm" className="min-h-[44px]">
                  {isExpanded ? (
                    <ChevronDown className="h-4 w-4" />
                  ) : (
                    <ChevronRight className="h-4 w-4" />
                  )}
                  <span className="ml-1">Children</span>
                </Button>
              </CollapsibleTrigger>
            )}
          </div>

          {hasChildren && (
            <CollapsibleContent>
              <div className="mt-3 pt-3 border-t space-y-2">
                {children.map((child) => (
                  <div
                    key={child.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Baby className="h-4 w-4 text-muted-foreground shrink-0" />
                      <span className="font-medium truncate">{child.full_name}</span>
                      {child.age && (
                        <Badge variant="outline" className="text-xs shrink-0">
                          {child.age} yrs
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onEditChild(child)}
                        className="h-9 w-9"
                      >
                        <Pencil className="h-3 w-3" />
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-9 w-9 text-destructive hover:text-destructive"
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Child</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to remove {child.full_name}?
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => onDelete(child.id)}
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>
                ))}
              </div>
            </CollapsibleContent>
          )}
        </CardContent>
      </Card>
    </Collapsible>
  );
};