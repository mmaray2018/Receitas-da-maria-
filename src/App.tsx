import { useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { MethodSection } from './components/MethodSection';
import { RecipeBookSection } from './components/RecipeBookSection';
import { VideoInstagramSection } from './components/VideoInstagramSection';
import { ScheduleAndResourcesSection } from './components/ScheduleAndResourcesSection';
import { BookingSection } from './components/BookingSection';
import { Footer } from './components/Footer';

export default function App() {
  const [selectedOfferId, setSelectedOfferId] = useState<string>('taller-barcelona');

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F8F6] text-[#1A1C19]">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <MethodSection />
        <RecipeBookSection />
        <VideoInstagramSection />
        <ScheduleAndResourcesSection onSelectOffer={setSelectedOfferId} />
        <BookingSection
          selectedOfferId={selectedOfferId}
          onChangeOfferId={setSelectedOfferId}
        />
      </main>
      <Footer />
    </div>
  );
}
