import type { CropOption, DistrictOption, FarmProfile, StageOption } from '../types/agrinext';

export const KISAN_CALL_CENTER_NUMBER = '1800-180-1551';

export const DEFAULT_FARM_PROFILE: FarmProfile = {
  farmerName: 'किसान साथी / Demo Farmer',
  primaryCrop: 'tomato',
  cropStage: 'flowering',
  stateName: 'Rajasthan',
  districtName: 'Jaipur',
  villageName: '',
  isDemoProfile: true,
};

export const STAGE_OPTIONS: StageOption[] = [
  { id: 'seedling', label: { hi: 'नर्सरी / छोटा पौधा', en: 'Seedling / Young Plant' } },
  { id: 'vegetative', label: { hi: 'बढ़वार अवस्था', en: 'Vegetative Growth' } },
  { id: 'flowering', label: { hi: 'फूल आने की अवस्था', en: 'Flowering Stage' } },
  { id: 'fruiting', label: { hi: 'फल / दाना बनना', en: 'Fruiting / Grain Filling' } },
  { id: 'maturity', label: { hi: 'कटाई के करीब', en: 'Near Maturity / Harvest' } },
  { id: 'unknown', label: { hi: 'अभी पता नहीं', en: 'Not sure' } },
];

export const DISTRICT_OPTIONS: DistrictOption[] = [
  {
    id: 'jaipur-rj',
    state: { hi: 'राजस्थान', en: 'Rajasthan' },
    district: { hi: 'जयपुर', en: 'Jaipur' },
    kvkName: { hi: 'KVK जयपुर (चोमू / SKNAU)', en: 'KVK Jaipur (Chomu / SKNAU)' },
  },
  {
    id: 'ludhiana-pb',
    state: { hi: 'पंजाब', en: 'Punjab' },
    district: { hi: 'लुधियाना', en: 'Ludhiana' },
    kvkName: { hi: 'KVK लुधियाना (PAU)', en: 'KVK Ludhiana (PAU)' },
  },
  {
    id: 'karnal-hr',
    state: { hi: 'हरियाणा', en: 'Haryana' },
    district: { hi: 'करनाल', en: 'Karnal' },
    kvkName: { hi: 'KVK करनाल (ICAR-NDRI)', en: 'KVK Karnal (ICAR-NDRI)' },
  },
  {
    id: 'meerut-up',
    state: { hi: 'उत्तर प्रदेश', en: 'Uttar Pradesh' },
    district: { hi: 'मेरठ', en: 'Meerut' },
    kvkName: { hi: 'KVK मेरठ', en: 'KVK Meerut' },
  },
  {
    id: 'indore-mp',
    state: { hi: 'मध्य प्रदेश', en: 'Madhya Pradesh' },
    district: { hi: 'इंदौर', en: 'Indore' },
    kvkName: { hi: 'KVK इंदौर', en: 'KVK Indore' },
  },
  {
    id: 'nashik-mh',
    state: { hi: 'महाराष्ट्र', en: 'Maharashtra' },
    district: { hi: 'नाशिक', en: 'Nashik' },
    kvkName: { hi: 'KVK नाशिक', en: 'KVK Nashik' },
  },
];

const DEFAULT_SYMPTOMS = [
  { id: 'yellow', label: { hi: 'पत्ते पीले हो रहे हैं', en: 'Leaves are turning yellow' }, icon: 'yellow' as const },
  { id: 'spots', label: { hi: 'पत्तों पर दाग हैं', en: 'Unusual spots on leaves' }, icon: 'spots' as const },
  { id: 'insects', label: { hi: 'फसल में कीड़े लग रहे हैं', en: 'Insects visible on crop' }, icon: 'insects' as const },
  { id: 'wilting', label: { hi: 'पौधा मुरझा रहा है', en: 'Plants are wilting' }, icon: 'wilting' as const },
  { id: 'stunted', label: { hi: 'फसल की बढ़त रुक गई है', en: 'Growth has slowed down' }, icon: 'stunted' as const },
  { id: 'other', label: { hi: 'कुछ और समस्या है', en: 'Something else' }, icon: 'other' as const },
];

