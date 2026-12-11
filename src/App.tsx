import { useCallback, useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { MethodSection } from './components/MethodSection';
import { RecipeBookSection } from './components/RecipeBookSection';
import { VideoInstagramSection } from './components/VideoInstagramSection';
import { ScheduleAndResourcesSection } from './components/ScheduleAndResourcesSection';
import { BookingSection } from './components/BookingSection';
import { Footer } from './components/Footer';
import { CreatorPanelModal } from './components/CreatorPanelModal';
import {
  AuthState,
  DEFAULT_SITE_SETTINGS,
  SiteSettings,
  fetchSiteSettings,
  getAuthState,
} from './services/siteService';

export default function App() {
  const [selectedOfferId, setSelectedOfferId] = useState<string>('taller-barcelona');
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [authState, setAuthState] = useState<AuthState>({
    userEmail: null,
    isAdmin: false,
    hasAdminRegistered: false,
    schemaReady: true,
  });
  const [creatorPanelOpen, setCreatorPanelOpen] = useState(false);

  const refreshAuthAndSettings = useCallback(async () => {
    const [auth, settings] = await Promise.all([getAuthState(), fetchSiteSettings()]);
    setAuthState(auth);
    setSiteSettings(settings);
  }, []);

  useEffect(() => {
    refreshAuthAndSettings();
  }, [refreshAuthAndSettings]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F8F6] text-[#1A1C19]">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <MethodSection />
        <RecipeBookSection />
        <VideoInstagramSection
          authState={authState}
          siteSettings={siteSettings}
          onOpenCreatorPanel={() => setCreatorPanelOpen(true)}
        />
        <ScheduleAndResourcesSection onSelectOffer={setSelectedOfferId} />
        <BookingSection
          selectedOfferId={selectedOfferId}
          onChangeOfferId={setSelectedOfferId}
          siteSettings={siteSettings}
          authState={authState}
          onOpenCreatorPanel={() => setCreatorPanelOpen(true)}
        />
      </main>
      <Footer
        isAdmin={authState.isAdmin}
        onOpenCreatorPanel={() => setCreatorPanelOpen(true)}
      />
      <CreatorPanelModal
        open={creatorPanelOpen}
        onClose={() => setCreatorPanelOpen(false)}
        authState={authState}
        siteSettings={siteSettings}
        onAuthChanged={refreshAuthAndSettings}
        onSettingsUpdated={setSiteSettings}
      />
    </div>
  );
}
