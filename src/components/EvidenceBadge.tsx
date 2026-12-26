import React from 'react';
import { HelpCircle, ShieldCheck, Sparkles, Info } from 'lucide-react';
import type { EvidenceType } from '../types/agrinext';
import { useApp } from '../context/AppContext';

export const EvidenceBadge: React.FC<{ type: EvidenceType | 'demo' }> = ({ type }) => {
  const { t } = useApp();

  if (type === 'source_supported') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-success-container text-on-success-container rounded-full font-label text-label-sm">
        <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
        {t.supportedBadge}
      </span>
    );
  }

  if (type === 'ai_interpretation') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-info-container text-on-info-container rounded-full font-label text-label-sm">
        <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
        {t.aiBadge}
      </span>
    );
  }

  if (type === 'demo') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-light-surface-container border border-light-outline-variant text-light-on-surface-variant rounded-full font-label text-label-sm">
        <Info className="w-3.5 h-3.5" aria-hidden="true" />
        {t.demoBadge}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-warning-container text-on-warning-container rounded-full font-label text-label-sm">
      <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
      {t.unverifiedBadge}
    </span>
  );
};
