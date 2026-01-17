import { Link } from "wouter";
import Layout from "@/components/layout";
import { Button } from "@/components/ui/button";
import { 
  Flame, 
  Tent, 
  Compass, 
  Award, 
  Users, 
  Heart,
  ChevronRight,
  Star,
  MapPin,
  LogIn
} from "lucide-react";
import heroImage from "@assets/generated_images/dark_forest_campfire_scene_with_rugged_atmosphere.png";

export default function ForBoys() {
  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-b from-stone-950 to-stone-900">
        <section className="relative py-20 md:py-32 overflow-hidden">
          <div className="absolute inset-0 z-0">
            <img src={heroImage} alt="Adventure" className="w-full h-full object-cover opacity-40" />
            <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/80 to-transparent" />
          </div>
          <div className="container mx-auto px-6 relative z-10 text-center">
            <div className="inline-flex items-center gap-2 bg-amber-900/50 px-4 py-2 rounded-full border border-amber-700/50 mb-6">
              <Star className="w-5 h-5 text-amber-400" />
              <span className="text-amber-300 font-bold uppercase tracking-wider text-sm">For Boys</span>
            </div>
            <h1 className="text-5xl md:text-7xl font-display font-bold text-white mb-6">
              Adventure with <span className="text-amber-500">Purpose</span>
            </h1>
            <p className="text-xl md:text-2xl text-stone-300 max-w-2xl mx-auto leading-relaxed">
              Learn real skills. Earn your place. Join a brotherhood that pushes you to be your best.
            </p>
          </div>
        </section>

        <section className="py-16 bg-stone-900/50">
          <div className="container mx-auto px-6 max-w-4xl">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-display font-bold text-white mb-4">What You'll Do</h2>
              <div className="w-16 h-1 bg-amber-500 mx-auto" />
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {[
                { icon: Tent, title: "Campouts", desc: "Sleep under the stars and conquer the wild" },
                { icon: Flame, title: "Fire & Cooking", desc: "Build fires and cook your own meals" },
                { icon: Compass, title: "Navigation & Knots", desc: "Find your way and tie like a pro" },
                { icon: Heart, title: "Service Missions", desc: "Help your community and earn respect" },
                { icon: Award, title: "Frontier Challenges", desc: "Test your skills in epic competitions" },
                { icon: Users, title: "Brotherhood", desc: "Build friendships that last a lifetime" },
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-4 p-6 bg-stone-800/50 rounded-xl border border-stone-700 hover:border-amber-700/50 transition-colors">
                  <div className="w-14 h-14 bg-amber-900/50 rounded-xl flex items-center justify-center flex-shrink-0">
                    <item.icon className="w-7 h-7 text-amber-500" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white mb-1">{item.title}</h3>
                    <p className="text-stone-400">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-16 bg-stone-950">
          <div className="container mx-auto px-6 max-w-4xl">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-display font-bold text-white mb-4">What You Can Earn</h2>
              <p className="text-stone-400">Complete each level to unlock the next. Rise through the ranks.</p>
              <div className="w-16 h-1 bg-amber-500 mx-auto mt-4" />
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {[
                { 
                  level: "1", 
                  title: "Frontiersman", 
                  hype: "Your first step into the brotherhood. Prove you've got what it takes.",
                  color: "from-amber-900 to-amber-800"
                },
                { 
                  level: "2", 
                  title: "Buckskin", 
                  hype: "Level up your skills and show you can handle the trail.",
                  color: "from-orange-900 to-orange-800"
                },
                { 
                  level: "3", 
                  title: "Wilderness", 
                  hype: "The ultimate achievement. Master of the frontier.",
                  color: "from-red-900 to-red-800"
                },
              ].map((item, i) => (
                <div key={i} className={`relative p-6 rounded-xl bg-gradient-to-br ${item.color} border border-white/10 text-center`}>
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-8 h-8 bg-white rounded-full flex items-center justify-center font-bold text-stone-900">
                    {item.level}
                  </div>
                  <h3 className="text-2xl font-display font-bold text-white mt-4 mb-3">{item.title}</h3>
                  <p className="text-white/80 text-sm">{item.hype}</p>
                </div>
              ))}
            </div>

            <div className="flex justify-center mt-8">
              <div className="flex items-center gap-4 text-stone-500">
                <div className="w-8 h-0.5 bg-stone-700" />
                <ChevronRight className="w-5 h-5" />
                <span className="text-sm uppercase tracking-wider">Complete each to unlock the next</span>
                <ChevronRight className="w-5 h-5" />
                <div className="w-8 h-0.5 bg-stone-700" />
              </div>
            </div>
          </div>
        </section>

        <section className="py-16 bg-gradient-to-r from-amber-900/30 to-amber-800/20 border-y border-amber-700/30">
          <div className="container mx-auto px-6 max-w-3xl text-center">
            <h2 className="text-3xl font-display font-bold text-white mb-4">Your Next Step</h2>
            <p className="text-stone-300 mb-8">Ready to start your adventure? Pick your path:</p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/trail?preview=true">
                <Button size="lg" className="bg-amber-700 hover:bg-amber-600 text-white w-full sm:w-auto" data-testid="button-explore-trail-boys">
                  <Compass className="w-5 h-5 mr-2" />
                  Explore the Trail
                  <ChevronRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Link href="/chapters?preview=true">
                <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 w-full sm:w-auto" data-testid="button-find-chapter-boys">
                  <MapPin className="w-5 h-5 mr-2" />
                  Find a Chapter
                  <ChevronRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Link href="/signup">
                <Button size="lg" variant="outline" className="border-green-700 text-green-400 hover:bg-green-900/20 w-full sm:w-auto" data-testid="button-join-boys">
                  <LogIn className="w-5 h-5 mr-2" />
                  Join Now
                  <ChevronRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
          </div>
        </section>

        <section className="py-8 bg-stone-950">
          <div className="container mx-auto px-6 text-center">
            <p className="text-stone-500 text-sm">
              Parents: Want to learn more about FCF?{" "}
              <Link href="/for-parents" className="text-amber-500 hover:text-amber-400 underline" data-testid="link-parents-boys">
                Start here
              </Link>
            </p>
          </div>
        </section>
      </div>
    </Layout>
  );
}