export const CROP_OPTIONS: CropOption[] = [
  {
    id: 'tomato',
    label: { hi: 'टमाटर', en: 'Tomato' },
    sublabel: 'Tomato',
    commonSymptoms: [
      { id: 'spots', label: { hi: 'पत्तों पर असामान्य धब्बे हैं', en: 'Unusual spots on tomato leaves' }, icon: 'spots' },
      { id: 'yellow', label: { hi: 'पत्ते पीले हो रहे हैं', en: 'Leaves are turning yellow' }, icon: 'yellow' },
      { id: 'curl', label: { hi: 'पत्ते मुड़ या सिकुड़ रहे हैं', en: 'Leaves are curling or shrinking' }, icon: 'curl' },
      { id: 'wilting', label: { hi: 'पौधा मुरझा रहा है', en: 'Plants are wilting' }, icon: 'wilting' },
      { id: 'fruit', label: { hi: 'फल या फूल गिर रहे हैं', en: 'Flowers or fruits dropping/spotted' }, icon: 'fruit' },
      { id: 'insects', label: { hi: 'सफेद मक्खी या कीड़े दिख रहे हैं', en: 'Whiteflies or insects visible' }, icon: 'insects' },
    ],
  },
  {
    id: 'wheat',
    label: { hi: 'गेहूँ', en: 'Wheat' },
    sublabel: 'Wheat',
    commonSymptoms: [
      { id: 'yellow', label: { hi: 'निचले पत्ते पीले हो रहे हैं', en: 'Lower leaves turning yellow' }, icon: 'yellow' },
      { id: 'spots', label: { hi: 'पत्तों पर धारियां या दाग हैं', en: 'Rust streaks or spots on leaves' }, icon: 'spots' },
      { id: 'stunted', label: { hi: 'पौधों की बढ़त कम है', en: 'Slow or uneven growth' }, icon: 'stunted' },
      { id: 'wilting', label: { hi: 'पौधे सूख या मुरझा रहे हैं', en: 'Plants drying or wilting' }, icon: 'wilting' },
      { id: 'insects', label: { hi: 'माहू या कीड़े दिख रहे हैं', en: 'Aphids or insects visible' }, icon: 'insects' },
      { id: 'other', label: { hi: 'कुछ और समस्या है', en: 'Something else' }, icon: 'other' },
    ],
  },
  {
    id: 'rice',
    label: { hi: 'धान', en: 'Rice / Paddy' },
    sublabel: 'Rice / Paddy',
    commonSymptoms: [
      { id: 'spots', label: { hi: 'पत्तों पर भूरे रंग के दाग हैं', en: 'Brown spots on paddy leaves' }, icon: 'spots' },
      { id: 'curl', label: { hi: 'पत्ते मुड़ रहे हैं (लीफ फोल्डर)', en: 'Leaves rolling or folding' }, icon: 'curl' },
      { id: 'yellow', label: { hi: 'पत्ते ऊपर से पीले पड़ रहे हैं', en: 'Leaf tips turning yellow' }, icon: 'yellow' },
      { id: 'insects', label: { hi: 'तने या पत्ते पर कीड़े दिख रहे हैं', en: 'Insects on stem or leaves' }, icon: 'insects' },
      { id: 'wilting', label: { hi: 'पौधे मुरझा रहे हैं', en: 'Plants wilting or lodging' }, icon: 'wilting' },
      { id: 'other', label: { hi: 'कुछ और समस्या है', en: 'Something else' }, icon: 'other' },
    ],
  },
  {
    id: 'cotton',
    label: { hi: 'कपास', en: 'Cotton' },
    sublabel: 'Cotton',
    commonSymptoms: [
      { id: 'curl', label: { hi: 'पत्ते मुड़ रहे हैं', en: 'Leaves curling upwards/downwards' }, icon: 'curl' },
      { id: 'insects', label: { hi: 'सफेद मक्खी / सुंडी दिख रही है', en: 'Whitefly or bollworm visible' }, icon: 'insects' },
      { id: 'spots', label: { hi: 'पत्तों पर लाल या काले दाग', en: 'Red or dark spots on leaves' }, icon: 'spots' },
      { id: 'yellow', label: { hi: 'पत्ते पीले होकर गिर रहे हैं', en: 'Leaves yellowing and dropping' }, icon: 'yellow' },
      { id: 'fruit', label: { hi: 'फूल या टिंडे गिर रहे हैं', en: 'Squares or bolls dropping' }, icon: 'fruit' },
      { id: 'other', label: { hi: 'कुछ और समस्या है', en: 'Something else' }, icon: 'other' },
    ],
  },
  {
    id: 'mustard',
    label: { hi: 'सरसों', en: 'Mustard' },
    sublabel: 'Mustard',
    commonSymptoms: [
      { id: 'insects', label: { hi: 'माहू (चेपा) दिख रहा है', en: 'Aphids (Chepa) on stems/flowers' }, icon: 'insects' },
      { id: 'spots', label: { hi: 'पत्तों पर सफेद या काले धब्बे', en: 'White or dark spots on leaves' }, icon: 'spots' },
      { id: 'yellow', label: { hi: 'पत्ते पीले पड़ रहे हैं', en: 'Leaves turning yellow' }, icon: 'yellow' },
      { id: 'wilting', label: { hi: 'पौधे मुरझा रहे हैं', en: 'Plants wilting' }, icon: 'wilting' },
      { id: 'stunted', label: { hi: 'फूल कम आ रहे हैं', en: 'Poor flowering or stunted growth' }, icon: 'stunted' },
      { id: 'other', label: { hi: 'कुछ और समस्या है', en: 'Something else' }, icon: 'other' },
    ],
  },
  {
    id: 'other',
    label: { hi: 'अन्य फसल', en: 'Other Crops' },
    sublabel: 'Other Crops',
    commonSymptoms: DEFAULT_SYMPTOMS,
  },
];

