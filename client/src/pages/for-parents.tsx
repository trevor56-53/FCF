import { Link } from "wouter";
import Layout from "@/components/layout";
import { Button } from "@/components/ui/button";
import { 
  Users, 
  Shield, 
  Tent, 
  Heart, 
  Award, 
  HandHeart, 
  MapPin, 
  Mail,
  ChevronRight,
  Compass,
  Target
} from "lucide-react";

export default function ForParents() {
  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-b from-stone-950 to-stone-900">
        <section className="py-16 md:py-24">
          <div className="container mx-auto px-6 max-w-4xl">
            <div className="text-center mb-12">
              <p className="text-amber-500 font-bold uppercase tracking-widest text-sm mb-3">For Families</p>
              <h1 className="text-4xl md:text-5xl font-display font-bold text-white mb-6">For Parents</h1>
              <div className="w-20 h-1 bg-amber-500 mx-auto" />
            </div>

            <div className="bg-stone-900/50 border border-stone-800 rounded-xl p-8 mb-12">
              <h2 className="text-2xl font-display font-bold text-white mb-4">What is FCF?</h2>
              <p className="text-lg text-stone-300 leading-relaxed">
                The <strong className="text-white">Frontiersmen Camping Fellowship</strong> (FCF) is a special program of Royal Rangers 
                designed to develop character, outdoor skills, and Christian brotherhood in boys and men. 
                It's a place where your son can grow alongside positive role models in a safe, structured environment.
              </p>
            </div>

            <div className="bg-stone-900/50 border border-stone-800 rounded-xl p-8 mb-12">
              <h2 className="text-2xl font-display font-bold text-white mb-6 flex items-center gap-3">
                <Tent className="w-6 h-6 text-amber-500" />
                What Your Son Will Do
              </h2>
              <ul className="grid md:grid-cols-2 gap-4">
                {[
                  { icon: Tent, text: "Campouts and outdoor adventures" },
                  { icon: Target, text: "Learn frontier and survival skills" },
                  { icon: Users, text: "Teamwork and group activities" },
                  { icon: HandHeart, text: "Community service projects" },
                  { icon: Heart, text: "Devotions and faith discussions" },
                  { icon: Compass, text: "Special events and gatherings" },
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
                <Award className="w-6 h-6 text-amber-500" />
                What Your Son Will Gain
              </h2>
              <div className="grid md:grid-cols-3 gap-6">
                {[
                  { title: "Confidence", desc: "Through mastering new skills and overcoming challenges" },
                  { title: "Character", desc: "Built through faith, service, and accountability" },
                  { title: "Leadership", desc: "Opportunities to lead and mentor others" },
                  { title: "Responsibility", desc: "Learning to care for themselves and their team" },
                  { title: "Friendships", desc: "Bonds with like-minded boys and men" },
                  { title: "Purpose", desc: "A sense of belonging and meaning" },
                ].map((item, i) => (
                  <div key={i} className="text-center p-4 bg-stone-800/50 rounded-lg">
                    <h3 className="text-lg font-bold text-amber-500 mb-2">{item.title}</h3>
                    <p className="text-sm text-stone-400">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-stone-900/50 border border-stone-800 rounded-xl p-8 mb-12">
              <h2 className="text-2xl font-display font-bold text-white mb-6 flex items-center gap-3">
                <Shield className="w-6 h-6 text-amber-500" />
                How Safety Works
              </h2>
              <ul className="space-y-4">
                {[
                  { title: "Adult Supervision", desc: "All activities are led and supervised by approved adult leaders" },
                  { title: "Organized Activities", desc: "Events follow structured guidelines with clear expectations" },
                  { title: "Group Settings", desc: "Boys participate in group activities, not isolated one-on-one situations" },
                  { title: "Parent Communication", desc: "Leaders are accessible and parents can reach out with questions anytime" },
                ].map((item, i) => (
                  <li key={i} className="flex gap-4">
                    <div className="w-8 h-8 bg-green-900/50 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-green-400 font-bold text-sm">{i + 1}</span>
                    </div>
                    <div>
                      <h3 className="font-bold text-white">{item.title}</h3>
                      <p className="text-stone-400 text-sm">{item.desc}</p>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="mt-6 pt-6 border-t border-stone-700">
                <Link href="/safety">
                  <Button variant="outline" className="border-amber-700 text-amber-500 hover:bg-amber-900/20" data-testid="button-learn-safety">
                    <Shield className="w-4 h-4 mr-2" />
                    Learn More About Safety
                  </Button>
                </Link>
              </div>
            </div>

            <div className="bg-stone-900/50 border border-stone-800 rounded-xl p-8 mb-12">
              <h2 className="text-2xl font-display font-bold text-white mb-6 flex items-center gap-3">
                <Users className="w-6 h-6 text-amber-500" />
                Who Runs This?
              </h2>
              <div className="space-y-4 text-stone-300">
                <p>
                  <strong className="text-white">Oklahoma FCF</strong> is part of the national Frontiersmen Camping Fellowship, 
                  which operates under the Royal Rangers ministry.
                </p>
                <p>
                  Our leadership team consists of dedicated volunteers who are passionate about mentoring the next generation. 
                  Leaders are accountable to district and regional coordinators.
                </p>
                <div className="flex items-center gap-3 mt-6 pt-4 border-t border-stone-700">
                  <MapPin className="w-5 h-5 text-amber-500" />
                  <span>Oklahoma Territory, Royal Rangers</span>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="w-5 h-5 text-amber-500" />
                  <span>Contact us through the form below or visit a local chapter</span>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-r from-amber-900/30 to-amber-800/20 border border-amber-700/50 rounded-xl p-8 text-center">
              <h2 className="text-2xl font-display font-bold text-white mb-4">What To Do Next</h2>
              <p className="text-stone-300 mb-8">Ready to learn more? Take the next step:</p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/trail?preview=true">
                  <Button size="lg" className="bg-amber-700 hover:bg-amber-600 text-white w-full sm:w-auto" data-testid="button-explore-trail-parents">
                    <Compass className="w-5 h-5 mr-2" />
                    Explore the Trail
                    <ChevronRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
                <Link href="/chapters?preview=true">
                  <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 w-full sm:w-auto" data-testid="button-find-chapter-parents">
                    <MapPin className="w-5 h-5 mr-2" />
                    Find a Chapter
                    <ChevronRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
                <Link href="/#join">
                  <Button size="lg" variant="outline" className="border-amber-700 text-amber-500 hover:bg-amber-900/20 w-full sm:w-auto" data-testid="button-contact-parents">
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
