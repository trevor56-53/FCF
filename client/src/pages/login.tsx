import { useState, useEffect } from "react";
import { useLocation, useSearch } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Loader2, LogIn, KeyRound, ArrowLeft, CheckCircle } from "lucide-react";

export default function LoginPage() {
  const [, navigate] = useLocation();
  const searchString = useSearch();
  const { login, isLoggingIn, user } = useAuth();
  const { toast } = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [forgotMode, setForgotMode] = useState(false);
  const [forgotStep, setForgotStep] = useState<"lookup" | "reset" | "done">("lookup");
  const [forgotName, setForgotName] = useState("");
  const [foundUserId, setFoundUserId] = useState("");
  const [foundUserName, setFoundUserName] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [forgotLoading, setForgotLoading] = useState(false);

  const params = new URLSearchParams(searchString);
  const returnTo = params.get("returnTo") || "/dashboard";

  useEffect(() => {
    if (user) navigate(returnTo);
  }, [user, navigate, returnTo]);

  if (user) return null;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await login({ email, password });
      toast({ title: "Welcome back!", description: "You have been logged in successfully." });
      navigate(returnTo);
    } catch (error: any) {
      toast({
        title: "Login Failed",
        description: error?.message || "Invalid credentials. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: forgotName }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: "Not Found", description: data.error, variant: "destructive" });
      } else {
        setFoundUserId(data.userId);
        setFoundUserName(data.name);
        setForgotStep("reset");
      }
    } catch {
      toast({ title: "Error", description: "Something went wrong. Please try again.", variant: "destructive" });
    } finally {
      setForgotLoading(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast({ title: "Mismatch", description: "Passwords do not match.", variant: "destructive" });
      return;
    }
    setForgotLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: foundUserId, newPassword, confirmPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: "Error", description: data.error, variant: "destructive" });
      } else {
        setForgotStep("done");
      }
    } catch {
      toast({ title: "Error", description: "Something went wrong. Please try again.", variant: "destructive" });
    } finally {
      setForgotLoading(false);
    }
  };

  const resetForgotFlow = () => {
    setForgotMode(false);
    setForgotStep("lookup");
    setForgotName("");
    setFoundUserId("");
    setFoundUserName("");
    setNewPassword("");
    setConfirmPassword("");
  };

  return (
    <AppLayout>
      <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
        {!forgotMode ? (
          <Card className="w-full max-w-md border-amber-900/30 bg-gradient-to-b from-stone-900/90 to-stone-950/90">
            <CardHeader className="text-center">
              <div className="mx-auto w-16 h-16 bg-amber-900/30 rounded-full flex items-center justify-center mb-4">
                <LogIn className="w-8 h-8 text-amber-500" />
              </div>
              <CardTitle className="font-cinzel text-2xl text-amber-100">Welcome Back</CardTitle>
              <CardDescription className="text-stone-400">
                Sign in to access your FCF account
              </CardDescription>
            </CardHeader>
            <form onSubmit={handleLogin}>
              <CardContent className="space-y-4">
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
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password" className="text-stone-300">Password</Label>
                    <button
                      type="button"
                      onClick={() => setForgotMode(true)}
                      className="text-xs text-amber-500 hover:text-amber-400 underline"
                      data-testid="link-forgot-password"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <Input
                    id="password"
                    type="password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="bg-stone-800/50 border-stone-700 text-stone-100"
                    data-testid="input-password"
                  />
                </div>
              </CardContent>
              <CardFooter className="flex flex-col gap-4">
                <Button
                  type="submit"
                  className="w-full bg-amber-700 hover:bg-amber-600 text-white"
                  disabled={isLoggingIn}
                  data-testid="button-login"
                >
                  {isLoggingIn ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Signing in...
                    </>
                  ) : (
                    "Sign In"
                  )}
                </Button>
                <p className="text-sm text-stone-400 text-center">
                  Don't have an account?{" "}
                  <a
                    href="/signup"
                    className="text-amber-500 hover:text-amber-400 underline"
                    data-testid="link-signup"
                  >
                    Create one here
                  </a>
                </p>
              </CardFooter>
            </form>
          </Card>
        ) : (
          <Card className="w-full max-w-md border-amber-900/30 bg-gradient-to-b from-stone-900/90 to-stone-950/90">
            <CardHeader className="text-center">
              <div className="mx-auto w-16 h-16 bg-amber-900/30 rounded-full flex items-center justify-center mb-4">
                {forgotStep === "done"
                  ? <CheckCircle className="w-8 h-8 text-green-500" />
                  : <KeyRound className="w-8 h-8 text-amber-500" />}
              </div>
              <CardTitle className="font-cinzel text-2xl text-amber-100">
                {forgotStep === "lookup" && "Forgot Password"}
                {forgotStep === "reset" && "Set New Password"}
                {forgotStep === "done" && "Password Updated!"}
              </CardTitle>
              <CardDescription className="text-stone-400">
                {forgotStep === "lookup" && "Enter your name or email and we'll find your account"}
                {forgotStep === "reset" && `Hi ${foundUserName}! Choose a new password`}
                {forgotStep === "done" && "You can now sign in with your new password"}
              </CardDescription>
            </CardHeader>

            {forgotStep === "lookup" && (
              <form onSubmit={handleLookup}>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="forgot-name" className="text-stone-300">Your Name or Email</Label>
                    <Input
                      id="forgot-name"
                      type="text"
                      placeholder="e.g. John Smith or john@email.com"
                      value={forgotName}
                      onChange={(e) => setForgotName(e.target.value)}
                      required
                      className="bg-stone-800/50 border-stone-700 text-stone-100"
                      data-testid="input-forgot-name"
                    />
                    <p className="text-xs text-stone-500">Enter either your name or the email you signed up with</p>
                  </div>
                </CardContent>
                <CardFooter className="flex flex-col gap-3">
                  <Button
                    type="submit"
                    className="w-full bg-amber-700 hover:bg-amber-600 text-white"
                    disabled={forgotLoading}
                    data-testid="button-find-account"
                  >
                    {forgotLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                    {forgotLoading ? "Searching..." : "Find My Account"}
                  </Button>
                  <button
                    type="button"
                    onClick={resetForgotFlow}
                    className="flex items-center gap-1 text-sm text-stone-400 hover:text-stone-300"
                    data-testid="link-back-to-login"
                  >
                    <ArrowLeft className="w-3 h-3" />
                    Back to sign in
                  </button>
                </CardFooter>
              </form>
            )}

            {forgotStep === "reset" && (
              <form onSubmit={handleReset}>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="new-password" className="text-stone-300">New Password</Label>
                    <Input
                      id="new-password"
                      type="password"
                      placeholder="At least 6 characters"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                      className="bg-stone-800/50 border-stone-700 text-stone-100"
                      data-testid="input-new-password"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirm-password" className="text-stone-300">Confirm New Password</Label>
                    <Input
                      id="confirm-password"
                      type="password"
                      placeholder="Type your new password again"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      className="bg-stone-800/50 border-stone-700 text-stone-100"
                      data-testid="input-confirm-password"
                    />
                  </div>
                </CardContent>
                <CardFooter className="flex flex-col gap-3">
                  <Button
                    type="submit"
                    className="w-full bg-amber-700 hover:bg-amber-600 text-white"
                    disabled={forgotLoading}
                    data-testid="button-reset-password"
                  >
                    {forgotLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                    {forgotLoading ? "Saving..." : "Save New Password"}
                  </Button>
                  <button
                    type="button"
                    onClick={() => setForgotStep("lookup")}
                    className="flex items-center gap-1 text-sm text-stone-400 hover:text-stone-300"
                    data-testid="link-back-to-lookup"
                  >
                    <ArrowLeft className="w-3 h-3" />
                    Try a different name
                  </button>
                </CardFooter>
              </form>
            )}

            {forgotStep === "done" && (
              <CardFooter className="flex flex-col gap-3 pt-0">
                <Button
                  onClick={resetForgotFlow}
                  className="w-full bg-amber-700 hover:bg-amber-600 text-white"
                  data-testid="button-go-to-login"
                >
                  Go to Sign In
                </Button>
              </CardFooter>
            )}
          </Card>
        )}
      </div>
    </AppLayout>
  );
}
