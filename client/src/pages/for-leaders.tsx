import { Link } from "wouter";
import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { 
  Users, 
  Shield, 
  ClipboardList, 
  BookOpen, 
  Calendar,
  Lock,
  ChevronRight,
  MapPin,
  Mail,
  Heart,
  Award,
  FileText
} from "lucide-react";

export default function ForLeaders() {
  return (
    <AppLayout>
      <div className="min-h-screen bg-gradient-to-b from-stone-950 to-stone-900">
        <section className="py-16 md:py-24">
          <div className="container mx-auto px-6 max-w-4xl">
            <div className="text-center mb-12">
              <p className="text-amber-500 font-bold uppercase tracking-widest text-sm mb-3">Make a Difference</p>
              <h1 className="text-4xl md:text-5xl font-display font-bold text-white mb-6">For Leaders & Volunteers</h1>
              <div className="w-20 h-1 bg-amber-500 mx-auto" />
            </div>

            <div className="bg-stone-900/50 border border-stone-800 rounded-xl p-8 mb-12">
              <p className="text-lg text-stone-300 leading-relaxed text-center">
                FCF leaders are the backbone of our program. You're not just running activities—you're 
                <strong className="text-white"> shaping the next generation</strong> through mentorship, 
                skill-building, and faith. Your investment in these boys makes a lasting difference.
              </p>
            </div>

            <div className="bg-stone-900/50 border border-stone-800 rounded-xl p-8 mb-12">
              <h2 className="text-2xl font-display font-bold text-white mb-6 flex items-center gap-3">
                <Heart className="w-6 h-6 text-amber-500" />
                What Leaders Do
              </h2>
              <ul className="grid md:grid-cols-2 gap-4">
                {[
                  { icon: Award, text: "Mentor boys through their advancement trail" },
                  { icon: Shield, text: "Run safe, well-planned activities" },
                  { icon: ClipboardList, text: "Track service hours and progress" },
                  { icon: BookOpen, text: "Teach frontier skills and encourage faith growth" },
                  { icon: Calendar, text: "Coordinate events like Traces and Rendezvous" },
                  { icon: Users, text: "Build a supportive brotherhood environment" },
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 text-stone-300">
                    <div className="w-10 h-10 bg-amber-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
                      <item.icon className="w-5 h-5 text-amber-500" />
                    </div>
                    <span>{item.text}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-stone-900/50 border border-stone-800 rounded-xl p-8 mb-12">
              <h2 className="text-2xl font-display font-bold text-white mb-6 flex items-center gap-3">
                <Shield className="w-6 h-6 text-amber-500" />
                What You're Responsible For
              </h2>
              <div className="space-y-4 text-stone-300">
                <p>As an FCF leader, you commit to:</p>
                <ul className="space-y-3">
                  {[
                    { title: "Group Supervision", desc: "Ensuring activities are safe and well-supervised at all times" },
                    { title: "Parent Communication", desc: "Keeping parents informed and accessible when questions arise" },
                    { title: "Clear Expectations", desc: "Setting and maintaining standards for behavior and participation" },
                    { title: "Accountability", desc: "Working with other leaders and being accountable to your chapter" },
                  ].map((item, i) => (
                    <li key={i} className="flex gap-4">
                      <div className="w-6 h-6 bg-amber-900/50 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                        <span className="text-amber-400 font-bold text-xs">{i + 1}</span>
                      </div>
                      <div>
                        <span className="font-bold text-white">{item.title}:</span>{" "}
                        <span>{item.desc}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="bg-stone-900/50 border border-stone-800 rounded-xl p-8 mb-12">
              <h2 className="text-2xl font-display font-bold text-white mb-6 flex items-center gap-3">
                <FileText className="w-6 h-6 text-amber-500" />
                Tools You'll Have
              </h2>
              <div className="grid md:grid-cols-2 gap-4">
                {[
                  { title: "Member Tracking", locked: true, desc: "Track boys in your chapter" },
                  { title: "Service Hour Tracking", locked: true, desc: "Log and verify service hours" },
                  { title: "Printable Resources", locked: false, desc: "Scoring sheets, guides, forms" },
                  { title: "Event Information", locked: false, desc: "Upcoming events and registration" },
                  { title: "Chapter Directory", locked: false, desc: "Find chapters and contacts" },
                  { title: "FCF Documents", locked: false, desc: "Official forms and materials" },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3 p-4 bg-stone-800/50 rounded-lg border border-stone-700">
                    {item.locked ? (
                      <Lock className="w-5 h-5 text-amber-500 flex-shrink-0" />
                    ) : (
                      <div className="w-5 h-5 bg-green-600 rounded-full flex items-center justify-center flex-shrink-0">
                        <span className="text-white text-xs">✓</span>
                      </div>
                    )}
                    <div>
                      <span className="font-bold text-white">{item.title}</span>
                      {item.locked && <span className="text-amber-500 text-xs ml-2">(Login required)</span>}
                      <p className="text-xs text-stone-500">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-gradient-to-r from-amber-900/30 to-amber-800/20 border border-amber-700/50 rounded-xl p-8 text-center">
              <h2 className="text-2xl font-display font-bold text-white mb-4">How to Get Started</h2>
              <p className="text-stone-300 mb-8">Ready to make a difference? Connect with us:</p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/chapters?preview=true">
                  <Button size="lg" className="bg-amber-700 hover:bg-amber-600 text-white w-full sm:w-auto" data-testid="button-find-chapter-leaders">
                    <MapPin className="w-5 h-5 mr-2" />
                    Find a Chapter
                    <ChevronRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
                <Link href="/#join">
                  <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 w-full sm:w-auto" data-testid="button-contact-leaders">
                    <Mail className="w-5 h-5 mr-2" />
                    Contact Leadership
                    <ChevronRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
                <Link href="/signup">
                  <Button size="lg" variant="outline" className="border-green-700 text-green-400 hover:bg-green-900/20 w-full sm:w-auto" data-testid="button-join-leaders">
                    <Users className="w-5 h-5 mr-2" />
                    Join / Login
                    <ChevronRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    </AppLayout>
  );
}
