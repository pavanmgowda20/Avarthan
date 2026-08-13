import React from 'react';
import { Navbar } from './components/layout/Navbar';
import { HeroSection } from './components/sections/HeroSection';
import { ProblemSection } from './components/sections/ProblemSection';
import { VisionSection } from './components/sections/VisionSection';
import { MissionSection } from './components/sections/MissionSection';
import { ProductIntro } from './components/sections/ProductIntro';
import { HowItWorks } from './components/sections/HowItWorks';
import { FeaturesSection } from './components/sections/FeaturesSection';
import { SimulationSection } from './components/sections/SimulationSection';
import { ImpactSection } from './components/sections/ImpactSection';
import { FutureVision } from './components/sections/FutureVision';
import { FinalCTA } from './components/sections/FinalCTA';
import { Footer } from './components/layout/Footer';

function App() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased overflow-x-hidden selection:bg-eco-500 selection:text-white">
      <Navbar />
      <main>
        <HeroSection />
        <ProblemSection />
        <VisionSection />
        <MissionSection />
        <ProductIntro />
        <HowItWorks />
        <FeaturesSection />
        <SimulationSection />
        <ImpactSection />
        <FutureVision />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
}

export default App;
