import React, { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Camera,
  HelpCircle,
  Image as ImageIcon,
  Info,
  MapPin,
  Mic,
  MicOff,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CROP_OPTIONS, DISTRICT_OPTIONS, STAGE_OPTIONS, getCropOption } from '../data/catalog';
import { CropIcon, SymptomIcon } from '../components/CropIcon';
import type { CropId, CropStage } from '../types/agrinext';

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: { results: ArrayLike<{ 0: { transcript: string } }> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstance;

export const AskAgrinextPage: React.FC = () => {
  const { lang, t, profile, submitQuery } = useApp();
  const navigate = useNavigate();
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [cropId, setCropId] = useState<CropId>(profile.primaryCrop || 'tomato');
  const [cropNameCustom, setCropNameCustom] = useState(profile.customCropName || '');
  const [cropStage, setCropStage] = useState<CropStage>(profile.cropStage || 'flowering');
  const [symptoms, setSymptoms] = useState<string[]>(['spots']);
  const [customProblem, setCustomProblem] = useState('');
  const [inputMethod, setInputMethod] = useState<'tap' | 'text' | 'voice'>('tap');

  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>(undefined);
  const [photoFileName, setPhotoFileName] = useState<string | undefined>(undefined);
  const [photoFile, setPhotoFile] = useState<File | undefined>(undefined);

  const [locMode, setLocMode] = useState<'saved' | 'manual' | 'skip'>('saved');
  const [stateName, setStateName] = useState(profile.stateName || 'Rajasthan');
  const [districtName, setDistrictName] = useState(profile.districtName || 'Jaipur');
  const [villageName, setVillageName] = useState(profile.villageName || '');

  const [listening, setListening] = useState(false);
  const [voiceMessage, setVoiceMessage] = useState('');
  const [validationError, setValidationError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const selectedCrop = getCropOption(cropId);

  const applyPilotScenario = () => {
    setCropId('tomato');
    setCropNameCustom('');
    setCropStage('flowering');
    setSymptoms(['spots']);
    setCustomProblem(
      lang === 'hi'
        ? 'फूल आने के समय टमाटर के पत्तों पर असामान्य धब्बे दिख रहे हैं।'
        : 'Unusual spots on tomato leaves during flowering stage.',
    );
    setStateName('Rajasthan');
    setDistrictName('Jaipur');
    setVillageName('');
    setLocMode('manual');
    setInputMethod('tap');
    setValidationError('');
  };

  const toggleSymptom = (id: string) => {
    setValidationError('');
    setSymptoms((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleCropChange = (nextCrop: CropId) => {
    setCropId(nextCrop);
    setSymptoms([]);
    setValidationError('');
  };

  const handleVoiceToggle = () => {
    const win = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      setVoiceMessage(
        lang === 'hi'
          ? 'इस ब्राउज़र में आवाज से लिखने की सुविधा उपलब्ध नहीं है। कृपया नीचे बॉक्स में लिखें या लक्षण बटन चुनें।'
          : 'Voice input is not supported in this browser. Please type in the box below or tap symptom buttons.',
      );
      return;
    }

    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    try {
      const recognition = new SpeechRec();
      recognition.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript || '';
        if (transcript) {
          setCustomProblem((prev) => (prev ? `${prev} ${transcript}` : transcript));
          setInputMethod('voice');
          setVoiceMessage(
            lang === 'hi' ? 'आपकी आवाज टेक्स्ट में जुड़ गई।' : 'Your voice input was added below.',
          );
        }
      };
      recognition.onerror = () => {
        setListening(false);
        setVoiceMessage(
          lang === 'hi'
            ? 'माइक से आवाज नहीं मिल सकी। कृपया नीचे लिखकर बताएं।'
            : 'Could not capture microphone audio. Please type your problem below.',
        );
      };
      recognition.onend = () => {
        setListening(false);
      };
      recognitionRef.current = recognition;
      setListening(true);
      setVoiceMessage(lang === 'hi' ? 'सुन रहा है... बोलिए।' : 'Listening... speak now.');
      recognition.start();
    } catch {
      setListening(false);
      setVoiceMessage(
        lang === 'hi'
          ? 'माइक शुरू नहीं हो सका। कृपया नीचे लिखकर बताएं।'
          : 'Unable to start microphone. Please type your problem below.',
      );
    }
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setValidationError(
        lang === 'hi' ? 'कृपया केवल फोटो फ़ाइल चुनें।' : 'Please select an image file only.',
      );
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setValidationError(
        lang === 'hi' ? 'कृपया 5MB से छोटी फोटो चुनें।' : 'Please choose an image smaller than 5MB.',
      );
      return;
    }
    setValidationError('');
    setPhotoFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      setPhotoDataUrl(typeof reader.result === 'string' ? reader.result : undefined);
      setPhotoFileName(file.name);
    };
    reader.readAsDataURL(file);
  };

  const handleStepNext = (nextStep: 2 | 3 | 4) => {
    if (step === 2 && symptoms.length === 0 && !customProblem.trim()) {
      setValidationError(
        lang === 'hi'
          ? 'कृपया कम से कम एक लक्षण चुनें या समस्या लिखें।'
          : 'Please select at least one symptom or describe the problem.',
      );
      return;
    }
    setValidationError('');
    setStep(nextStep);
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    setValidationError('');
    try {
      const finalState =
        locMode === 'saved'
          ? profile.stateName
          : locMode === 'skip'
            ? ''
            : stateName;
      const finalDistrict =
        locMode === 'saved'
          ? profile.districtName
          : locMode === 'skip'
            ? ''
            : districtName;
      const finalVillage =
        locMode === 'saved'
          ? profile.villageName
          : locMode === 'skip'
            ? ''
            : villageName;

      const { report } = await submitQuery({
        cropId,
        cropNameCustom: cropId === 'other' ? cropNameCustom : undefined,
        cropStage,
        symptoms,
        customProblem,
        photoDataUrl,
        photoFileName,
        photoFile,
        stateName: finalState,
        districtName: finalDistrict,
        villageName: finalVillage,
        inputMethod: inputMethod === 'voice' ? 'voice' : customProblem.trim() ? 'text' : 'tap',
      });
      navigate(`/research/${report.id}`);
    } catch (err) {
      setValidationError(
        err instanceof Error
          ? err.message
          : lang === 'hi'
            ? 'रिपोर्ट सहेजी नहीं जा सकी। कृपया दोबारा प्रयास करें।'
            : 'Could not save your query. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const asideSteps = [
    { num: 1, title: lang === 'hi' ? 'फसल चुनें' : 'Select Crop' },
    { num: 2, title: lang === 'hi' ? 'समस्या चुनें' : 'Describe Problem' },
    { num: 3, title: lang === 'hi' ? 'फोटो जोड़ें (वैकल्पिक)' : 'Add Photo (Optional)' },
    { num: 4, title: lang === 'hi' ? 'स्थान चुनें (वैकल्पिक)' : 'Location (Optional)' },
  ] as const;

  return (
    <div className="max-w-[1320px] w-full mx-auto px-4 sm:px-6 py-8">
      {/* Top Bar */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1.5 font-label text-label-md text-light-primary hover:underline"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>{t.backToDash}</span>
        </Link>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={applyPilotScenario}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3 bg-info-container text-on-info-container rounded-full font-label text-label-sm hover:opacity-90 transition-opacity"
          >
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {lang === 'hi'
                ? 'पायलट उदाहरण भरें (टमाटर, जयपुर)'
                : 'Load Pilot Example (Tomato, Jaipur)'}
            </span>
          </button>

          <span className="inline-flex items-center px-3 py-1 bg-light-secondary-container text-light-on-secondary-container rounded-full font-label text-label-md">
            {lang === 'hi' ? `कदम ${step} / 4` : `Step ${step} / 4`}
          </span>
        </div>
      </div>

      {/* 4-bar Progress Indicator matching Stitch */}
      <div className="grid grid-cols-4 gap-2 mb-8" aria-hidden="true">
        {[1, 2, 3, 4].map((n) => (
          <div
            key={n}
            className={`h-2 rounded-full transition-colors duration-150 ${
              n <= step ? 'bg-light-primary' : 'bg-light-outline-variant'
            }`}
          />
        ))}
      </div>

      {/* Desktop 2-Column Layout matching Stitch 3._ask_agrinext */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Sidebar Overview */}
        <aside className="hidden lg:flex lg:col-span-4 flex-col gap-4">
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-4">
            <h2 className="font-headline text-title-lg text-light-primary">
              {lang === 'hi' ? '4 आसान कदम' : '4 Simple Steps'}
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              {lang === 'hi'
                ? 'कोई कठिन फॉर्म नहीं। आप किसी भी वैकल्पिक कदम को छोड़ सकते हैं।'
                : 'No complicated forms. You can skip optional steps.'}
            </p>
            <ol className="flex flex-col gap-2 pt-1">
              {asideSteps.map((s) => {
                const active = s.num === step;
                const done = s.num < step;
                return (
                  <li key={s.num}>
                    <button
                      type="button"
                      onClick={() => {
                        if (s.num <= step) setStep(s.num);
                      }}
                      className={`w-full flex items-center gap-3 p-2.5 rounded text-left transition-colors ${
                        active ? 'bg-light-secondary-container/70' : 'bg-light-surface-container-low'
                      }`}
                    >
                      <span
                        className={`w-7 h-7 rounded-full inline-flex items-center justify-center font-label text-label-sm shrink-0 ${
                          active || done
                            ? 'bg-light-primary text-light-on-primary'
                            : 'bg-light-secondary-container text-light-on-secondary-container'
                        }`}
                      >
                        {s.num}
                      </span>
                      <span
                        className={`font-label text-label-md ${
                          active ? 'text-light-primary' : 'text-light-on-surface'
                        }`}
                      >
                        {s.title}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>

          <div className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-4 flex items-start gap-2.5">
            <Info className="w-5 h-5 text-light-primary shrink-0 mt-0.5" aria-hidden="true" />
            <p className="font-body text-body-sm text-light-on-surface-variant">
              {lang === 'hi'
                ? 'मिट्टी के प्रकार, खेत के आकार या खाद के इतिहास की जरूरत नहीं है। केवल फसल और लक्षण काफी हैं।'
                : 'No soil type, land size, or fertilizer history required. Crop and symptom are enough to start.'}
            </p>
          </div>
        </aside>

        {/* Main Wizard Card */}
        <section className="lg:col-span-8 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 sm:p-8">
          {/* STEP 1: Crop Selection */}
          {step === 1 && (
            <div className="flex flex-col gap-6">
              <div>
                <h1 className="font-headline text-headline-lg text-light-primary mb-1">
                  {lang === 'hi' ? 'आप कौन सी फसल उगा रहे हैं?' : 'Which crop are you growing?'}
                </h1>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {lang === 'hi'
                    ? 'नीचे से अपनी फसल चुनें। कुछ भी टाइप करने की जरूरत नहीं है।'
                    : 'Tap your crop below. No typing needed.'}
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4" role="radiogroup" aria-label="Crop selection">
                {CROP_OPTIONS.map((crop) => {
                  const selected = cropId === crop.id;
                  return (
                    <button
                      key={crop.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => handleCropChange(crop.id)}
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

              {cropId === 'other' && (
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface">
                    {lang === 'hi' ? 'फसल का नाम लिखें (वैकल्पिक)' : 'Enter crop name (optional)'}
                  </span>
                  <input
                    type="text"
                    value={cropNameCustom}
                    onChange={(e) => setCropNameCustom(e.target.value)}
                    placeholder={lang === 'hi' ? 'जैसे: आलू, प्याज, मिर्च' : 'e.g. Potato, Onion, Chilli'}
                    className="min-h-[48px] px-4 bg-light-surface-container-lowest border border-light-outline rounded font-body text-body-md"
                  />
                </label>
              )}

              <button
                type="button"
                onClick={() => handleCropChange('unknown')}
                className={`w-full min-h-[48px] px-4 py-2 rounded border font-label text-label-md inline-flex items-center justify-center gap-2 transition-colors ${
                  cropId === 'unknown'
                    ? 'border-2 border-light-primary bg-light-secondary-container text-light-on-secondary-container'
                    : 'border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant hover:border-light-primary'
                }`}
              >
                <HelpCircle className="w-5 h-5" aria-hidden="true" />
                <span>{lang === 'hi' ? 'मुझे फसल का नाम नहीं पता' : "I don't know the crop name"}</span>
              </button>

              {/* Optional Crop Stage */}
              <div className="pt-2 border-t border-light-outline-variant flex flex-col gap-2">
                <label className="flex flex-col gap-1.5 max-w-sm">
                  <span className="font-label text-label-md text-light-on-surface">
                    {lang === 'hi' ? 'फसल की अवस्था (वैकल्पिक)' : 'Crop stage (optional)'}
                  </span>
                  <select
                    value={cropStage}
                    onChange={(e) => setCropStage(e.target.value as CropStage)}
                    className="min-h-[48px] px-3 bg-light-surface-container-lowest border border-light-outline rounded font-body text-body-md text-light-on-surface"
                  >
                    {STAGE_OPTIONS.map((stage) => (
                      <option key={stage.id} value={stage.id}>
                        {stage.label[lang]}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => handleStepNext(2)}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[52px] px-8 py-3 bg-light-primary text-light-on-primary rounded font-label text-label-lg hover:bg-light-primary-container transition-colors"
                >
                  <span>{t.continueBtn}</span>
                  <ArrowRight className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: Symptoms + Optional Voice / Text */}
          {step === 2 && (
            <div className="flex flex-col gap-6">
              <div>
                <h1 className="font-headline text-headline-lg text-light-primary mb-1">
                  {lang === 'hi' ? 'फसल में क्या समस्या दिख रही है?' : 'What problem do you see?'}
                </h1>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {lang === 'hi'
                    ? `${selectedCrop.label.hi} के लिए आम लक्षण चुनें। आप एक से अधिक विकल्प चुन सकते हैं या बोलकर/लिखकर बता सकते हैं।`
                    : `Select one or more symptoms for ${selectedCrop.label.en}, or describe it using voice or text.`}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="group" aria-label="Symptom options">
                {selectedCrop.commonSymptoms.map((sym) => {
                  const selected = symptoms.includes(sym.id);
                  return (
                    <button
                      key={sym.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleSymptom(sym.id)}
                      className={`min-h-[64px] p-4 rounded-md flex items-center gap-3 text-left transition-colors duration-150 ${
                        selected
                          ? 'border-2 border-light-primary bg-light-secondary-container text-light-on-secondary-container'
                          : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-light-primary'
                      }`}
                    >
                      <SymptomIcon icon={sym.icon} />
                      <span className="font-title text-title-md">{sym.label[lang]}</span>
                    </button>
                  );
                })}
              </div>

              {/* Optional Voice + Text */}
              <div className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-4 flex flex-col gap-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <span className="font-label text-label-md text-light-on-surface">
                    {lang === 'hi' ? 'अतिरिक्त जानकारी (वैकल्पिक)' : 'Additional description (optional)'}
                  </span>
                  <button
                    type="button"
                    onClick={handleVoiceToggle}
                    className={`inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded border font-label text-label-md transition-colors ${
                      listening
                        ? 'bg-light-error-container border-light-error text-light-on-error-container'
                        : 'bg-light-surface-container-lowest border-light-primary text-light-primary hover:bg-light-secondary-container'
                    }`}
                  >
                    {listening ? (
                      <MicOff className="w-5 h-5" aria-hidden="true" />
                    ) : (
                      <Mic className="w-5 h-5" aria-hidden="true" />
                    )}
                    <span>
                      {listening
                        ? lang === 'hi'
                          ? 'रोकें'
                          : 'Stop'
                        : lang === 'hi'
                          ? 'बोलकर बताएं'
                          : 'Speak'}
                    </span>
                  </button>
                </div>

                {voiceMessage && (
                  <p role="status" className="font-body text-body-sm text-light-primary">
                    {voiceMessage}
                  </p>
                )}

                <textarea
                  rows={3}
                  value={customProblem}
                  onChange={(e) => {
                    setCustomProblem(e.target.value);
                    if (e.target.value.trim()) setValidationError('');
                  }}
                  placeholder={
                    lang === 'hi'
                      ? 'उदाहरण: फूल आने के समय पत्तों पर असामान्य धब्बे दिख रहे हैं (लिखना जरूरी नहीं है)'
                      : 'Example: Unusual spots appearing on lower leaves during flowering (optional)'
                  }
                  className="w-full p-3 bg-light-surface-container-lowest border border-light-outline rounded font-body text-body-md text-light-on-surface"
                />
              </div>

              {validationError && (
                <p role="alert" className="font-label text-label-md text-light-error">
                  {validationError}
                </p>
              )}

              <div className="pt-2 flex flex-col-reverse sm:flex-row items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 min-h-[52px] px-6 bg-light-surface-container-lowest text-light-primary border border-light-outline-variant rounded font-label text-label-lg hover:bg-light-surface-container-low"
                >
                  <ArrowLeft className="w-5 h-5" aria-hidden="true" />
                  <span>{t.backBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleStepNext(3)}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[52px] px-8 bg-light-primary text-light-on-primary rounded font-label text-label-lg hover:bg-light-primary-container"
                >
                  <span>{t.continueBtn}</span>
                  <ArrowRight className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Optional Photo Upload with Preview */}
          {step === 3 && (
            <div className="flex flex-col gap-6">
              <div>
                <h1 className="font-headline text-headline-lg text-light-primary mb-1">
                  {lang === 'hi' ? 'फसल की फोटो जोड़ें (वैकल्पिक)' : 'Add a crop photo (optional)'}
                </h1>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {lang === 'hi'
                    ? 'यदि संभव हो तो प्रभावित पत्ते या पौधे की साफ फोटो जोड़ें। आप इस कदम को छोड़ भी सकते हैं।'
                    : 'If available, attach a clear daylight photo of affected leaves. You may also skip this step.'}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="min-h-[124px] p-6 rounded-md border border-light-outline-variant bg-light-surface-container-low hover:border-light-primary cursor-pointer flex flex-col items-center justify-center gap-2 text-center transition-colors">
                  <Camera className="w-8 h-8 text-light-primary" aria-hidden="true" />
                  <span className="font-headline text-title-md text-light-on-surface">
                    {lang === 'hi' ? 'कैमरे से फोटो लें' : 'Take Photo'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    className="sr-only"
                    onChange={handlePhotoChange}
                  />
                </label>

                <label className="min-h-[124px] p-6 rounded-md border border-light-outline-variant bg-light-surface-container-low hover:border-light-primary cursor-pointer flex flex-col items-center justify-center gap-2 text-center transition-colors">
                  <ImageIcon className="w-8 h-8 text-light-primary" aria-hidden="true" />
                  <span className="font-headline text-title-md text-light-on-surface">
                    {lang === 'hi' ? 'फोन या कंप्यूटर से चुनें' : 'Choose from Device'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={handlePhotoChange}
                  />
                </label>
              </div>

              {photoDataUrl && (
                <div className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-4 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <img
                    src="/assets/crop-leaf-photo.jpg"
                    alt="Close-up daylight photograph of healthy and spotted crop leaves in a farm field"
                    className="w-32 h-24 object-cover rounded border border-light-outline-variant shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-label text-label-md text-light-on-surface truncate">
                      {photoFileName || (lang === 'hi' ? 'फोटो जोड़ी गई' : 'Photo attached')}
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {lang === 'hi'
                        ? 'ध्यान दें: केवल फोटो से बीमारी की निश्चित पुष्टि नहीं की जाती।'
                        : 'Note: A photo alone cannot confirm a definite crop disease diagnosis.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setPhotoDataUrl(undefined);
                      setPhotoFileName(undefined);
                      setPhotoFile(undefined);
                    }}
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-error font-label text-label-sm hover:bg-light-error-container"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                    <span>{lang === 'hi' ? 'हटाएं' : 'Remove'}</span>
                  </button>
                </div>
              )}

              {validationError && (
                <p role="alert" className="font-label text-label-md text-light-error">
                  {validationError}
                </p>
              )}

              <div className="pt-2 flex flex-col-reverse sm:flex-row items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 min-h-[52px] px-6 bg-light-surface-container-lowest text-light-primary border border-light-outline-variant rounded font-label text-label-lg hover:bg-light-surface-container-low"
                >
                  <ArrowLeft className="w-5 h-5" aria-hidden="true" />
                  <span>{t.backBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleStepNext(4)}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[52px] px-8 bg-light-primary text-light-on-primary rounded font-label text-label-lg hover:bg-light-primary-container"
                >
                  <span>{t.continueBtn}</span>
                  <ArrowRight className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: Location */}
          {step === 4 && (
            <div className="flex flex-col gap-6">
              <div>
                <h1 className="font-headline text-headline-lg text-light-primary mb-1">
                  {lang === 'hi'
                    ? 'अपने खेत का स्थान चुनें (वैकल्पिक)'
                    : 'Choose your farm location (optional)'}
                </h1>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {lang === 'hi'
                    ? 'सही स्थानीय कृषि केंद्र (KVK) दिखाने के लिए स्थान मदद करता है।'
                    : 'Location helps show your relevant local Krishi Vigyan Kendra (KVK).'}
                </p>
              </div>

              <div className="flex flex-col gap-3">
                <button
                  type="button"
                  onClick={() => setLocMode('saved')}
                  className={`min-h-[64px] p-4 rounded-md flex items-center gap-3 text-left transition-colors ${
                    locMode === 'saved'
                      ? 'border-2 border-light-primary bg-light-secondary-container text-light-on-secondary-container'
                      : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-light-primary'
                  }`}
                >
                  <Bookmark className="w-6 h-6 text-light-primary shrink-0" aria-hidden="true" />
                  <div>
                    <span className="block font-title text-title-md">
                      {lang === 'hi'
                        ? 'मेरा सहेजा हुआ खेत का स्थान उपयोग करें'
                        : 'Use my saved farm location'}
                    </span>
                    <span className="block font-body text-body-sm text-light-on-surface-variant">
                      {[profile.villageName, profile.districtName, profile.stateName]
                        .filter(Boolean)
                        .join(', ') || (lang === 'hi' ? 'जयपुर, राजस्थान' : 'Jaipur, Rajasthan')}
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setLocMode('manual')}
                  className={`min-h-[64px] p-4 rounded-md flex items-center gap-3 text-left transition-colors ${
                    locMode === 'manual'
                      ? 'border-2 border-light-primary bg-light-secondary-container text-light-on-secondary-container'
                      : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-light-primary'
                  }`}
                >
                  <MapPin className="w-6 h-6 text-light-primary shrink-0" aria-hidden="true" />
                  <span className="font-title text-title-md">
                    {lang === 'hi' ? 'राज्य, जिला या गाँव चुनें' : 'Select state, district or village'}
                  </span>
                </button>

                {locMode === 'manual' && (
                  <div className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-4 flex flex-col gap-4">
                    <div className="flex flex-wrap gap-2">
                      {DISTRICT_OPTIONS.map((d) => (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() => {
                            setStateName(d.state.en);
                            setDistrictName(d.district.en);
                          }}
                          className={`min-h-[36px] px-3 rounded-full border font-label text-label-sm ${
                            districtName.toLowerCase() === d.district.en.toLowerCase()
                              ? 'bg-light-primary text-light-on-primary border-light-primary'
                              : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant'
                          }`}
                        >
                          {d.district[lang]}, {d.state[lang]}
                        </button>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <label className="flex flex-col gap-1">
                        <span className="font-label text-label-sm text-light-on-surface">
                          {lang === 'hi' ? 'राज्य' : 'State'}
                        </span>
                        <input
                          type="text"
                          value={stateName}
                          onChange={(e) => setStateName(e.target.value)}
                          className="min-h-[44px] px-3 bg-light-surface-container-lowest border border-light-outline rounded font-body text-body-md"
                        />
                      </label>
                      <label className="flex flex-col gap-1">
                        <span className="font-label text-label-sm text-light-on-surface">
                          {lang === 'hi' ? 'जिला' : 'District'}
                        </span>
                        <input
                          type="text"
                          value={districtName}
                          onChange={(e) => setDistrictName(e.target.value)}
                          className="min-h-[44px] px-3 bg-light-surface-container-lowest border border-light-outline rounded font-body text-body-md"
                        />
                      </label>
                      <label className="flex flex-col gap-1">
                        <span className="font-label text-label-sm text-light-on-surface">
                          {lang === 'hi' ? 'गाँव (वैकल्पिक)' : 'Village (Optional)'}
                        </span>
                        <input
                          type="text"
                          value={villageName}
                          onChange={(e) => setVillageName(e.target.value)}
                          className="min-h-[44px] px-3 bg-light-surface-container-lowest border border-light-outline rounded font-body text-body-md"
                        />
                      </label>
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setLocMode('skip')}
                  className={`min-h-[52px] p-4 rounded-md flex items-center gap-3 text-left transition-colors ${
                    locMode === 'skip'
                      ? 'border-2 border-light-primary bg-light-secondary-container text-light-on-secondary-container'
                      : 'border border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant hover:border-light-primary'
                  }`}
                >
                  <HelpCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span className="font-label text-label-md">
                    {lang === 'hi' ? 'मुझे नहीं पता / अभी छोड़ें' : "Skip for now / I'm not sure"}
                  </span>
                </button>
              </div>

              {validationError && (
                <p
                  role="alert"
                  className="p-3 rounded bg-light-error-container text-light-on-error-container font-body text-body-sm"
                >
                  {validationError}
                </p>
              )}

              <div className="pt-2 flex flex-col-reverse sm:flex-row items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 min-h-[52px] px-6 bg-light-surface-container-lowest text-light-primary border border-light-outline-variant rounded font-label text-label-lg hover:bg-light-surface-container-low"
                >
                  <ArrowLeft className="w-5 h-5" aria-hidden="true" />
                  <span>{t.backBtn}</span>
                </button>

                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleSubmit}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[56px] px-8 bg-light-primary text-light-on-primary rounded font-label text-label-lg hover:bg-light-primary-container disabled:opacity-60 transition-colors"
                >
                  <Search className="w-5 h-5" aria-hidden="true" />
                  <span>
                    {submitting
                      ? lang === 'hi'
                        ? 'तैयार किया जा रहा है...'
                        : 'Preparing...'
                      : lang === 'hi'
                        ? 'जानकारी खोजें'
                        : 'Find Information'}
                  </span>
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
