import AppLayout from "@/components/AppLayout";
import ProtectedPage from "@/components/ProtectedPage";
import { SkillWeb } from "@/components/SkillWeb";
import woodTexture from "@assets/generated_images/dark_rustic_wood_texture.png";

export default function SkillWebPage() {
  return (
    <ProtectedPage title="Skill Web" description="Login to access the interactive skill web.">
      <AppLayout>
        <section className="relative py-12 bg-background overflow-hidden border-b border-white/5">
          <div 
            className="absolute inset-0 opacity-10 pointer-events-none mix-blend-overlay"
            style={{ backgroundImage: `url(${woodTexture})` }}
          />
          <div className="container mx-auto px-6 relative z-10 text-center">
            <h1 className="text-4xl md:text-5xl font-display font-bold text-white mb-2">Skill Web</h1>
            <p className="text-lg text-gray-400 font-serif max-w-2xl mx-auto">
              Complete requirements once to credit ALL linked skills. No double work!
            </p>
          </div>
        </section>

        <section className="py-8 container mx-auto px-6">
          <SkillWeb />
        </section>
      </AppLayout>
    </ProtectedPage>
  );
}
