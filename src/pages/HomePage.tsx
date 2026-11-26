import React from 'react';
import { useLpbStore } from '../store/LpbStoreContext';
import { CmsSectionBlock, HomepageSectionConfig, HomepageSectionType } from '../types/lpb';
import { useCmsPage } from '../hooks/useCmsPage';
import { HeroSection } from '../components/home/HeroSection';
import { UniversesSection } from '../components/home/UniversesSection';
import { CollectionsSection } from '../components/home/CollectionsSection';
import { SelectedCreationsSection } from '../components/home/SelectedCreationsSection';
import { MaisonSelectionSection } from '../components/home/MaisonSelectionSection';
import { NotreMaisonSection } from '../components/home/NotreMaisonSection';
import { CustomCreationsSection } from '../components/home/CustomCreationsSection';
import { BoutiqueContactSection } from '../components/home/BoutiqueContactSection';

export const HomePage: React.FC = () => {
  const { state, getProductById } = useLpbStore();
  const { orderedVisibleSections } = useCmsPage('accueil');

  const toHomeConfig = (block: CmsSectionBlock): HomepageSectionConfig => ({
    id: block.id as HomepageSectionType,
    label: block.label,
    visible: block.visible,
    order: block.order,
    eyebrow: block.eyebrow,
    title: block.title,
    subtitle: block.subtitle,
    body: block.body,
    ctaLabel: block.ctaLabel,
    ctaTo: block.ctaTo,
    secondaryCtaLabel: block.secondaryCtaLabel,
    secondaryCtaTo: block.secondaryCtaTo,
    imageUrl: block.imageUrl,
    imageAlt: block.imageAlt,
    isOfficialPhoto: block.isOfficialPhoto,
    featuredProductId: block.featuredProductId,
  });

  const renderSection = (block: CmsSectionBlock) => {
    const section = toHomeConfig(block);
    switch (section.id) {
      case 'hero':
        return <HeroSection key={section.id} config={section} />;
      case 'universes':
        return (
          <UniversesSection
            key={section.id}
            config={section}
            universes={state.universes}
          />
        );
      case 'collections':
        return (
          <CollectionsSection
            key={section.id}
            config={section}
            collections={state.collections}
            products={state.products}
          />
        );
      case 'selectedCreations':
        return (
          <SelectedCreationsSection
            key={section.id}
            config={section}
            products={state.products}
            collections={state.collections}
          />
        );
      case 'maisonSelection': {
        const featured =
          (section.featuredProductId && getProductById(section.featuredProductId)) ||
          state.products.find((p) => p.isMaisonSelection) ||
          state.products[0];
        return (
          <MaisonSelectionSection
            key={section.id}
            config={section}
            product={featured}
          />
        );
      }
      case 'notreMaison':
        return <NotreMaisonSection key={section.id} config={section} />;
      case 'customCreations':
        return <CustomCreationsSection key={section.id} config={section} />;
      case 'boutiqueContact':
        return (
          <BoutiqueContactSection
            key={section.id}
            config={section}
            settings={state.settings}
            faqItems={state.faq}
          />
        );
      default:
        return null;
    }
  };

  return <>{orderedVisibleSections.map(renderSection)}</>;
};
