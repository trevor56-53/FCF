import Layout from "@/components/layout";
import { AdvancementMapPage } from "@/components/AdvancementMapPage";
import { WildernessOrientation } from "@/components/WildernessOrientation";
import { WildernessExpectations } from "@/components/WildernessExpectations";

export default function TrailWilderness() {
  return (
    <Layout>
      <AdvancementMapPage mapKey="wilderness" />
      <section className="py-12 bg-stone-950">
        <div className="container mx-auto px-6 max-w-4xl space-y-8">
          <WildernessOrientation />
          <WildernessExpectations />
        </div>
      </section>
    </Layout>
  );
}
