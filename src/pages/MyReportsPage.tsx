import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FolderOpen, PlusCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getCropDisplayName } from '../data/catalog';
import { formatDisplayDate } from '../lib/i18n';
import type { CropId } from '../types/agrinext';

type FilterId = 'all' | CropId;

export const MyReportsPage: React.FC = () => {
  const { lang, t, reports, dataLoading, isAuthenticated } = useApp();
  const [filter, setFilter] = useState<FilterId>('all');

  const filtered = filter === 'all' ? reports : reports.filter((r) => r.cropId === filter);

  const filterButtons: { id: FilterId; label: string }[] = [
    { id: 'all', label: lang === 'hi' ? `सभी फसलें (${reports.length})` : `All Crops (${reports.length})` },
    { id: 'tomato', label: lang === 'hi' ? 'टमाटर' : 'Tomato' },
    { id: 'wheat', label: lang === 'hi' ? 'गेहूँ' : 'Wheat' },
    { id: 'rice', label: lang === 'hi' ? 'धान' : 'Rice' },
    { id: 'cotton', label: lang === 'hi' ? 'कपास' : 'Cotton' },
  ];

  return (
    <div className="max-w-[1320px] w-full mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
      {/* Header + CTA matching Stitch 6._my_reports */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg text-light-primary">{t.navReports}</h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            {lang === 'hi'
              ? 'आपकी पिछली फसल समस्याएं, रिपोर्ट्स और फॉलो-अप जानकारी।'
              : 'Your previous crop queries, reports, and follow-up history.'}
          </p>
        </div>

        <Link
          to="/ask"
          className="inline-flex items-center justify-center gap-2 min-h-[52px] px-6 bg-light-primary text-light-on-primary rounded font-label text-label-lg hover:bg-light-primary-container transition-colors shrink-0"
        >
          <PlusCircle className="w-5 h-5" aria-hidden="true" />
          <span>{t.dashAskBtn}</span>
        </Link>
      </div>

      {/* Crop Filter Pills */}
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter reports by crop">
        {filterButtons.map((btn) => {
          const active = filter === btn.id;
          return (
            <button
              key={btn.id}
              type="button"
              onClick={() => setFilter(btn.id)}
              className={`min-h-[44px] px-4 rounded-full font-label text-label-md transition-colors ${
                active
                  ? 'bg-light-primary text-light-on-primary'
                  : 'bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:border-light-primary'
              }`}
            >
              {btn.label}
            </button>
          );
        })}
      </div>

      {/* Report Cards */}
      {dataLoading ? (
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-10 text-center">
          <p className="font-body text-body-md text-light-on-surface-variant">
            {isAuthenticated
              ? lang === 'hi'
                ? 'आपकी रिपोर्ट्स Supabase से लोड हो रही हैं...'
                : 'Loading your saved reports from Supabase...'
              : lang === 'hi'
                ? 'लोड हो रहा है...'
                : 'Loading...'}
          </p>
        </div>
      ) : filtered.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          {filtered.map((report) => {
            const loc = [report.districtName, report.stateName].filter(Boolean).join(', ');
            const latestFollowUp = report.followUps[report.followUps.length - 1];
            return (
              <article
                key={report.id}
                className="h-full justify-between bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center px-2.5 py-1 bg-light-secondary-container text-light-on-secondary-container rounded-full font-label text-label-sm">
                      {getCropDisplayName(report.cropId, lang, report.cropNameCustom)}
                    </span>
                    <span className="inline-flex items-center px-2.5 py-1 bg-light-surface-container border border-light-outline-variant rounded-full font-label text-label-sm text-light-on-surface-variant">
                      {report.mode === 'demo'
                        ? lang === 'hi'
                          ? 'डेमो रिपोर्ट'
                          : 'Demo'
                        : lang === 'hi'
                          ? 'पूर्ण'
                          : 'Completed'}
                    </span>
                    <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                      {formatDisplayDate(report.createdAt, lang)}
                    </span>
                  </div>

                  <Link
                    to={`/reports/${report.id}`}
                    className="inline-flex items-center justify-center min-h-[44px] px-4 bg-light-surface-container-lowest text-light-primary border border-light-primary rounded font-label text-label-md hover:bg-light-secondary-container transition-colors shrink-0"
                  >
                    {t.viewReport}
                  </Link>
                </div>

                <div className="flex flex-col gap-1">
                  <h2 className="font-headline text-title-lg text-light-on-surface">
                    {report.title[lang]}
                  </h2>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    {loc ? `${loc} • ` : ''}
                    {report.shortSummary[lang]}
                  </p>
                </div>

                <div className="bg-light-surface-container-low border border-light-outline-variant rounded p-4 flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-primary">
                    {lang === 'hi' ? 'फॉलो-अप इतिहास' : 'Follow-up History'}
                  </span>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {latestFollowUp
                      ? `${formatDisplayDate(latestFollowUp.createdAt, lang)}: ${latestFollowUp.message}`
                      : lang === 'hi'
                        ? 'अभी कोई फॉलो-अप नहीं जोड़ा गया। रिपोर्ट खोलकर नया अपडेट जोड़ें।'
                        : 'No follow-up yet. Open this report to add an update.'}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-10 text-center flex flex-col items-center gap-4">
          <span className="w-12 h-12 rounded-full bg-light-surface-container-low text-light-primary inline-flex items-center justify-center">
            <FolderOpen className="w-6 h-6" aria-hidden="true" />
          </span>
          <div className="flex flex-col gap-1 max-w-md">
            <h2 className="font-headline text-title-lg text-light-on-surface">
              {lang === 'hi'
                ? 'इस फसल के लिए कोई रिपोर्ट नहीं मिली'
                : 'No reports found for this crop'}
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {lang === 'hi'
                ? 'पहली रिपोर्ट बनाने के लिए नीचे बटन दबाएं।'
                : 'Click the button below to ask about a crop problem.'}
            </p>
          </div>
          <Link
            to="/ask"
            className="inline-flex items-center justify-center min-h-[52px] px-6 bg-light-primary text-light-on-primary rounded font-label text-label-lg hover:bg-light-primary-container"
          >
            {t.dashAskBtn}
          </Link>
        </section>
      )}
    </div>
  );
};
