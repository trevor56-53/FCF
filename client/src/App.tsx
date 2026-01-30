import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import Trail from "@/pages/trail";
import Resources from "@/pages/resources";
import TribesmanTrail from "@/pages/tribesman-trail";
import Leadership from "@/pages/leadership";
import ChaptersPage from "@/pages/chapters";
import AdminDashboard from "@/pages/admin";
import HistoryPage from "@/pages/history";
import About from "@/pages/about";
import Register from "@/pages/register";
import EventsPage from "@/pages/events";
import FCFDocuments from "@/pages/fcf-docs";
import LoginPage from "@/pages/login";
import SignupPage from "@/pages/signup";
import Dashboard from "@/pages/dashboard";
import AccountsPage from "@/pages/accounts";
import ServiceTracker from "@/pages/service-tracker";
import TrailFrontiersman from "@/pages/trail-frontiersman";
import TrailBuckskin from "@/pages/trail-buckskin";
import TrailWilderness from "@/pages/trail-wilderness";
import ForBoys from "@/pages/for-boys";
import ForLeaders from "@/pages/for-leaders";
import SafetyPage from "@/pages/safety";
import FamilyWeekendPage from "@/pages/family-weekend";
import MissingPage from "@/pages/missing";
import CompleteFrontiersman from "@/pages/complete-frontiersman";
import CompleteBuckskin from "@/pages/complete-buckskin";
import CompleteWilderness from "@/pages/complete-wilderness";
import CredentialsWallet from "@/pages/credentials-wallet";
import EventIdeas from "@/pages/event-ideas";
import EventStandardsPage from "@/pages/event-standards";
import MentorshipPage from "@/pages/mentorship";
import MentorshipAdminPage from "@/pages/mentorship-admin";
import AdminSiteImage from "@/pages/admin-site-image";
import AdminLibrary from "@/pages/admin-library";
import RequestsPage from "@/pages/requests";
import SkillWebPage from "@/pages/skill-web";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/for-boys" component={ForBoys} />
      <Route path="/for-leaders" component={ForLeaders} />
      <Route path="/safety" component={SafetyPage} />
      <Route path="/login" component={LoginPage} />
      <Route path="/signup" component={SignupPage} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/events" component={EventsPage} />
      <Route path="/family-weekend" component={FamilyWeekendPage} />
      <Route path="/fcf-docs" component={FCFDocuments} />
      <Route path="/trail" component={Trail} />
      <Route path="/trail/frontiersman" component={TrailFrontiersman} />
      <Route path="/trail/buckskin" component={TrailBuckskin} />
      <Route path="/trail/wilderness" component={TrailWilderness} />
      <Route path="/missing" component={MissingPage} />
      <Route path="/complete/frontiersman" component={CompleteFrontiersman} />
      <Route path="/complete/buckskin" component={CompleteBuckskin} />
      <Route path="/complete/wilderness" component={CompleteWilderness} />
      <Route path="/resources" component={Resources} />
      <Route path="/skills-web" component={SkillWebPage} />
      <Route path="/leadership" component={Leadership} />
      <Route path="/chapters" component={ChaptersPage} />
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/admin/site-image" component={AdminSiteImage} />
      <Route path="/admin/library" component={AdminLibrary} />
      <Route path="/accounts" component={AccountsPage} />
      <Route path="/requests" component={RequestsPage} />
      <Route path="/service-tracker" component={ServiceTracker} />
      <Route path="/credentials" component={CredentialsWallet} />
      <Route path="/event-ideas" component={EventIdeas} />
      <Route path="/event-standards" component={EventStandardsPage} />
      <Route path="/mentorship" component={MentorshipPage} />
      <Route path="/mentorship-admin" component={MentorshipAdminPage} />
      <Route path="/history" component={HistoryPage} />
      <Route path="/about" component={About} />
      <Route path="/tribesman-trail" component={TribesmanTrail} />
      <Route path="/scrivener-trail" component={TribesmanTrail} />
      <Route path="/rifleman-trail" component={TribesmanTrail} />
      <Route path="/preacher-trail" component={TribesmanTrail} />
      <Route path="/trekker-trail" component={TribesmanTrail} />
      <Route path="/tradesman-trail" component={TribesmanTrail} />
      <Route path="/soldier-trail" component={TribesmanTrail} />
      <Route path="/skinner-trail" component={TribesmanTrail} />
      <Route path="/carpenter-trail" component={TribesmanTrail} />
      <Route path="/musician-trail" component={TribesmanTrail} />
      <Route path="/knifeman-trail" component={TribesmanTrail} />
      <Route path="/hunter-trail" component={TribesmanTrail} />
      <Route path="/hawkman-trail" component={TribesmanTrail} />
      <Route path="/cook-trail" component={TribesmanTrail} />
      <Route path="/blacksmith-trail" component={TribesmanTrail} />
      <Route path="/archer-trail" component={TribesmanTrail} />
      <Route path="/register/:id" component={Register} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
