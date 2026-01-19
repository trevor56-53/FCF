import Layout from "@/components/layout";
import { AdvancementMapPage } from "@/components/AdvancementMapPage";
import { BuckskinOrientation } from "@/components/BuckskinOrientation";

export default function TrailBuckskin() {
  return (
    <Layout>
      <AdvancementMapPage mapKey="buckskin" />
      <section className="py-12 bg-stone-950">
        <div className="container mx-auto px-6 max-w-4xl">
          <BuckskinOrientation />
        </div>
      </section>
    </Layout>
  );
}
