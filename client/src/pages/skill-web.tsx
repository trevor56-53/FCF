import AppLayout from "@/components/AppLayout";
import ProtectedPage from "@/components/ProtectedPage";
import { SkillWebSpider } from "@/components/SkillWebSpider";

export default function SkillWebPage() {
  return (
    <ProtectedPage title="Skill Web" description="Login to access the interactive skill web.">
      <AppLayout>
        <div className="w-full px-2 py-2 sm:px-4 sm:py-4">
          <SkillWebSpider />
        </div>
      </AppLayout>
    </ProtectedPage>
  );
}
