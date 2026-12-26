import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Check, ClipboardCheck, Info } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getCropDisplayName } from '../data/catalog';
import type { CropReport } from '../types/agrinext';

export const ResearchInProgressPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { lang, isLiveBackend, reports, loadSingleReport } = useApp();
  const [loadedReport, setLoadedReport] = useState<CropReport | undefined>(() =>
    id ? reports.find((r) => r.id === id) : undefined,
  );
  const [completedStep, setCompletedStep] = useState(1);

  useEffect(() => {
    const match = id ? reports.find((r) => r.id === id) : undefined;
    if (match) {
      setLoadedReport(match);
      return;
    }
    if (id) {
      void loadSingleReport(id)
        .then((res) => {
          if (res) setLoadedReport(res);
        })
        .catch(() => {
          // Keep UI usable without crashing
        });
    }
  }, [id, loadSingleReport, reports]);

  const report = loadedReport;

  useEffect(() => {
    const timers = [
      window.setTimeout(() => setCompletedStep(2), 550),
      window.setTimeout(() => setCompletedStep(3), 1100),
      window.setTimeout(() => setCompletedStep(4), 1650),
    ];
    return () => timers.forEach(window.clearTimeout);
  }, [id]);

  const progressPct = Math.min(100, completedStep * 25);

  const cropLabel = report
    ? getCropDisplayName(report.cropId, lang, report.cropNameCustom)
    : lang === 'hi'
      ? 'आपकी फसल'
      : 'Your crop';
  const locLabel = report
    ? [report.districtName, report.stateName].filter(Boolean).join(', ')
    : '';

  const steps = [
    {
      num: 1,
      title: lang === 'hi' ? 'आपकी समस्या को समझा जा रहा है' : 'Understanding your crop problem',
      desc:
        lang === 'hi'
          ? `फसल (${cropLabel})${locLabel ? `, स्थान (${locLabel})` : ''} और लक्षण व्यवस्थित किए गए।`
          : `Organized crop (${cropLabel})${locLabel ? `, location (${locLabel})` : ''}, and symptoms.`,
    },
    {
      num: 2,
      title:
        lang === 'hi'
          ? 'संबंधित कृषि जानकारी देखी जा रही है'
          : 'Looking for relevant agricultural information',
      desc: isLiveBackend
        ? lang === 'hi'
          ? 'OpenRouter AI प्रारंभिक मार्गदर्शन तैयार कर रहा है (बाहरी वेब शोध अभी जुड़ा नहीं है)।'
          : 'OpenRouter AI prepared preliminary guidance (external web retrieval not connected yet).'
        : lang === 'hi'
          ? 'डेमो मोड: बाहरी रिसर्च प्रोवाइडर जुड़ा नहीं है, इसलिए नमूना जांच मार्गदर्शिका चुनी जा रही है।'
          : 'Demo mode: No external research provider is connected, so safe demo guidance is being loaded.',
    },
    {
      num: 3,
      title: lang === 'hi' ? 'विश्वसनीय स्रोत और सुरक्षा जांच' : 'Checking reliable sources & safety',
      desc: isLiveBackend
        ? lang === 'hi'
          ? 'अनिश्चितता, बिना पुष्टि दवा न छिड़कने की सावधानी और JSON संरचना की जांच की गई।'
          : 'Checked structure, uncertainty notes, and chemical-safety guardrails.'
        : lang === 'hi'
          ? 'अनिश्चितता और "बिना पुष्टि दवा न छिड़कें" की सावधानी जोड़ी जा रही है।'
          : 'Adding uncertainty notes and "no unverified chemical spray" precautions.',
    },
    {
      num: 4,
      title: lang === 'hi' ? 'सरल रिपोर्ट तैयार की जा रही है' : 'Preparing your report',
      desc:
        lang === 'hi'
          ? 'मुख्य बात, सुरक्षित कदम, स्रोत और KVK विशेषज्ञ सहायता एक साथ तैयार।'
          : 'Organizing summary, safe next steps, references, and expert help.',
    },
  ];

  const reportHref = id ? `/reports/${id}` : '/reports';

  return (
    <div className="max-w-[1320px] w-full mx-auto px-4 sm:px-6 py-12 flex-1 flex flex-col justify-center">
      {/* Honest Transparency Banner */}
      <div className="mb-6 bg-info-container border border-info/30 rounded-md p-4 flex items-start gap-3 text-on-info-container">
        <Info className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
        <p className="font-body text-body-sm">
          {isLiveBackend
            ? lang === 'hi'
              ? 'पारदर्शिता सूचना: OpenRouter AI सक्रिय है, लेकिन बाहरी कृषि वेबसाइट खोज अभी जोड़ी नहीं गई है। कोई मनगढ़ंत लिंक या तारीख नहीं दिखाई जाएगी।'
              : 'Transparency notice: OpenRouter AI is active, but external agricultural web retrieval is not connected yet. No fabricated links or dates are generated.'
            : lang === 'hi'
              ? 'पारदर्शिता सूचना: अभी कोई लाइव रिसर्च प्रोवाइडर जुड़ा नहीं है। यह स्क्रीन केवल डेमो रिपोर्ट तैयार होने के चरण दिखा रही है — कोई ऑनलाइन लाइव खोज नहीं हो रही है।'
              : 'Transparency notice: No live research provider is currently connected. This screen only previews how a report is structured in demo mode — no live web research is taking place.'}
        </p>
      </div>

      {/* Exact Stitch 2-Column Progress Card */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <span className="font-label text-label-md text-light-primary">
              {cropLabel}
              {locLabel ? ` • ${locLabel}` : ''}
            </span>
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              {completedStep >= 4
                ? lang === 'hi'
                  ? 'आपकी रिपोर्ट तैयार है'
                  : 'Your report is ready'
                : lang === 'hi'
                  ? 'आपकी रिपोर्ट तैयार की जा रही है'
                  : 'Preparing your crop report'}
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {isLiveBackend
                ? lang === 'hi'
                  ? 'AGRINEXT आधिकारिक कृषि स्रोतों के आधार पर सरल रिपोर्ट बना रहा है।'
                  : 'AGRINEXT is organizing official agricultural information for you.'
                : lang === 'hi'
                  ? 'डेमो मोड में सुरक्षित प्रारंभिक जांच मार्गदर्शिका तैयार की जा रही है।'
                  : 'Loading a clearly labelled demo guidance report.'}
            </p>
          </div>

          <div className="flex flex-col gap-2 bg-light-surface-container-low border border-light-outline-variant rounded-md p-4">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-light-on-surface">
                {lang === 'hi' ? `चरण ${completedStep} / 4` : `Step ${completedStep} / 4`}
              </span>
              <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                {progressPct}%
              </span>
            </div>
            <div
              role="progressbar"
              aria-valuenow={progressPct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Report preparation progress"
              className="w-full h-3 bg-light-surface-container rounded-full overflow-hidden border border-light-outline-variant"
            >
              <div
                className="h-full bg-light-primary rounded-full transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          <div className="pt-4 border-t border-light-outline-variant flex flex-col sm:flex-row lg:flex-col xl:flex-row items-stretch justify-between gap-3">
            <Link
              to="/ask"
              className="inline-flex items-center justify-center min-h-[48px] px-6 py-2.5 bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant rounded font-label text-label-lg hover:bg-light-surface-container-low"
            >
              {lang === 'hi' ? 'प्रश्न बदलें' : 'Edit Question'}
            </Link>
            <Link
              to={reportHref}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-2.5 bg-light-primary text-light-on-primary rounded font-label text-label-lg hover:bg-light-primary-container"
            >
              <span>{lang === 'hi' ? 'तैयार रिपोर्ट देखें' : 'Open Report'}</span>
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <ol className="lg:col-span-7 flex flex-col gap-3">
          {steps.map((s) => {
            const done = s.num < completedStep || completedStep === 4;
            const current = s.num === completedStep && completedStep < 4;
            return (
              <li
                key={s.num}
                className={`flex items-start gap-4 p-4 rounded border transition-colors duration-150 ${
                  current
                    ? 'bg-light-secondary-container/50 border-light-primary'
                    : done
                      ? 'bg-light-surface-container-low border-light-outline-variant'
                      : 'bg-light-surface-container-lowest border-light-outline-variant'
                }`}
              >
                <span
                  className={`w-8 h-8 rounded-full inline-flex items-center justify-center shrink-0 ${
                    done
                      ? 'bg-light-primary text-light-on-primary'
                      : current
                        ? 'bg-light-primary-container text-light-on-primary-container'
                        : 'bg-light-surface-container text-light-on-surface-variant border border-light-outline-variant'
                  }`}
                >
                  {done ? (
                    <Check className="w-4 h-4" aria-hidden="true" />
                  ) : current ? (
                    <ClipboardCheck className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <span className="font-label text-label-sm">{s.num}</span>
                  )}
                </span>
                <div className="flex flex-col gap-1">
                  <span
                    className={`font-title text-title-md ${
                      current ? 'text-light-primary' : 'text-light-on-surface'
                    }`}
                  >
                    {s.title}
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    {s.desc}
                  </span>
                </div>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
};
