import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Smartphone, Apple, Chrome, Share, PlusSquare, MoreVertical, Download, ArrowLeft, Check } from "lucide-react";
import { Link } from "react-router-dom";

type Platform = "ios" | "android" | null;

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export default function Install() {
  const [platform, setPlatform] = useState<Platform>(null);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    // Detect platform
    const userAgent = navigator.userAgent.toLowerCase();
    if (/iphone|ipad|ipod/.test(userAgent)) {
      setPlatform("ios");
    } else if (/android/.test(userAgent)) {
      setPlatform("android");
    }

    // Check if already installed
    if (window.matchMedia("(display-mode: standalone)").matches) {
      setIsInstalled(true);
    }

    // Listen for install prompt
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    return () => window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    
    if (outcome === "accepted") {
      setIsInstalled(true);
    }
    setDeferredPrompt(null);
  };

  if (isInstalled) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-md w-full text-center">
          <CardHeader>
            <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
              <Check className="w-8 h-8 text-primary" />
            </div>
            <CardTitle className="text-2xl">Already Installed!</CardTitle>
            <CardDescription>
              Golden Goat is installed on your device. Open it from your home screen.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link to="/">
              <Button variant="outline" className="gap-2">
                <ArrowLeft className="w-4 h-4" />
                Back to Home
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center gap-4">
          <Link to="/">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-xl font-bold">Install Golden Goat</h1>
            <p className="text-sm text-muted-foreground">Add to your home screen</p>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-2xl">
        {/* Native Install Button (Android Chrome) */}
        {deferredPrompt && (
          <Card className="mb-8 border-primary bg-primary/5">
            <CardContent className="pt-6">
              <div className="flex flex-col sm:flex-row items-center gap-4">
                <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center flex-shrink-0">
                  <Download className="w-7 h-7 text-primary" />
                </div>
                <div className="flex-1 text-center sm:text-left">
                  <h3 className="font-semibold text-lg">Quick Install Available</h3>
                  <p className="text-sm text-muted-foreground">
                    Tap the button below to install instantly
                  </p>
                </div>
                <Button onClick={handleInstallClick} size="lg" className="w-full sm:w-auto">
                  Install Now
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Platform Tabs */}
        <div className="flex gap-2 mb-6">
          <Button
            variant={platform === "ios" ? "default" : "outline"}
            onClick={() => setPlatform("ios")}
            className="flex-1 gap-2"
          >
            <Apple className="w-4 h-4" />
            iOS / Safari
          </Button>
          <Button
            variant={platform === "android" ? "default" : "outline"}
            onClick={() => setPlatform("android")}
            className="flex-1 gap-2"
          >
            <Chrome className="w-4 h-4" />
            Android / Chrome
          </Button>
        </div>

        {/* iOS Instructions */}
        {platform === "ios" && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Apple className="w-5 h-5" />
                Install on iPhone / iPad
              </CardTitle>
              <CardDescription>
                Follow these steps using Safari browser
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <InstallStep
                number={1}
                icon={<Smartphone className="w-5 h-5" />}
                title="Open in Safari"
                description="Make sure you're viewing this page in Safari. Other browsers like Chrome don't support Add to Home Screen on iOS."
              />
              <InstallStep
                number={2}
                icon={<Share className="w-5 h-5" />}
                title="Tap the Share button"
                description="Look for the Share icon at the bottom of your screen (square with an arrow pointing up). Tap it to open the share menu."
              />
              <InstallStep
                number={3}
                icon={<PlusSquare className="w-5 h-5" />}
                title='Select "Add to Home Screen"'
                description="Scroll down in the share menu and tap 'Add to Home Screen'. You may need to scroll right on the action row."
              />
              <InstallStep
                number={4}
                icon={<Check className="w-5 h-5" />}
                title='Tap "Add"'
                description="Confirm by tapping 'Add' in the top right corner. The app icon will appear on your home screen."
              />
            </CardContent>
          </Card>
        )}

        {/* Android Instructions */}
        {platform === "android" && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Chrome className="w-5 h-5" />
                Install on Android
              </CardTitle>
              <CardDescription>
                Follow these steps using Chrome browser
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <InstallStep
                number={1}
                icon={<Smartphone className="w-5 h-5" />}
                title="Open in Chrome"
                description="Make sure you're viewing this page in Google Chrome for the best experience."
              />
              <InstallStep
                number={2}
                icon={<MoreVertical className="w-5 h-5" />}
                title="Tap the menu button"
                description="Look for the three dots (⋮) in the top right corner of Chrome and tap it."
              />
              <InstallStep
                number={3}
                icon={<PlusSquare className="w-5 h-5" />}
                title='Select "Install app" or "Add to Home screen"'
                description="In the menu, look for 'Install app' or 'Add to Home screen' and tap it."
              />
              <InstallStep
                number={4}
                icon={<Check className="w-5 h-5" />}
                title='Confirm "Install"'
                description="A popup will appear. Tap 'Install' to add the app to your home screen and app drawer."
              />
            </CardContent>
          </Card>
        )}

        {/* No platform selected */}
        {!platform && (
          <Card>
            <CardContent className="pt-6 text-center">
              <Smartphone className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">
                Select your device type above to see installation instructions
              </p>
            </CardContent>
          </Card>
        )}

        {/* Benefits */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="text-lg">Why install the app?</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              <BenefitItem text="Quick access from your home screen" />
              <BenefitItem text="Works offline with cached data" />
              <BenefitItem text="Full-screen experience without browser UI" />
              <BenefitItem text="Faster loading times" />
              <BenefitItem text="No app store required" />
            </ul>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

function InstallStep({
  number,
  icon,
  title,
  description,
}: {
  number: number;
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="flex gap-4">
      <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
        {number}
      </div>
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-muted-foreground">{icon}</span>
          <h4 className="font-semibold">{title}</h4>
        </div>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}

function BenefitItem({ text }: { text: string }) {
  return (
    <li className="flex items-center gap-3">
      <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
        <Check className="w-3 h-3 text-primary" />
      </div>
      <span className="text-sm">{text}</span>
    </li>
  );
}
