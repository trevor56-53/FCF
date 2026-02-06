import AppLayout from "@/components/AppLayout";
import { SkillConstellation } from "@/components/SkillConstellation";

export default function SkillWebPage() {
  return (
    <AppLayout>
      <div className="w-full">
        <SkillConstellation />
      </div>
    </AppLayout>
  );
}
