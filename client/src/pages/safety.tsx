import { Link } from "wouter";
import Layout from "@/components/layout";
import { Button } from "@/components/ui/button";
import { 
  Shield, 
  Users, 
  Mail, 
  Lock, 
  AlertTriangle,
  ChevronRight,
  Eye,
  MessageSquare
} from "lucide-react";

export default function SafetyPage() {
  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-b from-stone-950 to-stone-900">
        <section className="py-16 md:py-24">
          <div className="container mx-auto px-6 max-w-4xl">
            <div className="text-center mb-12">
              <p className="text-amber-500 font-bold uppercase tracking-widest text-sm mb-3">Your Family's Safety</p>
              <h1 className="text-4xl md:text-5xl font-display font-bold text-white mb-6">Safety & Supervision</h1>
              <div className="w-20 h-1 bg-amber-500 mx-auto mb-6" />
              <p className="text-lg text-stone-300 max-w-2xl mx-auto">
                We take the safety of every participant seriously. Here's how we work to create a safe environment.
              </p>
            </div>

            <div className="bg-stone-900/50 border border-stone-800 rounded-xl p-8 mb-8">
              <h2 className="text-2xl font-display font-bold text-white mb-6 flex items-center gap-3">
                <Users className="w-6 h-6 text-amber-500" />
                Supervision
              </h2>
              <div className="space-y-4 text-stone-300">
                <p>
                  All FCF activities are led by <strong className="text-white">approved adult leaders</strong> who have been 
                  vetted through the Royal Rangers leadership process.
                </p>
                <ul className="space-y-3 mt-4">
                  {[
                    "Activities take place in group settings, never isolated one-on-one situations",
                    "Multiple adults are present at all events and campouts",
                    "Leaders follow established guidelines for youth protection",
                    "No private messaging between adults and youth through this website",
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <div className="w-5 h-5 bg-green-900/50 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                        <span className="text-green-400 text-xs">✓</span>
                      </div>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="bg-stone-900/50 border border-stone-800 rounded-xl p-8 mb-8">
              <h2 className="text-2xl font-display font-bold text-white mb-6 flex items-center gap-3">
                <MessageSquare className="w-6 h-6 text-amber-500" />
                Communication
              </h2>
              <div className="space-y-4 text-stone-300">
                <p>
                  Parents can always reach FCF leaders through official channels:
                </p>
                <ul className="space-y-3 mt-4">
                  {[
                    "Contact your local chapter leadership directly",
                    "Use the contact form on this website to reach territory leadership",
                    "Reach out to your local Royal Rangers outpost coordinator",
                    "Attend parent meetings and events to meet leaders in person",
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <Mail className="w-4 h-4 text-amber-500 flex-shrink-0 mt-1" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="bg-stone-900/50 border border-stone-800 rounded-xl p-8 mb-8">
              <h2 className="text-2xl font-display font-bold text-white mb-6 flex items-center gap-3">
                <Lock className="w-6 h-6 text-amber-500" />
                Online Privacy
              </h2>
              <div className="space-y-4 text-stone-300">
                <p>
                  This website is designed for:
                </p>
                <ul className="space-y-3 mt-4">
                  {[
                    "Viewing event schedules and registration",
                    "Tracking advancement progress",
                    "Accessing FCF resources and documents",
                    "Finding local chapters and leadership contacts",
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <Eye className="w-4 h-4 text-amber-500 flex-shrink-0 mt-1" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-6 p-4 bg-stone-800/50 rounded-lg border border-stone-700">
                  <p className="text-sm">
                    <strong className="text-white">Privacy Note:</strong> User profiles are limited and not publicly searchable. 
                    There is no public messaging system between users on this site.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-red-950/30 border border-red-900/50 rounded-xl p-8 mb-8">
              <h2 className="text-2xl font-display font-bold text-white mb-6 flex items-center gap-3">
                <AlertTriangle className="w-6 h-6 text-red-400" />
                Reporting Concerns
              </h2>
              <div className="space-y-4 text-stone-300">
                <p>
                  If something doesn't feel right, or if you have any concerns about your child's safety, 
                  <strong className="text-white"> please contact leadership immediately</strong>.
                </p>
                <p>
                  We take all concerns seriously and will respond promptly.
                </p>
                <div className="mt-6">
                  <Link href="/#join">
                    <Button className="bg-red-700 hover:bg-red-600 text-white" data-testid="button-report-concern">
                      <Mail className="w-4 h-4 mr-2" />
                      Report a Concern
                    </Button>
                  </Link>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-r from-amber-900/30 to-amber-800/20 border border-amber-700/50 rounded-xl p-8 text-center">
              <h2 className="text-xl font-display font-bold text-white mb-4">Have More Questions?</h2>
              <p className="text-stone-300 mb-6">We're here to help and answer any concerns you may have.</p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/for-parents">
                  <Button variant="outline" className="border-white/30 text-white hover:bg-white/10 w-full sm:w-auto" data-testid="button-back-parents">
                    <ChevronRight className="w-4 h-4 mr-2 rotate-180" />
                    Back to For Parents
                  </Button>
                </Link>
                <Link href="/#join">
                  <Button size="lg" className="bg-amber-700 hover:bg-amber-600 text-white w-full sm:w-auto" data-testid="button-contact-safety">
                    <Mail className="w-5 h-5 mr-2" />
                    Contact Us
                    <ChevronRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
}
