import { useState } from "react";
import { Sparkles, Wand2 } from "lucide-react";
import { ImageUpload } from "@/components/ImageUpload";
import { PreferenceSelector } from "@/components/PreferenceSelector";
import { DesignResults } from "@/components/DesignResults";
import { LoadingState } from "@/components/LoadingState";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface DesignSuggestions {
  colorPalette: {
    primary: string;
    secondary: string;
    accent: string;
    neutral: string;
    description: string;
  };
  furnitureIdeas: string[];
  layoutTips: string[];
  lightingSuggestions: string[];
  furnitureRecommendations: {
    name: string;
    price: number;
    description: string;
    category: string;
  }[];
}

const Index = () => {
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [preferences, setPreferences] = useState({
    budget: "medium",
    budgetRange: { min: 2000, max: 5000 },
    roomType: "living-room",
    designStyle: "modern",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<DesignSuggestions | null>(null);

  const handleImageUpload = (_file: File, preview: string) => {
    setUploadedImage(preview);
    setResults(null);
  };

  const handleClearImage = () => {
    setUploadedImage(null);
    setResults(null);
  };

  const handleGenerateDesign = async () => {
    if (!uploadedImage) {
      toast.error("Please upload a room photo first");
      return;
    }

    setIsLoading(true);
    setResults(null);

    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-design`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          },
          body: JSON.stringify({
            roomType: preferences.roomType,
            designStyle: preferences.designStyle,
            budget: preferences.budget,
            budgetRange: preferences.budgetRange,
          }),
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to generate design");
      }

      const data = await response.json();
      setResults(data);
      toast.success("Design suggestions ready!");
    } catch (error) {
      console.error("Error generating design:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to generate design. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto flex items-center justify-between px-4 py-4">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Wand2 className="h-5 w-5" />
            </div>
            <h1 className="text-xl font-display font-semibold text-foreground">
              AI Interior Designer
            </h1>
          </div>
          <p className="hidden text-sm text-muted-foreground sm:block">
            Transform your space with AI
          </p>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-secondary/50 to-background py-12 md:py-16">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary mb-4">
              <Sparkles className="h-4 w-4" />
              Powered by AI
            </div>
            <h2 className="font-display text-3xl font-bold text-foreground md:text-5xl">
              Design Your Dream Room
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Upload a photo of your room, select your preferences, and get personalized
              design suggestions with furniture recommendations
            </p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-10">
        <div className="mx-auto max-w-5xl space-y-10">
          {/* Step 1: Upload */}
          <section className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                1
              </span>
              <h2 className="text-xl font-semibold text-foreground">Upload Your Room</h2>
            </div>
            <ImageUpload
              onImageUpload={handleImageUpload}
              preview={uploadedImage}
              onClear={handleClearImage}
            />
          </section>

          {/* Step 2: Preferences */}
          <section className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                2
              </span>
              <h2 className="text-xl font-semibold text-foreground">Select Your Preferences</h2>
            </div>
            <div className="rounded-2xl bg-card p-6 shadow-card">
              <PreferenceSelector onPreferencesChange={setPreferences} />
            </div>
          </section>

          {/* Generate Button */}
          <div className="flex justify-center">
            <Button
              size="lg"
              onClick={handleGenerateDesign}
              disabled={!uploadedImage || isLoading}
              className="h-14 px-8 text-lg font-semibold shadow-elevated transition-all hover:shadow-card disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <span className="mr-2 h-5 w-5 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-5 w-5" />
                  Generate Design
                </>
              )}
            </Button>
          </div>

          {/* Results */}
          {isLoading && <LoadingState />}
          
          {results && !isLoading && (
            <section className="space-y-4 pt-6">
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent text-sm font-bold text-accent-foreground">
                  ✓
                </span>
                <h2 className="text-xl font-semibold text-foreground">Your Design Suggestions</h2>
              </div>
              <DesignResults suggestions={results} budget={preferences.budgetRange} />
            </section>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card/50 py-6 mt-16">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>AI Interior Designer • Transform your space with personalized suggestions</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
