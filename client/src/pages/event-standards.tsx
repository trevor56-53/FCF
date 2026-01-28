import AppLayout from "@/components/AppLayout";
import ProtectedPage from "@/components/ProtectedPage";
import { EventStandards } from "@/components/EventStandards";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { Link } from "wouter";
import woodTexture from "@assets/generated_images/dark_rustic_wood_texture.png";

export default function EventStandardsPage() {
  return (
    <ProtectedPage requiredRole={2}>
      <AppLayout>
        <div 
          className="min-h-screen bg-background relative py-12"
          style={{
            backgroundImage: `linear-gradient(rgba(0,0,0,0.9), rgba(0,0,0,0.9)), url(${woodTexture})`,
            backgroundSize: 'cover',
            backgroundAttachment: 'fixed'
          }}
        >
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              <Link href="/events">
                <Button variant="ghost" className="mb-6 text-stone-400 hover:text-white" data-testid="button-back-events">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Events
                </Button>
              </Link>
              
              <EventStandards />
            </div>
          </div>
        </div>
      </AppLayout>
    </ProtectedPage>
  );
}
