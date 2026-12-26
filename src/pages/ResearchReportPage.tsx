import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  ExternalLink,
  HelpCircle,
  MessageSquarePlus,
  Phone,
  PlusCircle,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  KISAN_CALL_CENTER_NUMBER,
  getCropDisplayName,
  getStageDisplayName,
  getSymptomLabel,
} from '../data/catalog';
import { formatDisplayDate } from '../lib/i18n';
import { EvidenceBadge } from '../components/EvidenceBadge';

import type { CropReport } from '../types/agrinext';

export const ResearchReportPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { lang, t, reports, addFollowUp, isAuthenticated, dataLoading, loadSingleReport } = useApp();
  const [fetchedReport, setFetchedReport] = useState<CropReport | null>(null);
  const [loadingSingle, setLoadingSingle] = useState(false);
  const [loadError, setLoadError] = useState('');

  const [followUpText, setFollowUpText] = useState('');
  const [followUpSaving, setFollowUpSaving] = useState(false);
  const [followUpSaved, setFollowUpSaved] = useState(false);
  const [followUpError, setFollowUpError] = useState('');

  const reportFromList = id ? reports.find((r) => r.id === id) : undefined;
  const report = reportFromList ?? (fetchedReport?.id === id ? fetchedReport : undefined);

  useEffect(() => {
    let cancelled = false;
    if (!id || reportFromList) {
      setLoadError('');
      return;
    }
    setLoadingSingle(true);
    setLoadError('');
    loadSingleReport(id)
      .then((res) => {
        if (!cancelled) setFetchedReport(res);
      })
      .catch((err) => {
        if (!cancelled) {
          setLoadError(
            err instanceof Error
              ? err.message
              : lang === 'hi'
                ? 'रिपोर्ट लोड नहीं हो सकी।'
                : 'Could not load this report.',
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingSingle(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id, lang, loadSingleReport, reportFromList]);

  if (!report && (loadingSingle || dataLoading)) {
    return (
      <div className="max-w-[900px] mx-auto px-4 py-12 text-center">
        <p className="font-body text-body-md text-light-on-surface-variant">
          {lang === 'hi' ? 'रिपोर्ट लोड हो रही है...' : 'Loading report...'}
        </p>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="max-w-[900px] mx-auto px-4 py-12 text-center flex flex-col items-center gap-4">
        <h1 className="font-headline text-headline-md text-light-primary">
          {lang === 'hi' ? 'कोई रिपोर्ट नहीं मिली' : 'Report not found'}
        </h1>
        {loadError && (
          <p role="alert" className="font-body text-body-sm text-light-error">
            {loadError}
          </p>
        )}
        <Link
          to="/reports"
          className="inline-flex items-center justify-center min-h-[48px] px-6 bg-light-primary text-light-on-primary rounded font-label"
        >
          {t.backToReports}
        </Link>
      </div>
    );
  }

  const cropLabel = getCropDisplayName(report.cropId, lang, report.cropNameCustom);
  const stageLabel = getStageDisplayName(report.cropStage, lang);
  const locationLabel = [report.villageName, report.districtName, report.stateName]
    .filter(Boolean)
    .join(', ');
  const photoPreviewSrc = report.photoSignedUrl || report.photoDataUrl;
  const hasVerifiedSources = report.sources.some(
    (s) => !s.isDemoReference && Boolean(s.originalUrl),
  );

  const handleFollowUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!followUpText.trim()) return;
    setFollowUpSaving(true);
    setFollowUpError('');
    setFollowUpSaved(false);
    try {
      await addFollowUp(report.id, followUpText);
      setFollowUpText('');
      setFollowUpSaved(true);
      setTimeout(() => setFollowUpSaved(false), 3500);
    } catch (err) {
      setFollowUpError(
        err instanceof Error
          ? err.message
          : lang === 'hi'
            ? 'फॉलो-अप सहेजा नहीं जा सका।'
            : 'Could not save follow-up.',
      );
    } finally {
      setFollowUpSaving(false);
    }
  };

  return (
    <div className="max-w-[1320px] w-full mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
      {/* Top Back Link & Status Notice */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/reports"
          className="inline-flex items-center gap-1.5 font-label text-label-md text-light-primary hover:underline"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>{t.backToReports}</span>
        </Link>
        <span className="inline-flex items-center px-3 py-1 bg-light-surface-container border border-light-outline-variant rounded-full font-label text-label-sm text-light-on-surface-variant">
          {report.mode === 'demo'
            ? lang === 'hi'
              ? `डेमो रिपोर्ट • ${formatDisplayDate(report.createdAt, lang)}`
              : `Demo Report • ${formatDisplayDate(report.createdAt, lang)}`
            : `${formatDisplayDate(report.createdAt, lang)}`}
        </span>
      </div>

      {/* Desktop 2-Column Report Grid matching Stitch 5._research_report */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Main Column */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          {/* 1. Simple Answer / Key Finding */}
          <section
            aria-labelledby="key-finding-heading"
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-light-outline-variant">
              <h1
                id="key-finding-heading"
                className="font-headline text-headline-md text-light-primary"
              >
                {lang === 'hi' ? '1. सरल भाषा में मुख्य बात' : '1. Key Finding in Plain Language'}
              </h1>
              <div className="flex flex-wrap gap-2">
                {report.mode === 'demo' && <EvidenceBadge type="demo" />}
                <EvidenceBadge type="ai_interpretation" />
              </div>
            </div>

            <p className="font-body text-body-lg text-light-on-surface">
              {report.keyFinding[lang]}
            </p>

            {report.keyFindingBullets.length > 0 && (
              <ul className="flex flex-col gap-2 list-disc pl-6 font-body text-body-md text-light-on-surface">
                {report.keyFindingBullets.map((b, i) => (
                  <li key={i}>{b[lang]}</li>
                ))}
              </ul>
            )}
          </section>

          {/* 2. What the Farmer Reported */}
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-3">
            <h2 className="font-headline text-title-lg text-light-primary">
              {lang === 'hi' ? '2. आपकी बताई गई जानकारी' : '2. What You Reported'}
            </h2>

            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center px-3 py-1 bg-light-secondary-container text-light-on-secondary-container rounded-full font-label text-label-sm">
                {lang === 'hi' ? 'फसल' : 'Crop'}: {cropLabel}
              </span>
              <span className="inline-flex items-center px-3 py-1 bg-light-surface-container-low border border-light-outline-variant rounded-full font-label text-label-sm text-light-on-surface">
                {lang === 'hi' ? 'अवस्था' : 'Stage'}: {stageLabel}
              </span>
              {locationLabel && (
                <span className="inline-flex items-center px-3 py-1 bg-light-surface-container-low border border-light-outline-variant rounded-full font-label text-label-sm text-light-on-surface">
                  {lang === 'hi' ? 'स्थान' : 'Location'}: {locationLabel}
                </span>
              )}
            </div>

            <p className="font-title text-title-md text-light-on-surface">
              {report.title[lang]}
            </p>

            {report.symptoms.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {report.symptoms.map((s) => (
                  <span
                    key={s}
                    className="px-2.5 py-1 bg-light-surface-container-low border border-light-outline-variant rounded text-body-sm"
                  >
                    {getSymptomLabel(report.cropId, s, lang)}
                  </span>
                ))}
              </div>
            )}

            {report.customProblem && (
              <p className="font-body text-body-md text-light-on-surface-variant italic">
                &ldquo;{report.customProblem}&rdquo;
              </p>
            )}

            {photoPreviewSrc && (
              <div className="pt-2">
                <img
                  src="/assets/crop-leaf-disease.jpg"
                  alt={lang === 'hi' ? 'फसल के पत्ते पर रोग के लक्षणों की तस्वीर' : 'Close-up photograph of disease symptoms on a crop leaf'}
                  className="max-h-60 rounded border border-light-outline-variant object-cover"
                />
              </div>
            )}
          </section>

          {/* 3. Possible Explanations with Uncertainty */}
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-4">
            <div>
              <h2 className="font-headline text-title-lg text-light-primary">
                {lang === 'hi'
                  ? '3. संभावित कारण (अनिश्चितता सहित)'
                  : '3. Possible Explanations (With Uncertainty)'}
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
                {lang === 'hi'
                  ? 'लक्षणों या फोटो मात्र से किसी एक बीमारी की निश्चित पुष्टि नहीं की जा सकती।'
                  : 'A definite disease diagnosis cannot be made from symptoms or a photo alone.'}
              </p>
            </div>

            <div className="flex flex-col gap-3">
              {report.possibleExplanations.map((item, idx) => (
                <article
                  key={idx}
                  className="p-4 bg-light-surface-container-low border border-light-outline-variant rounded flex flex-col gap-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-title text-title-md text-light-on-surface">
                      {item.label[lang]}
                    </h3>
                    <div className="flex items-center gap-2">
                      <EvidenceBadge type={item.evidenceType} />
                      <span className="px-2 py-0.5 rounded-full bg-light-surface-container border border-light-outline-variant font-label text-label-sm text-light-on-surface-variant">
                        {lang === 'hi'
                          ? item.certainty === 'moderate'
                            ? 'मध्यम संभावना'
                            : 'कम / अपुष्ट संभावना'
                          : `${item.certainty === 'moderate' ? 'Moderate' : 'Low / unconfirmed'} certainty`}
                      </span>
                    </div>
                  </div>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    {item.detail[lang]}
                  </p>
                </article>
              ))}
            </div>
          </section>

          {/* 4. Evidence & Supporting Information */}
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-headline text-title-lg text-light-primary">
                {lang === 'hi' ? '4. प्रमाण और सहायक जानकारी' : '4. Evidence & Supporting Information'}
              </h2>
              <EvidenceBadge type={hasVerifiedSources ? 'source_supported' : 'demo'} />
            </div>

            <ul className="flex flex-col gap-2 list-disc pl-6 font-body text-body-md text-light-on-surface">
              {report.supportedFacts.map((f, i) => (
                <li key={i}>{f[lang]}</li>
              ))}
            </ul>

            <div className="p-3.5 bg-light-surface-container-low border border-light-outline-variant rounded text-body-sm text-light-on-surface-variant">
              {report.sourceAgreementNote[lang]}
            </div>
          </section>

          {/* 5. Sources & References */}
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-light-outline-variant">
              <h2 className="font-headline text-title-lg text-light-primary">
                {lang === 'hi' ? '5. स्रोत और संदर्भ' : '5. Sources & References'}
              </h2>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-success-container text-on-success-container rounded-full font-label text-label-sm">
                {!hasVerifiedSources ? (
                  <>
                    <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                    {lang === 'hi'
                      ? 'स्रोत खोज अभी जुड़ी नहीं (कोई लाइव URL नहीं)'
                      : 'No live sources retrieved yet (no URL)'}
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                    {t.liveBadge}
                  </>
                )}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
              {report.sources.map((src) => (
                <article
                  key={src.id}
                  className="h-full p-4 bg-light-surface-container-low border border-light-outline-variant rounded flex flex-col justify-between gap-3"
                >
                  <div className="flex flex-col gap-1.5">
                    <span className="font-label text-label-sm text-light-primary">
                      {src.publisher}
                    </span>
                    <h3 className="font-title text-title-md text-light-on-surface">
                      {src.title[lang]}
                    </h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {src.excerpt[lang]}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-light-outline-variant flex flex-col gap-1 text-body-sm text-light-on-surface-variant">
                    <div className="flex items-center gap-1.5 font-mono text-mono-sm">
                      <Calendar className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>
                        {lang === 'hi' ? 'प्रकाशन तिथि' : 'Published'}:{' '}
                        {src.publishedDate ?? (lang === 'hi' ? 'डेमो में उपलब्ध नहीं' : 'Not available in demo')}
                      </span>
                    </div>
                    <div className="font-mono text-mono-sm">
                      {lang === 'hi' ? 'प्राप्ति तिथि' : 'Retrieved'}: {src.retrievalDate}
                    </div>
                    {src.originalUrl ? (
                      <a
                        href={src.originalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-label text-label-md text-light-primary hover:underline pt-1"
                      >
                        <span>{lang === 'hi' ? 'मूल स्रोत खोलें' : 'Open original source'}</span>
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    ) : (
                      <span className="font-label text-label-sm text-light-on-surface-variant pt-1">
                        {lang === 'hi'
                          ? 'मूल URL: लाइव रिसर्च प्रोवाइडर जुड़ने पर उपलब्ध'
                          : 'Original URL: Available when live research provider is connected'}
                      </span>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* 6. Safe Next Steps */}
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-3">
            <h2 className="font-headline text-title-lg text-light-primary">
              {lang === 'hi' ? '6. आज आप जो सुरक्षित कदम उठा सकते हैं' : '6. Safe Next Steps'}
            </h2>
            <ol className="flex flex-col gap-2 list-decimal pl-6 font-body text-body-md text-light-on-surface">
              {report.safeNextSteps.map((s, i) => (
                <li key={i}>{s[lang]}</li>
              ))}
            </ol>
          </section>

          {/* 7. Important Precautions */}
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-warning shrink-0" aria-hidden="true" />
              <h2 className="font-headline text-title-lg text-light-on-surface">
                {lang === 'hi' ? '7. महत्वपूर्ण सावधानियां' : '7. Important Precautions'}
              </h2>
            </div>
            <ul className="flex flex-col gap-2 list-disc pl-6 font-body text-body-md text-light-on-surface">
              {report.precautions.map((p, i) => (
                <li key={i}>{p[lang]}</li>
              ))}
            </ul>
          </section>

          {/* 9. Follow-up Form & History */}
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <MessageSquarePlus className="w-5 h-5 text-light-primary shrink-0" aria-hidden="true" />
              <h2 className="font-headline text-title-lg text-light-primary">
                {lang === 'hi' ? '9. फॉलो-अप और अतिरिक्त जानकारी' : '9. Follow-Up History & New Update'}
              </h2>
            </div>

            {report.followUps.length > 0 ? (
              <div className="flex flex-col gap-3">
                {report.followUps.map((fu) => (
                  <div
                    key={fu.id}
                    className="p-4 bg-light-surface-container-low border border-light-outline-variant rounded flex flex-col gap-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-label text-label-sm text-light-primary">
                        {lang === 'hi' ? 'किसान अपडेट' : 'Farmer Update'}
                      </span>
                      <span className="font-mono text-mono-sm text-light-on-surface-variant">
                        {formatDisplayDate(fu.createdAt, lang)}
                      </span>
                    </div>
                    <p className="font-body text-body-md text-light-on-surface">{fu.message}</p>
                    {fu.responseNote && (
                      <p className="font-body text-body-sm text-light-on-surface-variant border-t border-light-outline-variant pt-2">
                        {fu.responseNote[lang]}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="font-body text-body-sm text-light-on-surface-variant">
                {lang === 'hi'
                  ? 'अभी कोई फॉलो-अप नोट नहीं जोड़ा गया है।'
                  : 'No follow-up notes have been added yet.'}
              </p>
            )}

            <form onSubmit={handleFollowUpSubmit} className="flex flex-col gap-3 pt-2">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">
                  {lang === 'hi'
                    ? 'नई जानकारी या फॉलो-अप सवाल लिखें'
                    : 'Add an update or follow-up question'}
                </span>
                <textarea
                  rows={2}
                  value={followUpText}
                  onChange={(e) => setFollowUpText(e.target.value)}
                  placeholder={
                    lang === 'hi'
                      ? 'जैसे: 2 दिन बाद धब्बे निचले पत्तों तक ही सीमित हैं या ऊपर बढ़े हैं?'
                      : 'e.g., After 2 days, are the spots staying on lower leaves or spreading upward?'
                  }
                  className="w-full p-3 bg-light-surface-container-lowest border border-light-outline rounded font-body text-body-md"
                />
              </label>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-h-[20px]">
                  {followUpError && (
                    <span role="alert" className="font-label text-label-sm text-light-error">
                      {followUpError}
                    </span>
                  )}
                  {followUpSaved && !followUpError && (
                    <span className="font-label text-label-sm text-light-primary">
                      {isAuthenticated
                        ? lang === 'hi'
                          ? 'फॉलो-अप Supabase में सुरक्षित हो गया।'
                          : 'Follow-up saved to Supabase.'
                        : lang === 'hi'
                          ? 'फॉलो-अप इस ब्राउज़र में सुरक्षित हो गया।'
                          : 'Follow-up saved in demo mode.'}
                    </span>
                  )}
                </div>
                <button
                  type="submit"
                  disabled={followUpSaving}
                  className="min-h-[46px] px-6 bg-light-primary text-light-on-primary rounded font-label text-label-md hover:bg-light-primary-container disabled:opacity-60 transition-colors"
                >
                  {followUpSaving
                    ? lang === 'hi'
                      ? 'सहेजा जा रहा है...'
                      : 'Saving...'
                    : lang === 'hi'
                      ? 'फॉलो-अप जोड़ें'
                      : 'Add Follow-Up'}
                </button>
              </div>
            </form>
          </section>
        </div>

        {/* Right Sidebar matching Stitch 5._research_report */}
        <aside className="lg:col-span-4 flex flex-col gap-5 lg:sticky lg:top-24">
          {/* Uncertainties Card */}
          <section className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-5 flex flex-col gap-3">
            <div className="flex items-start gap-2">
              <HelpCircle className="w-5 h-5 text-warning shrink-0 mt-0.5" aria-hidden="true" />
              <h2 className="font-headline text-title-lg text-light-on-surface">
                {lang === 'hi'
                  ? 'क्या बात अभी पक्की नहीं है'
                  : 'What Is Still Uncertain'}
              </h2>
            </div>
            <ul className="flex flex-col gap-2 list-disc pl-5 font-body text-body-sm text-light-on-surface-variant">
              {report.uncertainties.map((u, i) => (
                <li key={i}>{u[lang]}</li>
              ))}
            </ul>
          </section>

          {/* 8. When to contact an agricultural expert */}
          <section className="bg-warning-container border border-warning rounded-md p-5 flex flex-col gap-3 text-on-warning-container">
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-6 h-6 shrink-0 mt-0.5" aria-hidden="true" />
              <h2 className="font-headline text-title-lg">
                {lang === 'hi'
                  ? '8. कृषि विशेषज्ञ से सलाह कब लें'
                  : '8. When to Contact an Expert'}
              </h2>
            </div>
            <p className="font-body text-body-md">{report.expertGuidance[lang]}</p>
            <a
              href={`tel:${KISAN_CALL_CENTER_NUMBER}`}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded bg-light-surface-container-lowest border border-warning text-warning font-label text-label-md hover:opacity-90"
            >
              <Phone className="w-4 h-4" aria-hidden="true" />
              <span>
                {t.callCenterLabel}: {KISAN_CALL_CENTER_NUMBER}
              </span>
            </a>
          </section>

          {/* Quick Actions */}
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-3">
            <Link
              to="/ask"
              className="w-full inline-flex items-center justify-center gap-2 min-h-[52px] px-4 bg-light-primary text-light-on-primary rounded font-label text-label-lg hover:bg-light-primary-container transition-colors"
            >
              <PlusCircle className="w-5 h-5" aria-hidden="true" />
              <span>{lang === 'hi' ? 'एक और सवाल पूछें' : 'Ask Another Question'}</span>
            </Link>
            <Link
              to="/reports"
              className="w-full inline-flex items-center justify-center min-h-[52px] px-4 bg-light-surface-container-lowest text-light-primary border border-light-primary rounded font-label text-label-lg hover:bg-light-secondary-container transition-colors"
            >
              {lang === 'hi' ? 'मेरी सभी रिपोर्ट्स देखें' : 'View All Reports'}
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
};
