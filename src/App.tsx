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
  CmsContentState,
  DEFAULT_CMS_CONTENT,
  DEFAULT_SITE_SETTINGS,
  SiteSettings,
  VideoRecord,
  fetchCmsContent,
  fetchPublishedVideos,
  fetchSiteSettings,
  getAuthState,
} from './services/siteService';

export default function App() {
  const [cmsContent, setCmsContent] = useState<CmsContentState>(DEFAULT_CMS_CONTENT);
  const [selectedOfferId, setSelectedOfferId] = useState<string>('taller-barcelona');
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [videos, setVideos] = useState<VideoRecord[]>([]);
  const [loadingVideos, setLoadingVideos] = useState<boolean>(true);
  const [authState, setAuthState] = useState<AuthState>({
    userEmail: null,
    isAdmin: false,
    hasAdminRegistered: false,
    schemaReady: true,
  });
  const [creatorPanelOpen, setCreatorPanelOpen] = useState(false);

  const refreshCloudState = useCallback(async () => {
    const [auth, settings, cms, publishedVideos] = await Promise.all([
      getAuthState(),
      fetchSiteSettings(),
      fetchCmsContent(),
      fetchPublishedVideos(),
    ]);
    setAuthState(auth);
    setSiteSettings(settings);
    setCmsContent(cms);
    setVideos(publishedVideos);
    setLoadingVideos(false);
  }, []);

  useEffect(() => {
    refreshCloudState();
  }, [refreshCloudState]);

  useEffect(() => {
    if (window.location.hash === '#admin') {
      setCreatorPanelOpen(true);
    }

    const handleShortcut = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'm') {
        e.preventDefault();
        setCreatorPanelOpen((prev) => !prev);
      }
    };

    const handleHashChange = () => {
      if (window.location.hash === '#admin') {
        setCreatorPanelOpen(true);
      }
    };

    window.addEventListener('keydown', handleShortcut);
    window.addEventListener('hashchange', handleHashChange);
    return () => {
      window.removeEventListener('keydown', handleShortcut);
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F8F6] text-[#1A1C19]">
      <Navbar />
      <main className="flex-1">
        <HeroSection heroConfig={cmsContent.hero} />
        <MethodSection />
        <RecipeBookSection recipes={cmsContent.recipes} />
        <VideoInstagramSection
          videos={videos}
          loadingVideos={loadingVideos}
          siteSettings={siteSettings}
        />
        <ScheduleAndResourcesSection
          offers={cmsContent.offers}
          onSelectOffer={setSelectedOfferId}
        />
        <BookingSection
          offers={cmsContent.offers}
          heroConfig={cmsContent.hero}
          selectedOfferId={selectedOfferId}
          onChangeOfferId={setSelectedOfferId}
          siteSettings={siteSettings}
        />
      </main>
      <Footer
        heroConfig={cmsContent.hero}
        isAdmin={authState.isAdmin}
        onOpenCreatorPanel={() => setCreatorPanelOpen(true)}
      />
      <CreatorPanelModal
        open={creatorPanelOpen}
        onClose={() => setCreatorPanelOpen(false)}
        authState={authState}
        siteSettings={siteSettings}
        cmsContent={cmsContent}
        videos={videos}
        onAuthChanged={refreshCloudState}
        onSettingsUpdated={setSiteSettings}
        onCmsUpdated={setCmsContent}
        onVideosUpdated={setVideos}
      />
    </div>
  );
}
