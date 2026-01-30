import AppLayout from "@/components/AppLayout";
import ProtectedPage from "@/components/ProtectedPage";
import { SkillConstellation } from "@/components/SkillConstellation";

export default function SkillWebPage() {
  return (
    <ProtectedPage title="Skill Web" description="Login to access the interactive skill web.">
      <AppLayout>
        <div className="w-full">
          <SkillConstellation />
        </div>
      </AppLayout>
    </ProtectedPage>
  );
}
