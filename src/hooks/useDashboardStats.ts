import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { startOfMonth, endOfMonth, addDays, format } from "date-fns";

interface DashboardStats {
  todayArrivals: number;
  activeGuests: number;
  upcomingTreks: number;
  monthlyRevenue: number;
  recentBookings: Array<{
    id: string;
    booking_type: string;
    check_in: string;
    total_price: number;
    guests: { full_name: string } | null;
  }>;
  upcomingActivities: Array<{
    id: string;
    name: string;
    activity_type: string;
    start_date: string;
    trek_level: string | null;
    current_participants: number | null;
    max_participants: number | null;
  }>;
}

export const useDashboardStats = () => {
  return useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: async (): Promise<DashboardStats> => {
      const today = new Date();
      const todayStr = format(today, "yyyy-MM-dd");
      const weekFromNow = format(addDays(today, 7), "yyyy-MM-dd");
      const monthStart = format(startOfMonth(today), "yyyy-MM-dd");
      const monthEnd = format(endOfMonth(today), "yyyy-MM-dd");

      const { count: todayArrivals } = await supabase
        .from("bookings")
        .select("*", { count: "exact", head: true })
        .eq("check_in", todayStr);

      const { data: activeBookings } = await supabase
        .from("bookings")
        .select("adults, children")
        .lte("check_in", todayStr)
        .gte("check_out", todayStr);

      const activeGuests = activeBookings?.reduce(
        (sum, b) => sum + (b.adults || 0) + (b.children || 0),
        0
      ) || 0;

      const { count: upcomingTreks } = await supabase
        .from("activities")
        .select("*", { count: "exact", head: true })
        .gte("start_date", todayStr)
        .lte("start_date", weekFromNow)
        .eq("is_active", true);

      const { data: monthlyPayments } = await supabase
        .from("payments")
        .select("amount")
        .gte("paid_at", monthStart)
        .lte("paid_at", monthEnd);

      const monthlyRevenue = monthlyPayments?.reduce(
        (sum, p) => sum + Number(p.amount),
        0
      ) || 0;

      const { data: recentBookings } = await supabase
        .from("bookings")
        .select("id, booking_type, check_in, total_price, guests(full_name)")
        .order("created_at", { ascending: false })
        .limit(5);

      const { data: upcomingActivities } = await supabase
        .from("activities")
        .select("id, name, activity_type, start_date, trek_level, current_participants, max_participants")
        .gte("start_date", todayStr)
        .eq("is_active", true)
        .order("start_date", { ascending: true })
        .limit(5);

      return {
        todayArrivals: todayArrivals || 0,
        activeGuests,
        upcomingTreks: upcomingTreks || 0,
        monthlyRevenue,
        recentBookings: recentBookings || [],
        upcomingActivities: upcomingActivities || [],
      };
    },
  });
};
