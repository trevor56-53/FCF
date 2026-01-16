import Layout from "@/components/layout";
import ProtectedPage from "@/components/ProtectedPage";
import { InteractiveTrailMap } from "@/components/InteractiveTrailMap";
import heroImage from "@assets/generated_images/dark_forest_campfire_scene_with_rugged_atmosphere.png";

export default function Trail() {
  return (
    <ProtectedPage title="Trail Access Required" description="Login to track your advancement on the Trail of the Grizzly.">
    <Layout>
       {/* Hero Mini */}
       <section className="relative h-[30vh] min-h-[250px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img src={heroImage} alt="Forest Trail" className="w-full h-full object-cover opacity-50" />
          <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/60 to-background" />
        </div>
        <div className="relative z-10 text-center container mx-auto px-6">
          <h1 className="text-4xl md:text-6xl font-display font-bold text-white mb-2">Trail of the Grizzly</h1>
          <p className="text-lg text-primary font-serif italic">Track your advancement up the mountain</p>
        </div>
      </section>

      <section className="py-8 bg-background min-h-screen">
        <InteractiveTrailMap />
      </section>
    </Layout>
    </ProtectedPage>
  );
}
