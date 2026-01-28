import AppLayout from "@/components/AppLayout";
import { AdvancementMapPage } from "@/components/AdvancementMapPage";
import { WildernessExpectations } from "@/components/WildernessExpectations";

export default function TrailWilderness() {
  return (
    <AppLayout>
      <AdvancementMapPage mapKey="wilderness" />
      <section className="py-12 bg-stone-950">
        <div className="container mx-auto px-6 max-w-4xl">
          <WildernessExpectations />
        </div>
      </section>
    </AppLayout>
  );
}
