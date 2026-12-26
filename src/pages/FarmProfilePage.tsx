import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Check } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CROP_OPTIONS, DISTRICT_OPTIONS, STAGE_OPTIONS } from '../data/catalog';
import { CropIcon } from '../components/CropIcon';
import type { CropId, CropStage } from '../types/agrinext';

export const FarmProfilePage: React.FC = () => {
  const { lang, t, profile, updateProfile, isAuthenticated, dataLoading } = useApp();
  const navigate = useNavigate();

  const [farmerName, setFarmerName] = useState(profile.farmerName || '');
  const [primaryCrop, setPrimaryCrop] = useState<CropId>(profile.primaryCrop);
  const [customCropName, setCustomCropName] = useState(profile.customCropName || '');
  const [cropStage, setCropStage] = useState<CropStage>(profile.cropStage);
  const [stateName, setStateName] = useState(profile.stateName);
  const [districtName, setDistrictName] = useState(profile.districtName);
  const [villageName, setVillageName] = useState(profile.villageName);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    setFarmerName(profile.farmerName || '');
    setPrimaryCrop(profile.primaryCrop);
    setCustomCropName(profile.customCropName || '');
    setCropStage(profile.cropStage);
    setStateName(profile.stateName);
    setDistrictName(profile.districtName);
    setVillageName(profile.villageName);
  }, [profile]);

  const handleDistrictPreset = (districtId: string) => {
    const match = DISTRICT_OPTIONS.find((d) => d.id === districtId);
    if (match) {
      setStateName(match.state.en);
      setDistrictName(match.district.en);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveError('');
    setSavedNotice(false);
    try {
      await updateProfile({
        ...profile,
        farmerName: farmerName.trim(),
        primaryCrop,
        customCropName: primaryCrop === 'other' ? customCropName.trim() : '',
        cropStage,
        stateName: stateName.trim(),
        districtName: districtName.trim(),
        villageName: villageName.trim(),
      });
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 3500);
    } catch (err) {
      setSaveError(
        err instanceof Error
          ? err.message
          : lang === 'hi'
            ? 'जानकारी सहेजी नहीं जा सकी।'
            : 'Could not save farm profile.',
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-[1000px] w-full mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1.5 font-label text-label-md text-light-primary hover:underline"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>{t.backToDash}</span>
        </Link>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 sm:p-8 flex flex-col gap-8"
      >
        <div>
          <h1 className="font-headline text-headline-lg text-light-primary mb-1">
            {lang === 'hi' ? 'खेत प्रोफ़ाइल और फसल चुनें' : 'Farm Profile & Crop Selection'}
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            {lang === 'hi'
              ? 'कोई कठिन या अनिवार्य जानकारी नहीं। केवल अपनी मुख्य फसल, स्थान और (वैकल्पिक) फसल अवस्था चुनें।'
              : 'No complicated fields required. Just pick your main crop, location, and optional crop stage.'}
          </p>
          {dataLoading && (
            <p className="font-body text-body-sm text-light-primary mt-2">
              {lang === 'hi' ? 'प्रोफ़ाइल लोड हो रही है...' : 'Loading saved profile...'}
            </p>
          )}
        </div>

        {/* Optional Farmer Display Name */}
        <label className="flex flex-col gap-1.5 max-w-md">
          <span className="font-label text-label-md text-light-on-surface">
            {lang === 'hi' ? 'आपका नाम (वैकल्पिक)' : 'Your Name (Optional)'}
          </span>
          <input
            type="text"
            value={farmerName}
            onChange={(e) => setFarmerName(e.target.value)}
            placeholder={lang === 'hi' ? 'जैसे: रमेश कुमार' : 'e.g. Ramesh Kumar'}
            className="min-h-[48px] px-4 bg-light-surface-container-lowest border border-light-outline rounded font-body text-body-md"
          />
        </label>

        {/* Crop Cards */}
        <section className="flex flex-col gap-3">
          <h2 className="font-headline text-title-lg text-light-on-surface">
            {lang === 'hi' ? 'मुख्य फसल' : 'Primary Crop'}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4" role="radiogroup" aria-label="Primary crop">
            {CROP_OPTIONS.map((crop) => {
              const selected = primaryCrop === crop.id;
              return (
                <button
                  key={crop.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setPrimaryCrop(crop.id)}
                  className={`min-h-[112px] p-4 rounded-md flex flex-col items-center justify-center gap-2 text-center transition-colors duration-150 ${
                    selected
                      ? 'border-2 border-light-primary bg-light-secondary-container text-light-on-secondary-container'
                      : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-light-primary'
                  }`}
                >
                  <CropIcon cropId={crop.id} />
                  <span className="font-headline text-title-md">{crop.label[lang]}</span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    {crop.sublabel}
                  </span>
                </button>
              );
            })}
          </div>

          {primaryCrop === 'other' && (
            <label className="flex flex-col gap-1.5 mt-2 max-w-md">
              <span className="font-label text-label-md text-light-on-surface">
                {lang === 'hi' ? 'फसल का नाम लिखें (वैकल्पिक)' : 'Crop name (optional)'}
              </span>
              <input
                type="text"
                value={customCropName}
                onChange={(e) => setCustomCropName(e.target.value)}
                placeholder={lang === 'hi' ? 'जैसे: आलू, प्याज, चना' : 'e.g. Potato, Onion, Chickpea'}
                className="min-h-[48px] px-4 bg-light-surface-container-lowest border border-light-outline rounded font-body text-body-md"
              />
            </label>
          )}
        </section>

        {/* Location */}
        <section className="flex flex-col gap-4 pt-6 border-t border-light-outline-variant">
          <div>
            <h2 className="font-headline text-title-lg text-light-on-surface">
              {lang === 'hi' ? 'खेत का स्थान (वैकल्पिक)' : 'Farm Location (Optional)'}
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              {lang === 'hi'
                ? 'नीचे से जल्दी चुनें या अपना राज्य, जिला और गाँव भरें।'
                : 'Pick a quick preset or enter your state, district, and village.'}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {DISTRICT_OPTIONS.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => handleDistrictPreset(d.id)}
                className={`min-h-[40px] px-3 rounded-full border font-label text-label-sm transition-colors duration-150 ${
                  districtName.toLowerCase() === d.district.en.toLowerCase()
                    ? 'bg-light-primary text-light-on-primary border-light-primary'
                    : 'bg-light-surface-container-low text-light-on-surface border-light-outline-variant hover:border-light-primary'
                }`}
              >
                {d.district[lang]}, {d.state[lang]}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">
                {lang === 'hi' ? 'राज्य' : 'State'}
              </span>
              <input
                type="text"
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                placeholder={lang === 'hi' ? 'जैसे: राजस्थान' : 'e.g. Rajasthan'}
                className="min-h-[48px] px-4 bg-light-surface-container-lowest border border-light-outline rounded font-body text-body-md"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">
                {lang === 'hi' ? 'जिला' : 'District'}
              </span>
              <input
                type="text"
                value={districtName}
                onChange={(e) => setDistrictName(e.target.value)}
                placeholder={lang === 'hi' ? 'जैसे: जयपुर' : 'e.g. Jaipur'}
                className="min-h-[48px] px-4 bg-light-surface-container-lowest border border-light-outline rounded font-body text-body-md"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">
                {lang === 'hi' ? 'गाँव (वैकल्पिक)' : 'Village (Optional)'}
              </span>
              <input
                type="text"
                value={villageName}
                onChange={(e) => setVillageName(e.target.value)}
                placeholder={lang === 'hi' ? 'गाँव का नाम' : 'Village name'}
                className="min-h-[48px] px-4 bg-light-surface-container-lowest border border-light-outline rounded font-body text-body-md"
              />
            </label>
          </div>
        </section>

        {/* Optional Crop Stage */}
        <section className="flex flex-col gap-3 pt-6 border-t border-light-outline-variant">
          <h2 className="font-headline text-title-lg text-light-on-surface">
            {lang === 'hi' ? 'फसल की अवस्था (वैकल्पिक)' : 'Crop Stage (Optional)'}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {STAGE_OPTIONS.map((stage) => {
              const selected = cropStage === stage.id;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => setCropStage(stage.id)}
                  className={`min-h-[48px] px-4 py-2 rounded font-label text-label-md text-left transition-colors duration-150 ${
                    selected
                      ? 'border-2 border-light-primary bg-light-secondary-container text-light-on-secondary-container'
                      : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-light-primary'
                  }`}
                >
                  {stage.label[lang]}
                </button>
              );
            })}
          </div>
        </section>

        {/* Save Bar */}
        <div className="pt-4 border-t border-light-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-h-[24px]">
            {saveError && (
              <span role="alert" className="font-label text-label-md text-light-error">
                {saveError}
              </span>
            )}
            {savedNotice && !saveError && (
              <span className="inline-flex items-center gap-1.5 text-light-primary font-label text-label-md">
                <Check className="w-4 h-4" />
                {isAuthenticated
                  ? lang === 'hi'
                    ? 'Supabase खाते में जानकारी सुरक्षित हो गई'
                    : 'Saved to your Supabase account'
                  : lang === 'hi'
                    ? 'डेमो जानकारी इस ब्राउज़र में सुरक्षित हो गई'
                    : 'Saved locally in demo mode'}
              </span>
            )}
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={() => navigate('/ask')}
              className="min-h-[52px] px-6 bg-light-surface-container-lowest text-light-primary border border-light-primary rounded font-label text-label-lg hover:bg-light-secondary-container transition-colors duration-150"
            >
              {lang === 'hi' ? 'समस्या पूछने जाएं' : 'Ask AGRINEXT'}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="min-h-[52px] px-8 bg-light-primary text-light-on-primary rounded font-label text-label-lg hover:bg-light-primary-container disabled:opacity-60 transition-colors duration-150"
            >
              {saving
                ? lang === 'hi'
                  ? 'सहेजा जा रहा है...'
                  : 'Saving...'
                : t.saveBtn}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
