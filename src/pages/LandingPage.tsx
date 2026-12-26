import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  FileText,
  Headphones,
  MousePointerClick,
  Search,
  ShieldAlert,
  ShieldCheck,
  MessageSquarePlus,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { KISAN_CALL_CENTER_NUMBER } from '../data/catalog';

export const LandingPage: React.FC = () => {
  const { lang, t } = useApp();

  return (
    <div>
      {/* Hero Section — matching Stitch 1._landing_page */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 py-10 md:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 flex flex-col items-start gap-6">
            <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-light-primary text-balance">
              {t.heroHeading}
            </h1>
            <p className="font-body text-body-lg text-light-on-surface-variant text-pretty max-w-prose">
              {t.heroDesc}
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-1 w-full sm:w-auto">
              <Link
                to="/ask"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[56px] px-8 py-4 bg-light-primary text-light-on-primary rounded font-label text-label-lg hover:bg-light-primary-container transition-colors duration-150"
              >
                <span>{t.heroCtaPrimary}</span>
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </Link>
              <Link
                to="/dashboard"
                className="w-full sm:w-auto inline-flex items-center justify-center min-h-[56px] px-6 py-4 bg-light-surface-container-lowest text-light-primary border border-light-outline-variant rounded font-label text-label-lg hover:bg-light-surface-container-low transition-colors duration-150"
              >
                {t.heroCtaSecondary}
              </Link>
            </div>
          </div>

          {/* Agricultural Hero Image */}
          <div className="lg:col-span-6">
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-2">
              <img
                src="/images/hero-farmer.png"
                alt={t.heroImgAlt}
                className="w-full h-[300px] sm:h-[380px] lg:h-[440px] object-cover rounded"
              />
            </div>
          </div>
        </div>
      </section>

      {/* How AGRINEXT Helps — 3 cards matching Stitch */}
      <section
        id="about-agrinext"
        className="bg-light-surface-container-low border-t border-b border-light-outline-variant"
      >
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-12">
          <div className="mb-8">
            <h2 className="font-headline text-headline-lg text-light-primary mb-1">
              {t.featuresHeading}
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant max-w-prose">
              {t.featuresSub}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-4">
              <div className="w-12 h-12 rounded bg-light-secondary-container text-light-on-secondary-container inline-flex items-center justify-center">
                <MousePointerClick className="w-6 h-6" aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-1.5">
                <h3 className="font-headline text-title-lg text-light-on-surface">{t.f1Title}</h3>
                <p className="font-body text-body-md text-light-on-surface-variant">{t.f1Desc}</p>
              </div>
            </article>

            <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-4">
              <div className="w-12 h-12 rounded bg-light-secondary-container text-light-on-secondary-container inline-flex items-center justify-center">
                <BadgeCheck className="w-6 h-6" aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-1.5">
                <h3 className="font-headline text-title-lg text-light-on-surface">{t.f2Title}</h3>
                <p className="font-body text-body-md text-light-on-surface-variant">{t.f2Desc}</p>
              </div>
            </article>

            <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-4">
              <div className="w-12 h-12 rounded bg-light-secondary-container text-light-on-secondary-container inline-flex items-center justify-center">
                <FileText className="w-6 h-6" aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-1.5">
                <h3 className="font-headline text-title-lg text-light-on-surface">{t.f3Title}</h3>
                <p className="font-body text-body-md text-light-on-surface-variant">{t.f3Desc}</p>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* Simple Research Process Section */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 py-12">
        <div className="mb-8">
          <h2 className="font-headline text-headline-lg text-light-primary mb-1">
            {t.processHeading}
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-prose">
            {t.processSub}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
          {[
            { icon: MessageSquarePlus, title: t.p1Title, desc: t.p1Desc },
            { icon: Search, title: t.p2Title, desc: t.p2Desc },
            { icon: ShieldAlert, title: t.p3Title, desc: t.p3Desc },
            { icon: ShieldCheck, title: t.p4Title, desc: t.p4Desc },
          ].map(({ icon: Icon, title, desc }) => (
            <article
              key={title}
              className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-3"
            >
              <div className="w-10 h-10 rounded bg-light-surface-container-low border border-light-outline-variant text-light-primary inline-flex items-center justify-center">
                <Icon className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="font-headline text-title-md text-light-on-surface">{title}</h3>
              <p className="font-body text-body-sm text-light-on-surface-variant">{desc}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Trust & Source Transparency */}
      <section className="bg-light-surface-container-low border-t border-b border-light-outline-variant">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <h2 className="font-headline text-headline-md text-light-primary mb-2">
              {t.trustHeading}
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">{t.trustSub}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {(lang === 'hi'
              ? ['ICAR संस्थान', 'कृषि विश्वविद्यालय', 'कृषि विज्ञान केंद्र (KVK)', 'मौसम विभाग (IMD)']
              : ['ICAR Institutes', 'Agricultural Universities', 'KVK Centres', 'IMD Weather']
            ).map((org) => (
              <span
                key={org}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-sm text-light-primary"
              >
                <BadgeCheck className="w-4 h-4" aria-hidden="true" />
                {org}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Simple Help Strip — matching Stitch */}
      <section id="help-section" className="max-w-[1320px] mx-auto px-4 sm:px-6 py-10">
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-4">
            <span className="w-12 h-12 rounded-full bg-light-secondary-container text-light-primary inline-flex items-center justify-center shrink-0">
              <Headphones className="w-6 h-6" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-headline text-title-lg text-light-on-surface">{t.helpTitle}</h2>
              <p className="font-body text-body-md text-light-on-surface-variant">{t.helpDesc}</p>
              <a
                href={`tel:${KISAN_CALL_CENTER_NUMBER}`}
                className="inline-block mt-1 font-mono text-mono-sm text-light-primary hover:underline"
              >
                {t.callCenterLabel}: {KISAN_CALL_CENTER_NUMBER}
              </a>
            </div>
          </div>
          <Link
            to="/ask"
            className="inline-flex items-center justify-center min-h-[48px] px-6 py-3 bg-light-surface-container-lowest text-light-primary border border-light-primary rounded font-label text-label-lg hover:bg-light-secondary-container transition-colors duration-150 shrink-0"
          >
            {t.askNow}
          </Link>
        </div>
      </section>
    </div>
  );
};
