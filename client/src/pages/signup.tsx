import { useState, useEffect } from "react";
import { useLocation, useSearch } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Loader2, UserPlus } from "lucide-react";
import type { AuthTerritory, AuthChapter } from "@shared/schema";

export default function SignupPage() {
  const [, navigate] = useLocation();
  const searchString = useSearch();
  const { signup, isSigningUp, user } = useAuth();
  const { toast } = useToast();
  
  const params = new URLSearchParams(searchString);
  const returnTo = params.get("returnTo") || "/dashboard";
  
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [selectedTerritoryId, setSelectedTerritoryId] = useState<string>("");
  const [selectedDistrictId, setSelectedDistrictId] = useState<string>("");
  const [outpostNumber, setOutpostNumber] = useState("");
  const [fcfRank, setFcfRank] = useState<string>("");

  const { data: territories = [] } = useQuery<AuthTerritory[]>({
    queryKey: ["auth", "territories"],
    queryFn: async () => {
      const res = await fetch("/api/auth/territories");
      if (!res.ok) throw new Error("Failed to fetch territories");
      return res.json();
    },
  });

  const { data: chapters = [] } = useQuery<AuthChapter[]>({
    queryKey: ["auth", "chapters", selectedTerritoryId],
    queryFn: async () => {
      const url = selectedTerritoryId 
        ? `/api/auth/chapters?territoryId=${selectedTerritoryId}`
        : "/api/auth/chapters";
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch chapters");
      return res.json();
    },
    enabled: !!selectedTerritoryId,
  });

  useEffect(() => {
    setSelectedDistrictId("");
  }, [selectedTerritoryId]);

  useEffect(() => {
    if (user) {
      navigate(returnTo);
    }
  }, [user, navigate, returnTo]);

  if (user) {
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (password !== confirmPassword) {
      toast({
        title: "Password Mismatch",
        description: "Passwords do not match. Please try again.",
        variant: "destructive",
      });
      return;
    }

    if (password.length < 6) {
      toast({
        title: "Weak Password",
        description: "Password must be at least 6 characters long.",
        variant: "destructive",
      });
      return;
    }

    if (!selectedTerritoryId) {
      toast({
        title: "Territory Required",
        description: "Please select your territory to create an account.",
        variant: "destructive",
      });
      return;
    }

    if (!selectedDistrictId) {
      toast({
        title: "Chapter Required",
        description: "Please select your chapter to create an account.",
        variant: "destructive",
      });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      toast({
        title: "Invalid Email",
        description: "Please enter a valid email address (e.g., name@example.com).",
        variant: "destructive",
      });
      return;
    }

    try {
      await signup({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        territoryId: selectedTerritoryId ? parseInt(selectedTerritoryId) : undefined,
        districtId: selectedDistrictId ? parseInt(selectedDistrictId) : undefined,
        outpostNumber: outpostNumber || undefined,
        fcfRank: fcfRank || undefined,
      });
      toast({
        title: "Account Created!",
        description: "Welcome to FCF! Your account has been created successfully.",
      });
      navigate(returnTo);
    } catch (error: any) {
      let errorMessage = "Could not create account. Please try again.";
      if (error?.message) {
        if (error.message.includes("Invalid email")) {
          errorMessage = "Please enter a valid email address.";
        } else if (error.message.includes("already registered")) {
          errorMessage = "This email is already registered. Try logging in instead.";
        } else {
          errorMessage = error.message;
        }
      }
      toast({
        title: "Signup Failed",
        description: errorMessage,
        variant: "destructive",
      });
    }
  };

  return (
    <AppLayout>
      <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
        <Card className="w-full max-w-lg border-amber-900/30 bg-gradient-to-b from-stone-900/90 to-stone-950/90">
          <CardHeader className="text-center">
            <div className="mx-auto w-16 h-16 bg-amber-900/30 rounded-full flex items-center justify-center mb-4">
              <UserPlus className="w-8 h-8 text-amber-500" />
            </div>
            <CardTitle className="font-cinzel text-2xl text-amber-100">Join the Fellowship</CardTitle>
            <CardDescription className="text-stone-400">
              Create your FCF account to track your trail progress
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-stone-300">Full Name</Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="bg-stone-800/50 border-stone-700 text-stone-100"
                  data-testid="input-name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email" className="text-stone-300">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="your.email@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="bg-stone-800/50 border-stone-700 text-stone-100"
                  data-testid="input-email"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="password" className="text-stone-300">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="Min 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="bg-stone-800/50 border-stone-700 text-stone-100"
                    data-testid="input-password"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword" className="text-stone-300">Confirm</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    placeholder="Confirm password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    className="bg-stone-800/50 border-stone-700 text-stone-100"
                    data-testid="input-confirm-password"
                  />
                </div>
              </div>

              <div className="border-t border-stone-700 pt-4 mt-4">
                <p className="text-sm text-stone-400 mb-4">
                  Select your territory and chapter to create an account
                </p>

                <div className="space-y-2">
                  <Label htmlFor="territory" className="text-stone-300">Territory <span className="text-red-400">*</span></Label>
                  <Select value={selectedTerritoryId} onValueChange={setSelectedTerritoryId}>
                    <SelectTrigger className="bg-stone-800/50 border-stone-700 text-stone-100 h-11" data-testid="select-territory">
                      <SelectValue placeholder="-- Choose your territory --" />
                    </SelectTrigger>
                    <SelectContent className="bg-stone-800 border-stone-700">
                      {territories.map((territory) => (
                        <SelectItem 
                          key={territory.id} 
                          value={territory.id.toString()}
                          className="text-stone-100 hover:bg-stone-700 cursor-pointer py-2"
                        >
                          {territory.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-[10px] text-stone-500 mt-1">Your regional FCF area (you can change this later)</p>
                </div>

                <div className="space-y-2 mt-4">
                  <Label htmlFor="chapter" className="text-stone-300">Chapter <span className="text-red-400">*</span></Label>
                  <Select 
                    value={selectedDistrictId} 
                    onValueChange={setSelectedDistrictId}
                    disabled={!selectedTerritoryId}
                  >
                    <SelectTrigger className="bg-stone-800/50 border-stone-700 text-stone-100 h-11" data-testid="select-chapter">
                      <SelectValue placeholder={selectedTerritoryId ? "-- Choose your chapter --" : "Select a territory first"} />
                    </SelectTrigger>
                    <SelectContent className="bg-stone-800 border-stone-700">
                      {chapters.length === 0 ? (
                        <div className="text-stone-400 text-sm px-3 py-2" data-testid="text-no-chapters">No chapters found</div>
                      ) : (
                        chapters.map((chapter) => (
                          <SelectItem 
                            key={chapter.id} 
                            value={chapter.id.toString()}
                            className="text-stone-100 hover:bg-stone-700 cursor-pointer py-2"
                          >
                            {chapter.name}
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                  {selectedTerritoryId && (
                    <p className="text-[10px] text-stone-500 mt-1" data-testid="text-chapter-count">
                      {chapters.length} chapter{chapters.length !== 1 ? 's' : ''} available — scroll to see all
                    </p>
                  )}
                </div>

                <div className="space-y-2 mt-4">
                  <Label htmlFor="outpostNumber" className="text-stone-300">Outpost Number</Label>
                  <Input
                    id="outpostNumber"
                    type="text"
                    placeholder="e.g., 123"
                    value={outpostNumber}
                    onChange={(e) => setOutpostNumber(e.target.value)}
                    className="bg-stone-800/50 border-stone-700 text-stone-100"
                    data-testid="input-outpost"
                  />
                  <p className="text-[10px] text-stone-500">Optional — leave blank if unknown</p>
                </div>

                <div className="space-y-2 mt-4">
                  <Label htmlFor="fcfRank" className="text-stone-300">FCF Rank (optional)</Label>
                  <Select value={fcfRank} onValueChange={setFcfRank}>
                    <SelectTrigger className="bg-stone-800/50 border-stone-700 text-stone-100 h-11" data-testid="select-fcf-rank">
                      <SelectValue placeholder="Select current rank" />
                    </SelectTrigger>
                    <SelectContent className="bg-stone-800 border-stone-700">
                      <SelectItem value="Frontiersman" className="text-stone-100">Frontiersman</SelectItem>
                      <SelectItem value="Buckskin" className="text-stone-100">Buckskin</SelectItem>
                      <SelectItem value="Wilderness" className="text-stone-100">Wilderness</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-[10px] text-stone-500 mt-1">If you're already an FCF member, select your current rank</p>
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-4">
              <Button
                type="submit"
                className="w-full bg-amber-700 hover:bg-amber-600 text-white"
                disabled={isSigningUp}
                data-testid="button-signup"
              >
                {isSigningUp ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating Account...
                  </>
                ) : (
                  "Create Account"
                )}
              </Button>
              <p className="text-sm text-stone-400 text-center">
                Already have an account?{" "}
                <a
                  href="/login"
                  className="text-amber-500 hover:text-amber-400 underline"
                  data-testid="link-login"
                >
                  Sign in here
                </a>
              </p>
            </CardFooter>
          </form>
        </Card>
      </div>
    </AppLayout>
  );
}
