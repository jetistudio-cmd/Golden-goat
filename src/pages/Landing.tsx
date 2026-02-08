import * as React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "react-router-dom";
import { 
  Mountain, 
  Users, 
  Calendar, 
  CreditCard, 
  Shield, 
  Smartphone,
  ArrowRight
} from "lucide-react";

const features = [
  {
    icon: Calendar,
    title: "Booking Management",
    description: "Easily manage guesthouse, campervan, and trek bookings in one place.",
  },
  {
    icon: Users,
    title: "Guest Tracking",
    description: "Keep track of all your guests, their preferences, and history.",
  },
  {
    icon: CreditCard,
    title: "Financial Overview",
    description: "Monitor payments, expenses, and generate professional invoices.",
  },
  {
    icon: Mountain,
    title: "Activity Planning",
    description: "Organize day hikes, multi-day treks, and shuttle services.",
  },
  {
    icon: Shield,
    title: "Secure & Reliable",
    description: "Your data is protected with enterprise-grade security.",
  },
  {
    icon: Smartphone,
    title: "Mobile Ready",
    description: "Access your dashboard anywhere with our mobile-friendly design.",
  },
];

const Landing = React.forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<"div">>((_, ref) => {
  return (
    <div ref={ref} className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Mountain className="h-8 w-8 text-primary" />
            <span className="text-xl font-bold text-foreground">Golden Goat</span>
          </div>
          <Link to="/auth">
            <Button>Sign In</Button>
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16 md:py-24">
        <div className="max-w-3xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6">
            Manage Your Guesthouse & Adventures
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            The all-in-one platform for managing bookings, guests, activities, and finances 
            for your mountain hospitality business.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/auth">
              <Button size="lg" className="w-full sm:w-auto gap-2">
                Get Started <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to="/auth">
              <Button size="lg" variant="outline" className="w-full sm:w-auto">
                Sign In
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-16 md:py-24">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Everything You Need
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Powerful tools designed specifically for mountain guesthouses and adventure providers.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature) => (
            <Card key={feature.title} className="border-border/50 hover:border-primary/50 transition-colors">
              <CardContent className="p-6">
                <feature.icon className="h-10 w-10 text-primary mb-4" />
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  {feature.title}
                </h3>
                <p className="text-muted-foreground">
                  {feature.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-16 md:py-24">
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="p-8 md:p-12 text-center">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
              Ready to Streamline Your Operations?
            </h2>
            <p className="text-muted-foreground mb-6 max-w-xl mx-auto">
              Join Golden Goat today and take control of your bookings, guests, and finances.
            </p>
            <Link to="/auth">
              <Button size="lg" className="gap-2">
                Start Now <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </section>

      {/* Footer */}
      <footer className="border-t bg-card/50">
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Mountain className="h-6 w-6 text-primary" />
              <span className="font-semibold text-foreground">Golden Goat Albania</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} Golden Goat. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
});

Landing.displayName = "Landing";
export default Landing;