export function getCropOption(cropId: string): CropOption {
  return CROP_OPTIONS.find((c) => c.id === cropId) ?? CROP_OPTIONS[0];
}

export function getCropDisplayName(cropId: string, lang: 'hi' | 'en', custom?: string): string {
  if (cropId === 'unknown') {
    return lang === 'hi' ? 'फसल का नाम अज्ञात' : 'Unknown crop';
  }
  if (cropId === 'other' && custom?.trim()) {
    return custom.trim();
  }
  return getCropOption(cropId).label[lang];
}

export function getStageDisplayName(stageId: string, lang: 'hi' | 'en'): string {
  const stage = STAGE_OPTIONS.find((s) => s.id === stageId);
  return stage ? stage.label[lang] : lang === 'hi' ? 'बताया नहीं गया' : 'Not specified';
}

export function getSymptomLabel(cropId: string, symptomId: string, lang: 'hi' | 'en'): string {
  const crop = getCropOption(cropId);
  const found =
    crop.commonSymptoms.find((s) => s.id === symptomId) ??
    DEFAULT_SYMPTOMS.find((s) => s.id === symptomId);
  return found ? found.label[lang] : symptomId;
}

export function getNearestKvk(districtName: string, lang: 'hi' | 'en'): string {
  const match = DISTRICT_OPTIONS.find(
    (d) =>
      d.district.en.toLowerCase() === districtName.toLowerCase() ||
      d.district.hi === districtName,
  );
  if (match) return match.kvkName[lang];
  return lang === 'hi' ? 'आपके नजदीकी कृषि विज्ञान केंद्र (KVK)' : 'Your nearest Krishi Vigyan Kendra (KVK)';
}
