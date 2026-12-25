/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { trackVisit } from './utils/trackVisit';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { HowItWorks } from './components/HowItWorks';
import { InteractiveMap } from './components/InteractiveMap';
import { FishermanDashboard } from './components/FishermanDashboard';
import { CaptainDashboard } from './components/CaptainDashboard';
import { AssistantSection } from './components/AssistantSection';
import { SecurityAndTrust } from './components/SecurityAndTrust';
import { PaymentSection } from './components/PaymentSection';
import { StoreSection } from './components/StoreSection';
import { DownloadSection } from './components/DownloadSection';
import { Footer } from './components/Footer';
import { SmartFishingAssistant } from './components/SmartFishingAssistant';
import { WhatsAppButton } from './components/WhatsAppButton';

export default function App() {
  useEffect(() => {
    trackVisit('/');
  }, []);

  return (
    <div className="min-h-screen bg-noche text-white font-sans overflow-x-clip antialiased">
      <Navbar />
      <main>
        <Hero />
        <HowItWorks />
        <FishermanDashboard />
        <CaptainDashboard />
        <InteractiveMap />
        <AssistantSection />
        <SecurityAndTrust />
        <PaymentSection />
        <StoreSection />
        <DownloadSection />
      </main>
      <Footer />
      <SmartFishingAssistant />
      <WhatsAppButton />
    </div>
  );
}
