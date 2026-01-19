import Layout from "@/components/layout";
import { AdvancementMapPage } from "@/components/AdvancementMapPage";
import { FrontiersmanOrientation } from "@/components/FrontiersmanOrientation";

export default function TrailFrontiersman() {
  return (
    <Layout>
      <AdvancementMapPage mapKey="frontiersman" />
      <section className="py-12 bg-stone-950">
        <div className="container mx-auto px-6 max-w-4xl">
          <FrontiersmanOrientation />
        </div>
      </section>
    </Layout>
  );
}
