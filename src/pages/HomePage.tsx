import React from 'react';
import { HeroSection } from '../components/home/HeroSection';
import { StatsSection } from '../components/home/StatsSection';
import { ProductsSection } from '../components/home/ProductsSection';
import { WhyChooseSection } from '../components/home/WhyChooseSection';
import { IndustriesSection } from '../components/home/IndustriesSection';
import { TrustedCustomersSection } from '../components/home/TrustedCustomersSection';
import { EngineeringProcessSection } from '../components/home/EngineeringProcessSection';
import { FeaturedProjectsSection } from '../components/home/FeaturedProjectsSection';
import { AboutSection } from '../components/home/AboutSection';
import { CtaSection } from '../components/home/CtaSection';

export const HomePage: React.FC = () => {
  return (
    <>
      <HeroSection />
      <StatsSection />
      <ProductsSection />
      <WhyChooseSection />
      <IndustriesSection />
      <TrustedCustomersSection />
      <EngineeringProcessSection />
      <FeaturedProjectsSection />
      <AboutSection />
      <CtaSection />
    </>
  );
};

export default HomePage;
