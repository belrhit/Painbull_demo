import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useLpbStore } from '../store/LpbStoreContext';
import { CmsPageId, CmsSectionBlock } from '../types/lpb';

export function useCmsPage(pageId: CmsPageId) {
  const { state } = useLpbStore();
  const [searchParams] = useSearchParams();
  const isDraftPreview = searchParams.get('preview') === 'draft';

  const record = state.cmsPages[pageId];
  const snapshot = isDraftPreview ? record.draft : record.published;

  const orderedVisibleSections = useMemo(
    () =>
      [...snapshot.sections]
        .filter((section) => section.visible)
        .sort((a, b) => a.order - b.order),
    [snapshot.sections]
  );

  const getSection = (id: string): CmsSectionBlock | undefined =>
    snapshot.sections.find((s) => s.id === id);

  return {
    record,
    snapshot,
    orderedVisibleSections,
    getSection,
    isDraftPreview,
    hasUnpublishedChanges: record.hasUnpublishedChanges,
  };
}
