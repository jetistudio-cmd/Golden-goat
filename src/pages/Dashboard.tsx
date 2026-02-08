import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CalendarDays, Users, Mountain, DollarSign, TrendingUp, Clock } from "lucide-react";
import { useDashboardStats } from "@/hooks/useDashboardStats";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";

const Dashboard = () => {
  const { data: stats, isLoading } = useDashboardStats();

  const statCards = [
    {
      title: "Today's Arrivals",
      value: stats?.todayArrivals ?? 0,
      icon: CalendarDays,
      description: "Guests checking in today",
      color: "text-blue-500",
    },
    {
      title: "Active Guests",
      value: stats?.activeGuests ?? 0,
      icon: Users,
      description: "Currently staying",
      color: "text-green-500",
    },
    {
      title: "Upcoming Treks",
      value: stats?.upcomingTreks ?? 0,
      icon: Mountain,
      description: "In the next 7 days",
      color: "text-orange-500",
    },
    {
      title: "Monthly Revenue",
      value: `€${stats?.monthlyRevenue?.toLocaleString() ?? 0}`,
      icon: DollarSign,
      description: format(new Date(), "MMMM yyyy"),
      color: "text-primary",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Welcome back!</h2>
        <p className="text-muted-foreground">
          Here's what's happening at Golden Goat today.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <stat.icon className={`h-5 w-5 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-8 w-20" />
              ) : (
                <div className="text-2xl font-bold">{stat.value}</div>
              )}
              <p className="text-xs text-muted-foreground mt-1">
                {stat.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-muted-foreground" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : stats?.recentBookings && stats.recentBookings.length > 0 ? (
              <div className="space-y-3">
                {stats.recentBookings.map((booking) => (
                  <div
                    key={booking.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                  >
                    <div>
                      <p className="font-medium">{booking.guests?.full_name || "Guest"}</p>
                      <p className="text-sm text-muted-foreground capitalize">
                        {booking.booking_type.replace("_", " ")}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">€{booking.total_price}</p>
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(booking.check_in), "MMM d")}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-center py-8">
                No recent bookings
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-muted-foreground" />
              Upcoming Activities
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : stats?.upcomingActivities && stats.upcomingActivities.length > 0 ? (
              <div className="space-y-3">
                {stats.upcomingActivities.map((activity) => (
                  <div
                    key={activity.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                  >
                    <div>
                      <p className="font-medium">{activity.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {activity.current_participants}/{activity.max_participants} participants
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">
                        {format(new Date(activity.start_date), "MMM d")}
                      </p>
                      <p className="text-xs text-muted-foreground capitalize">
                        {activity.trek_level || activity.activity_type}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-center py-8">
                No upcoming activities
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
