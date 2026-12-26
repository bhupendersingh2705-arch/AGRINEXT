import React from 'react';
import { Link } from 'react-router-dom';
import {
  BadgeCheck,
  FolderOpen,
  Info,
  MapPin,
  PlusCircle,
  Sprout,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getCropDisplayName, getStageDisplayName } from '../data/catalog';
import { formatDisplayDate } from '../lib/i18n';
import { CropIcon } from '../components/CropIcon';

export const FarmerDashboard: React.FC = () => {
  const { lang, t, profile, reports, isLiveBackend, isAuthenticated, dataLoading } = useApp();
  const recentReports = reports.slice(0, 4);
  const cropName = getCropDisplayName(profile.primaryCrop, lang, profile.customCropName);
  const stageName = getStageDisplayName(profile.cropStage, lang);
  const locationLabel = [profile.villageName, profile.districtName, profile.stateName]
    .filter(Boolean)
    .join(', ');

  return (
    <div className="max-w-[1320px] w-full mx-auto px-4 sm:px-6 py-8 flex flex-col gap-8">
      {/* Welcome + Primary Action — matching Stitch 2._farmer_dashboard */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex flex-col gap-2">
          <span className="inline-flex items-center self-start px-3 py-1 bg-light-secondary-container text-light-on-secondary-container rounded-full font-label text-label-sm">
            {isLiveBackend
              ? lang === 'hi'
                ? 'किसान प्रोफ़ाइल'
                : 'Farmer Profile'
              : isAuthenticated
                ? lang === 'hi'
                  ? 'Supabase खाता जुड़ा है'
                  : 'Supabase Account Connected'
                : t.dashSampleTag}
          </span>
          <h1 className="font-headline text-headline-lg text-light-primary">
            {isAuthenticated && profile.farmerName
              ? lang === 'hi'
                ? `नमस्ते, ${profile.farmerName}`
                : `Namaste, ${profile.farmerName}`
              : t.dashWelcome}
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-prose">
            {dataLoading
              ? lang === 'hi'
                ? 'आपकी जानकारी लोड हो रही है...'
                : 'Loading your saved farm data...'
              : t.dashSub}
          </p>
        </div>

        <div className="shrink-0">
          <Link
            to="/ask"
            className="inline-flex items-center justify-center gap-2 w-full md:w-auto min-h-[56px] px-8 py-4 bg-light-primary text-light-on-primary rounded font-label text-label-lg hover:bg-light-primary-container transition-colors duration-150"
          >
            <PlusCircle className="w-6 h-6" aria-hidden="true" />
            <span>{t.dashAskBtn}</span>
          </Link>
        </div>
      </section>

      {/* Saved Farm Information */}
      <section aria-labelledby="farm-info-heading" className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-4">
          <h2 id="farm-info-heading" className="font-headline text-headline-md text-light-on-surface">
            {t.dashSavedHeading}
          </h2>
          <Link to="/profile" className="font-label text-label-md text-light-primary hover:underline">
            {t.dashEditProfile}
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
          <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex items-start gap-3">
            <CropIcon cropId={profile.primaryCrop} className="w-7 h-7 text-light-primary shrink-0" />
            <div className="flex flex-col gap-0.5">
              <span className="font-label text-label-sm text-light-on-surface-variant">{t.dashCropLbl}</span>
              <span className="font-headline text-title-lg text-light-on-surface">{cropName}</span>
            </div>
          </article>

          <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex items-start gap-3">
            <Sprout className="w-7 h-7 text-light-primary shrink-0" aria-hidden="true" />
            <div className="flex flex-col gap-0.5">
              <span className="font-label text-label-sm text-light-on-surface-variant">{t.dashStageLbl}</span>
              <span className="font-headline text-title-lg text-light-on-surface">{stageName}</span>
            </div>
          </article>

          <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex items-start gap-3">
            <MapPin className="w-7 h-7 text-light-primary shrink-0" aria-hidden="true" />
            <div className="flex flex-col gap-0.5">
              <span className="font-label text-label-sm text-light-on-surface-variant">{t.dashLocLbl}</span>
              <span className="font-headline text-title-lg text-light-on-surface">
                {locationLabel || (lang === 'hi' ? 'जोड़ा नहीं गया' : 'Not set')}
              </span>
            </div>
          </article>

          <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex items-start gap-3">
            <FolderOpen className="w-7 h-7 text-light-primary shrink-0" aria-hidden="true" />
            <div className="flex flex-col gap-0.5">
              <span className="font-label text-label-sm text-light-on-surface-variant">{t.dashReportsLbl}</span>
              <Link to="/reports" className="font-headline text-title-lg text-light-primary hover:underline">
                {reports.length} {t.dashReportsCount}
              </Link>
            </div>
          </article>
        </div>
      </section>

      {/* Recently Researched Problems */}
      <section aria-labelledby="recent-heading" className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-4">
          <h2 id="recent-heading" className="font-headline text-headline-md text-light-on-surface">
            {t.dashRecentHeading}
          </h2>
          <Link to="/reports" className="font-label text-label-md text-light-primary hover:underline">
            {t.dashViewAll}
          </Link>
        </div>

        {recentReports.length === 0 ? (
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-8 text-center flex flex-col items-center gap-3">
            <p className="font-body text-body-md text-light-on-surface-variant">
              {dataLoading
                ? lang === 'hi'
                  ? 'आपकी रिपोर्ट्स लोड हो रही हैं...'
                  : 'Loading your reports...'
                : lang === 'hi'
                  ? 'अभी कोई सहेजी गई रिपोर्ट नहीं है। पहली समस्या पूछने के लिए ऊपर बटन दबाएं।'
                  : 'No saved reports yet. Click "Ask AGRINEXT" above to create your first report.'}
            </p>
          </div>
        ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          {recentReports.map((report) => (
            <article
              key={report.id}
              className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col justify-between gap-4"
            >
              <div className="flex flex-col gap-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center px-2.5 py-1 bg-light-secondary-container text-light-on-secondary-container rounded-full font-label text-label-sm">
                      {getCropDisplayName(report.cropId, lang, report.cropNameCustom)}
                    </span>
                    {report.id === 'demo-tomato-jaipur' && (
                      <span className="inline-flex items-center px-2.5 py-1 bg-info-container text-on-info-container rounded-full font-label text-label-sm">
                        {t.dashPilotBadge}
                      </span>
                    )}
                  </div>
                  <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                    {formatDisplayDate(report.createdAt, lang)}
                  </span>
                </div>

                <h3 className="font-headline text-title-lg text-light-on-surface">
                  {report.title[lang]}
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {report.shortSummary[lang]}
                </p>
              </div>

              <footer className="pt-3 border-t border-light-outline-variant flex items-center justify-between gap-4">
                <span className="font-body text-body-sm text-light-on-surface-variant inline-flex items-center gap-1.5">
                  {report.mode === 'demo' ? (
                    <>
                      <Info className="w-4 h-4 text-light-primary" aria-hidden="true" />
                      <span>
                        {report.sources.length}{' '}
                        {lang === 'hi' ? 'डेमो संदर्भ' : 'demo ref(s)'}
                      </span>
                    </>
                  ) : (
                    <>
                      <BadgeCheck className="w-4 h-4 text-light-primary" aria-hidden="true" />
                      <span>
                        {report.sources.length}{' '}
                        {lang === 'hi' ? 'विश्वसनीय स्रोत' : 'credible source(s)'}
                      </span>
                    </>
                  )}
                </span>
                <Link
                  to={`/reports/${report.id}`}
                  className="inline-flex items-center justify-center min-h-[44px] px-4 py-2 bg-light-surface-container-lowest text-light-primary border border-light-primary rounded font-label text-label-md hover:bg-light-secondary-container transition-colors duration-150"
                >
                  {t.viewReport}
                </Link>
              </footer>
            </article>
          ))}
        </div>
        )}
      </section>
    </div>
  );
};
