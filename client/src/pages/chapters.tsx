import Layout from "@/components/layout";
import ProtectedPage from "@/components/ProtectedPage";
import DetailedTerritoryMap from "@/components/DetailedTerritoryMap";
import woodTexture from "@assets/generated_images/dark_rustic_wood_texture.png";

export default function ChaptersPage() {
  return (
    <ProtectedPage title="Members Only" description="Login to explore territories and find chapters near you.">
    <Layout>
      <div 
        className="min-h-screen bg-background relative"
        style={{
          backgroundImage: `linear-gradient(rgba(0,0,0,0.8), rgba(0,0,0,0.8)), url(${woodTexture})`,
          backgroundSize: 'cover',
          backgroundAttachment: 'fixed'
        }}
      >
        <div className="container mx-auto px-6 py-12 relative z-10">
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-6xl font-display font-bold text-white mb-4 drop-shadow-lg">
              Territories & Chapters
            </h1>
            <p className="text-xl text-gray-300 font-serif max-w-2xl mx-auto">
              Explore the FCF territories across the nation. Select a region to view details.
            </p>
          </div>

          <DetailedTerritoryMap />
        </div>
      </div>
    </Layout>
    </ProtectedPage>
  );
}
