import * as React from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { User, Shield, Mail, Info } from "lucide-react";

const Settings = () => {
  const { user, isAdmin, isStaff } = useAuth();
  const [appVersion, setAppVersion] = React.useState<string>("1.0.0");
  const [platform, setPlatform] = React.useState<string>("web");

  React.useEffect(() => {
    const electronAPI = (window as any).electronAPI;
    if (electronAPI) {
      setPlatform(electronAPI.platform ?? "desktop");
      electronAPI.getVersion?.().then((v: string) => setAppVersion(v));
    }
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Settings</h2>
        <p className="text-muted-foreground">Manage your account and preferences</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Profile Information
            </CardTitle>
            <CardDescription>Your account details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Email</Label>
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">{user?.email}</span>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Full Name</Label>
              <Input
                value={user?.user_metadata?.full_name || ""}
                readOnly
                className="bg-muted"
              />
            </div>
            <div className="space-y-2">
              <Label>Account Created</Label>
              <Input
                value={user?.created_at ? new Date(user.created_at).toLocaleDateString() : ""}
                readOnly
                className="bg-muted"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Access & Permissions
            </CardTitle>
            <CardDescription>Your role and access level</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Your Roles</Label>
              <div className="flex gap-2">
                {isAdmin && (
                  <Badge className="bg-purple-100 text-purple-800">Admin</Badge>
                )}
                {isStaff && !isAdmin && (
                  <Badge className="bg-blue-100 text-blue-800">Staff</Badge>
                )}
                {!isStaff && !isAdmin && (
                  <Badge className="bg-gray-100 text-gray-800">No Role Assigned</Badge>
                )}
              </div>
            </div>
            <div className="space-y-2">
              <Label>Permissions</Label>
              <ul className="text-sm text-muted-foreground space-y-1">
                {isStaff && (
                  <>
                    <li>✓ View and manage bookings</li>
                    <li>✓ View and manage guests</li>
                    <li>✓ View and manage activities</li>
                    <li>✓ View and manage finances</li>
                  </>
                )}
                {isAdmin && (
                  <>
                    <li>✓ Manage user roles</li>
                    <li>✓ Manage pricing configuration</li>
                  </>
                )}
                {!isStaff && !isAdmin && (
                  <li className="text-destructive">Contact an admin to get access</li>
                )}
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Info className="h-5 w-5" />
            App Information
          </CardTitle>
          <CardDescription>Version and platform details</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label>Version</Label>
            <Badge variant="outline">{appVersion}</Badge>
          </div>
          <div className="flex items-center justify-between">
            <Label>Platform</Label>
            <Badge variant="secondary">{platform}</Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Settings;
