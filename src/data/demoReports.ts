import type { CropReport, NewQueryInput } from '../types/agrinext';
import { getCropDisplayName, getNearestKvk, getStageDisplayName, getSymptomLabel } from './catalog';

const TODAY_ISO = new Date().toISOString().slice(0, 10);

export const INITIAL_DEMO_REPORTS: CropReport[] = [
  {
    id: 'demo-tomato-jaipur',
    createdAt: '2026-12-20T09:30:00Z',
    updatedAt: '2026-12-22T11:00:00Z',
    status: 'demo',
    mode: 'demo',
    cropId: 'tomato',
    cropStage: 'flowering',
    stateName: 'Rajasthan',
    districtName: 'Jaipur',
    villageName: '',
    symptoms: ['spots'],
    customProblem: 'Unusual spots on tomato leaves during flowering stage.',
    inputMethod: 'tap',
    title: {
      hi: 'फूल आने के समय टमाटर के पत्तों पर असामान्य धब्बे',
      en: 'Unusual spots on tomato leaves during flowering',
    },
    shortSummary: {
      hi: 'जयपुर, राजस्थान (पायलट नमूना)। फूल आने की अवस्था में टमाटर के पत्तों पर दिखने वाले धब्बों के लिए प्रारंभिक जांच मार्गदर्शिका।',
      en: 'Jaipur, Rajasthan (pilot demo). Initial observation guide for unusual leaf spots on flowering tomato plants.',
    },
    keyFinding: {
      hi: 'यह एक डेमो रिपोर्ट है। फूल आने की अवस्था में टमाटर के पत्तों पर असामान्य धब्बे कई कारणों से हो सकते हैं — जैसे सुबह की नमी/ओस में फफूंद संक्रमण, पानी के छींटे, जीवाणु धब्बे, या पोषक तत्वों का असंतुलन। केवल लक्षण या फोटो देखकर सटीक बीमारी की पुष्टि नहीं की जा सकती।',
      en: 'This is a clearly labelled demo report. Unusual spots on tomato leaves during flowering can have several causes — including fungal leaf spot favored by leaf wetness, bacterial spots, water splash stress, or nutrient imbalance. A definite disease diagnosis cannot be made from symptoms or a photo alone.',
    },
    keyFindingBullets: [
      {
        hi: 'पहले देखें कि धब्बे केवल निचले पुराने पत्तों पर हैं या नए पत्तों और फूलों पर भी फैल रहे हैं।',
        en: 'Check first whether spots are only on older lower leaves or also spreading to young leaves and flowers.',
      },
      {
        hi: 'पत्तों पर गोल छल्लेदार निशान, पीला घेरा या चिपचिपापन — ये अलग-अलग कारणों के संकेत हो सकते हैं।',
        en: 'Concentric rings, yellow halos, or water-soaked patches each point toward different possible causes.',
      },
    ],
    supportedFacts: [
      {
        hi: 'लाइव रिसर्च प्रोवाइडर जुड़े बिना इस डेमो मोड में कोई सत्यापित ऑनलाइन निष्कर्ष या रासायनिक खुराक नहीं दिखाई जा रही है।',
        en: 'Without a live research provider connected, this demo mode does not display verified live search findings or chemical dosages.',
      },
      {
        hi: 'कृषि विशेषज्ञों के अनुसार, किसी भी छिड़काव से पहले स्थानीय खेत की स्थिति, मौसम (नमी/ओस) और वास्तविक कारण की पुष्टि जरूरी होती है।',
        en: 'Good agricultural practice emphasizes verifying field conditions, humidity/dew patterns, and actual cause before applying any spray.',
      },
    ],
    possibleExplanations: [
      {
        label: { hi: 'फफूंद जनित पत्ती धब्बा (जैसे अर्ली ब्लाइट / सेप्टोरिया)', en: 'Fungal leaf spot possibilities (e.g., Early blight / Septoria-type)' },
        detail: {
          hi: 'सुबह की ओस, सिंचाई में पत्ते भीगने और हल्के ठंडे-नम मौसम में ऐसी समस्या अक्सर देखी जाती है। बिना प्रयोगशाला या विशेषज्ञ जांच के पुष्टि नहीं की जा सकती।',
          en: 'Often associated with prolonged leaf wetness, overhead watering, or cool humid mornings. Cannot be confirmed without field/expert inspection.',
        },
        evidenceType: 'unverified',
        certainty: 'low',
      },
      {
        label: { hi: 'जीवाणु धब्बे (बैक्टीरियल स्पॉट)', en: 'Bacterial leaf spot possibility' },
        detail: {
          hi: 'पत्ते के किनारों या सतह पर छोटे गीले जैसे धब्बे जीवाणु के कारण भी हो सकते हैं, जिनके लिए फफूंदनाशक अलग ढंग से काम नहीं करते।',
          en: 'Small water-soaked spots can also be bacterial in origin, which do not respond to standard fungal measures.',
        },
        evidenceType: 'unverified',
        certainty: 'low',
      },
      {
        label: { hi: 'पोषक तत्व या सिंचाई का तनाव', en: 'Nutrient imbalance or irrigation stress' },
        detail: {
          hi: 'फूल आने के समय पौधे को अधिक पोषण चाहिए; असंतुलित नमी या सूक्ष्म तत्वों की कमी भी धब्बों जैसा रंग बदल सकती है।',
          en: 'Flowering increases nutrient demand; uneven watering or micronutrient stress can sometimes mimic leaf spots.',
        },
        evidenceType: 'ai_interpretation',
        certainty: 'low',
      },
    ],
    uncertainties: [
      {
        hi: 'फोटो और खेत की प्रत्यक्ष जांच के बिना किसी एक बीमारी की पुष्टि संभव नहीं है।',
        en: 'A single disease cannot be confirmed without inspecting clear close-up leaves and whole-plant symptoms in the field.',
      },
      {
        hi: 'पिछले 5–7 दिनों में जयपुर के स्थानीय मौसम (ओस, तापमान, बारिश) और सिंचाई की विधि का लाइव डेटा इसमें जुड़ा नहीं है।',
        en: 'Live weather data (humidity, dew, rainfall) for Jaipur and irrigation details are not connected in demo mode.',
      },
      {
        hi: 'जब तक सटीक कारण की पुष्टि न हो, किसी भी रासायनिक दवा या खुराक की सिफारिश नहीं की जाती।',
        en: 'No chemical pesticide or dosage is recommended until the underlying cause is properly verified.',
      },
    ],
    sourceAgreementNote: {
      hi: 'डेमो मोड सूचना: अभी कोई बाहरी कृषि खोज सेवा (research provider) जुड़ी नहीं है। इसलिए स्रोतों के बीच तुलना और लाइव प्रकाशन तिथियां उपलब्ध नहीं हैं।',
      en: 'Demo mode notice: No external agricultural research provider is connected yet, so live source cross-checking and publication dates are unavailable.',
    },
    safeNextSteps: [
      {
        hi: 'खेत के अलग-अलग कोनों से 8–10 पौधों के निचले और ऊपरी पत्ते ध्यान से देखें और पता करें कि समस्या बढ़ रही है या सीमित है।',
        en: 'Inspect both lower and upper leaves on 8–10 plants across different parts of the field to see whether spots are spreading.',
      },
      {
        hi: 'पत्तों पर सीधे फव्वारे/ऊपर से पानी देने से बचें और सिंचाई सुबह के समय करें ताकि पत्ते जल्दी सूख सकें।',
        en: 'Avoid wetting foliage late in the evening; prefer morning root-zone irrigation so leaves dry quickly.',
      },
      {
        hi: 'अत्यधिक प्रभावित और नीचे जमीन से छूते पत्तों को साफ हाथ से हटाकर खेत से दूर अलग रख दें (स्वस्थ पौधों के पास न फेंकें)।',
        en: 'Gently remove severely spotted leaves touching the soil and keep them away from healthy rows.',
      },
      {
        hi: 'स्पष्ट दिन की रोशनी में पत्ते के ऊपर और नीचे दोनों तरफ की नजदीकी फोटो लेकर KVK विशेषज्ञ को दिखाएं।',
        en: 'Take clear daylight photos of both the upper and lower sides of affected leaves to show a KVK specialist.',
      },
    ],
    precautions: [
      {
        hi: 'किसी भी अनजान दवा, दुकानदार के मिश्रण या बिना सलाह के कीटनाशक/फफूंदनाशक का छिड़काव न करें।',
        en: 'Do not spray unverified chemicals, mixed cocktails, or pesticides without confirmed identification.',
      },
      {
        hi: 'फूल आने की अवस्था में अनावश्यक स्प्रे से परागण (मधुमक्खियों) को नुकसान हो सकता है।',
        en: 'Unnecessary spraying during flowering can harm pollinators such as bees and affect fruit set.',
      },
      {
        hi: 'केवल लक्षण देखकर फफूंद और जीवाणु धब्बे में फर्क करना कठिन होता है — गलत स्प्रे से खर्च बढ़ सकता है।',
        en: 'Fungal and bacterial spots are hard to tell apart visually — guessing a spray can waste money and fail to help.',
      },
    ],
    expertGuidance: {
      hi: 'यदि 2–3 दिन में धब्बे तेजी से नए पत्तों, तने या फूलों तक फैल रहे हैं, तो तुरंत नजदीकी KVK जयपुर (चोमू / SKNAU) से संपर्क करें या किसान कॉल सेंटर 1800-180-1551 पर नि:शुल्क बात करें।',
      en: 'If spots spread rapidly to upper leaves, stems, or flowers within 2–3 days, consult KVK Jaipur (Chomu / SKNAU) or call the free Kisan Call Centre at 1800-180-1551.',
    },
    sources: [
      {
        id: 'src-demo-iihr',
        title: {
          hi: 'टमाटर की फसल स्वास्थ्य एवं पत्ती धब्बा जांच मार्गदर्शिका (डेमो संदर्भ)',
          en: 'Tomato crop health & leaf spot field-scouting reference (Demo placeholder)',
        },
        publisher: 'ICAR — Indian Institute of Horticultural Research (IIHR)',
        sourceType: 'icar',
        originalUrl: null,
        publishedDate: null,
        retrievalDate: TODAY_ISO,
        excerpt: {
          hi: 'डेमो मोड: असली प्रकाशन लिंक, तारीख और सटीक बुलेटिन अंश तभी दिखाए जाएंगे जब सर्वर पर लाइव रिसर्च प्रोवाइडर कॉन्फ़िगर होगा।',
          en: 'Demo mode: Live publication URL, publication date, and verified bulletin excerpts appear here only when a research provider is configured.',
        },
        isDemoReference: true,
        freshnessStatus: 'demo',
      },
      {
        id: 'src-demo-kvk-jaipur',
        title: {
          hi: 'स्थानीय टमाटर सलाह और विशेषज्ञ परामर्श (डेमो संदर्भ)',
          en: 'Local tomato advisory & KVK consultation (Demo placeholder)',
        },
        publisher: 'Krishi Vigyan Kendra (KVK), Jaipur (SKNAU)',
        sourceType: 'kvk',
        originalUrl: null,
        publishedDate: null,
        retrievalDate: TODAY_ISO,
        excerpt: {
          hi: 'डेमो मोड: जयपुर क्षेत्र के लिए ताज़ा KVK परामर्श जुड़ने पर इस कार्ड में मूल स्रोत विवरण दिखेगा।',
          en: 'Demo mode: Verified local Jaipur advisories will populate here once connected to a live agricultural search source.',
        },
        isDemoReference: true,
        freshnessStatus: 'demo',
      },
    ],
    followUps: [
      {
        id: 'fu-demo-1',
        createdAt: '2026-12-22T11:00:00Z',
        author: 'farmer',
        message: 'नीचे के 4–5 पत्तों पर धब्बे हैं, फूल अभी ठीक दिख रहे हैं। सुबह ओस काफी रहती है।',
        responseNote: {
          hi: 'डेमो नोट: आपकी जानकारी सुरक्षित कर ली गई है। सुबह की ओस में पत्ते सूखने का समय बढ़ाना और 2 दिन बाद नए पत्तों की जांच करना उपयोगी रहेगा।',
          en: 'Demo note: Your update has been logged. Monitor whether spots reach upper leaves over the next 2 days and consult KVK Jaipur if spreading.',
        },
      },
    ],
  },
  {
    id: 'demo-wheat-ludhiana',
    createdAt: '2026-12-18T10:15:00Z',
    updatedAt: '2026-12-19T08:00:00Z',
    status: 'demo',
    mode: 'demo',
    cropId: 'wheat',
    cropStage: 'vegetative',
    stateName: 'Punjab',
    districtName: 'Ludhiana',
    villageName: '',
    symptoms: ['yellow'],
    customProblem: 'Lower wheat leaves turning yellow after irrigation.',
    inputMethod: 'text',
    title: {
      hi: 'सिंचाई के बाद गेहूँ के निचले पत्ते पीले हो रहे हैं',
      en: 'Lower wheat leaves turning yellow after irrigation',
    },
    shortSummary: {
      hi: 'लुधियाना, पंजाब। सिंचाई के बाद खेत के निचले हिस्सों में नमी अधिक रहने पर पत्तों के पीलेपन की प्रारंभिक जानकारी (डेमो)।',
      en: 'Ludhiana, Punjab. Demo guidance on checking drainage and roots after yellowing following irrigation.',
    },
    keyFinding: {
      hi: 'यह एक डेमो रिपोर्ट है। सिंचाई के बाद पानी रुकने से जड़ों को हवा कम मिल सकती है, जिससे अक्सर नीचे के पुराने पत्ते अस्थायी रूप से पीले पड़ते हैं। यह हमेशा बीमारी नहीं होती।',
      en: 'This is a demo report. Standing water after irrigation can temporarily limit root oxygen and cause lower older leaves to turn pale yellow. It is not always caused by a disease.',
    },
    keyFindingBullets: [
      {
        hi: 'खेत के निचले हिस्सों में जहां पानी देर तक रुकता है, वहां पीलापन पहले दिखता है।',
        en: 'Yellowing typically appears first in low-lying spots where water stands longest.',
      },
      {
        hi: 'अतिरिक्त पानी निकलने के बाद सामान्यतः नए पत्ते हरे बने रहते हैं।',
        en: 'Once excess water drains, new upper leaves usually remain healthy green.',
      },
    ],
    supportedFacts: [
      {
        hi: 'डेमो मोड में लाइव शोध परिणाम या उर्वरक/रसायन की मात्रा नहीं दी जाती।',
        en: 'Live verified search results and fertilizer/chemical dosages are intentionally omitted in demo mode.',
      },
    ],
    possibleExplanations: [
      {
        label: { hi: 'सिंचाई के बाद अस्थायी जलभराव तनाव', en: 'Temporary waterlogging stress after irrigation' },
        detail: {
          hi: 'गीली मिट्टी में जड़ों को ऑक्सीजन कम मिलने से पोषक तत्वों का अवशोषण धीमा हो सकता है।',
          en: 'Saturated soil slows oxygen availability and temporary nutrient uptake by roots.',
        },
        evidenceType: 'ai_interpretation',
        certainty: 'low',
      },
      {
        label: { hi: 'पोषक तत्वों की कमी या जड़ की समस्या', en: 'Nutrient deficiency or root issue' },
        detail: {
          hi: 'मिट्टी और जड़ की जांच के बिना नाइट्रोजन कमी या जड़ के कीड़े से फर्क नहीं किया जा सकता।',
          en: 'Without inspecting roots and soil status, this cannot be separated from nutrient deficiency or root pests.',
        },
        evidenceType: 'unverified',
        certainty: 'low',
      },
    ],
    uncertainties: [
      {
        hi: 'मिट्टी और जड़ की सीधी जांच के बिना सटीक कारण की 100% पुष्टि नहीं की जा सकती।',
        en: 'Exact cause cannot be confirmed without inspecting roots and field moisture directly.',
      },
    ],
    sourceAgreementNote: {
      hi: 'डेमो मोड सूचना: लाइव रिसर्च प्रोवाइडर जुड़े नहीं हैं।',
      en: 'Demo mode notice: No live research provider is currently connected.',
    },
    safeNextSteps: [
      {
        hi: 'जहां पानी रुका है, वहां छोटी नाली बनाकर अतिरिक्त पानी बाहर निकाल दें।',
        en: 'Drain standing water carefully using a shallow channel where safe.',
      },
      {
        hi: 'एक पीले पौधे की जड़ें ध्यान से देखें — स्वस्थ जड़ें सफेद और मजबूत दिखती हैं।',
        en: 'Carefully inspect roots of one affected plant — healthy roots appear firm and pale.',
      },
      {
        hi: 'जब तक मिट्टी गीली है, तब तक बिना सलाह के अतिरिक्त यूरिया या स्प्रे न डालें।',
        en: 'Avoid applying extra urea or sprays while soil remains saturated.',
      },
    ],
    precautions: [
      {
        hi: 'गीले खेत में अनावश्यक खाद या कीटनाशक डालने से नुकसान और खर्च बढ़ सकता है।',
        en: 'Applying unverified fertilizers or pesticides on saturated soil may waste inputs and stress plants.',
      },
    ],
    expertGuidance: {
      hi: 'पानी निकलने के 4–5 दिन बाद भी पीलापन नए ऊपरी पत्तों तक बढ़ रहा हो या जड़ें काली दिखें, तो KVK लुधियाना (PAU) या किसान कॉल सेंटर 1800-180-1551 से संपर्क करें।',
      en: 'If yellowing spreads to new upper leaves 4–5 days after draining or roots look dark/soft, contact KVK Ludhiana (PAU) or call 1800-180-1551.',
    },
    sources: [
      {
        id: 'src-demo-pau',
        title: {
          hi: 'सिंचाई और जल निकासी प्रबंधन (डेमो संदर्भ)',
          en: 'Wheat irrigation & drainage reference (Demo placeholder)',
        },
        publisher: 'Punjab Agricultural University (PAU), Ludhiana',
        sourceType: 'university',
        originalUrl: null,
        publishedDate: null,
        retrievalDate: TODAY_ISO,
        excerpt: {
          hi: 'डेमो मोड: असली लिंक और प्रकाशन तिथि लाइव रिसर्च प्रोवाइडर जुड़ने पर दिखेंगी।',
          en: 'Demo mode: Verified URL and publication date appear once a live research provider is connected.',
        },
        isDemoReference: true,
        freshnessStatus: 'demo',
      },
      {
        id: 'src-demo-iiwbr',
        title: {
          hi: 'गेहूँ फसल देखभाल बुलेटिन (डेमो संदर्भ)',
          en: 'Wheat crop-care bulletin reference (Demo placeholder)',
        },
        publisher: 'ICAR — IIWBR, Karnal',
        sourceType: 'icar',
        originalUrl: null,
        publishedDate: null,
        retrievalDate: TODAY_ISO,
        excerpt: {
          hi: 'डेमो मोड: सत्यापित ICAR-IIWBR दस्तावेज़ विवरण यहां लाइव मोड में दिखेगा।',
          en: 'Demo mode: Verified ICAR-IIWBR document metadata will populate here in live mode.',
        },
        isDemoReference: true,
        freshnessStatus: 'demo',
      },
    ],
    followUps: [
      {
        id: 'fu-demo-wheat-1',
        createdAt: '2026-12-19T08:00:00Z',
        author: 'farmer',
        message: 'खेत से रुका हुआ पानी निकाल दिया गया है; 4 दिन बाद पत्तों का रंग फिर देखा जाएगा।',
      },
    ],
  },
  {
    id: 'demo-rice-karnal',
    createdAt: '2026-10-12T08:40:00Z',
    updatedAt: '2026-10-15T14:20:00Z',
    status: 'demo',
    mode: 'demo',
    cropId: 'rice',
    cropStage: 'vegetative',
    stateName: 'Haryana',
    districtName: 'Karnal',
    villageName: '',
    symptoms: ['spots'],
    customProblem: 'Brown spots on paddy leaves after humid cloudy weather.',
    inputMethod: 'tap',
    title: {
      hi: 'धान के पत्तों पर भूरे रंग के दाग दिख रहे हैं',
      en: 'Brown spots visible on paddy leaves',
    },
    shortSummary: {
      hi: 'करनाल, हरियाणा। नमी वाले मौसम के बाद धान के पत्तों पर दिखने वाले धब्बों की डेमो जांच सूची।',
      en: 'Karnal, Haryana. Demo scouting checklist for brown spots on rice leaves after humid weather.',
    },
    keyFinding: {
      hi: 'यह एक डेमो रिपोर्ट है। लगातार बादल और नमी वाले मौसम के बाद धान के पत्तों पर भूरे दाग कई कारणों से दिख सकते हैं। स्थानीय विशेषज्ञ जांच के बिना निश्चित निदान नहीं किया जा सकता।',
      en: 'This is a demo report. Brown spots on paddy leaves after cloudy, humid weather can have multiple causes and require local field verification before concluding a diagnosis.',
    },
    keyFindingBullets: [
      {
        hi: 'जांचें कि धब्बे पूरे खेत में समान रूप से हैं या केवल कुछ हिस्सों/मेड़ के पास।',
        en: 'Notice whether spots appear evenly across the field or only in patches near bunds.',
      },
    ],
    supportedFacts: [
      {
        hi: 'डेमो मोड में कोई लाइव वैज्ञानिक स्रोत या कीटनाशक मात्रा नहीं दिखाई जाती।',
        en: 'Demo mode does not display live scientific citations or pesticide dosage instructions.',
      },
    ],
    possibleExplanations: [
      {
        label: { hi: 'नमी में बढ़ने वाले फफूंद धब्बे', en: 'Fungal leaf spot possibilities in humid weather' },
        detail: {
          hi: 'नम मौसम और घनी रोपाई में हवा कम लगने पर ऐसी स्थिति बन सकती है।',
          en: 'Humid weather and reduced airflow in dense canopies can favor leaf spots.',
        },
        evidenceType: 'unverified',
        certainty: 'low',
      },
    ],
    uncertainties: [
      {
        hi: 'प्रत्यक्ष पत्ती जांच के बिना बीमारी और पोषक तत्व की कमी में फर्क नहीं किया जा सकता।',
        en: 'Cannot distinguish disease from nutrient deficiency without direct leaf inspection.',
      },
    ],
    sourceAgreementNote: {
      hi: 'डेमो मोड सूचना: अभी कोई बाहरी कृषि स्रोत जुड़ा नहीं है।',
      en: 'Demo mode notice: External agricultural search provider not connected.',
    },
    safeNextSteps: [
      {
        hi: 'खेत के पानी के स्तर को सामान्य रखें और प्रभावित क्षेत्रों को चिह्नित करें।',
        en: 'Keep water level balanced and note affected patches to track changes over 3–4 days.',
      },
      {
        hi: 'कुछ प्रभावित पत्तों को नम कपड़े में रखकर नजदीकी KVK केंद्र पर दिखाएं।',
        en: 'Bring a few affected leaves wrapped cleanly to your nearest KVK for inspection.',
      },
    ],
    precautions: [
      {
        hi: 'सटीक पहचान के बिना किसी दवा का छिड़काव न करें।',
        en: 'Avoid spraying chemicals without confirmed identification.',
      },
    ],
    expertGuidance: {
      hi: 'लक्षण बढ़ने पर नजदीकी KVK करनाल या किसान कॉल सेंटर 1800-180-1551 पर संपर्क करें।',
      en: 'Consult KVK Karnal or call 1800-180-1551 if leaf spots continue spreading.',
    },
    sources: [
      {
        id: 'src-demo-kvk-karnal',
        title: {
          hi: 'धान पत्ती स्वास्थ्य जांच (डेमो संदर्भ)',
          en: 'Paddy leaf health scouting (Demo placeholder)',
        },
        publisher: 'Krishi Vigyan Kendra (KVK), Karnal',
        sourceType: 'kvk',
        originalUrl: null,
        publishedDate: null,
        retrievalDate: TODAY_ISO,
        excerpt: {
          hi: 'डेमो मोड: लाइव कृषि स्रोत जुड़ने पर मूल विवरण यहां दिखाया जाएगा।',
          en: 'Demo mode: Original advisory details appear when live search is configured.',
        },
        isDemoReference: true,
        freshnessStatus: 'demo',
      },
    ],
    followUps: [
      {
        id: 'fu-demo-rice-1',
        createdAt: '2026-10-15T14:20:00Z',
        author: 'farmer',
        message: 'नजदीकी KVK में पत्ता दिखाया और अगले निरीक्षण की तारीख नोट की।',
      },
    ],
  },
];

export function buildDemoReport(input: NewQueryInput): CropReport {
  const id = `report-${Date.now()}`;
  const now = new Date().toISOString();
  const cropHi = getCropDisplayName(input.cropId, 'hi', input.cropNameCustom);
  const cropEn = getCropDisplayName(input.cropId, 'en', input.cropNameCustom);
  const stageHi = getStageDisplayName(input.cropStage, 'hi');
  const stageEn = getStageDisplayName(input.cropStage, 'en');
  const symptomLabelsHi = input.symptoms.map((s) => getSymptomLabel(input.cropId, s, 'hi'));
  const symptomLabelsEn = input.symptoms.map((s) => getSymptomLabel(input.cropId, s, 'en'));

  const primarySymptomHi =
    symptomLabelsHi[0] || (input.customProblem.trim() ? input.customProblem.trim() : 'फसल की सामान्य समस्या');
  const primarySymptomEn =
    symptomLabelsEn[0] || (input.customProblem.trim() ? input.customProblem.trim() : 'General crop problem');

  const locEn = [input.villageName?.trim(), input.districtName.trim(), input.stateName.trim()]
    .filter(Boolean)
    .join(', ');
  const locHi = locEn || 'स्थान नहीं बताया गया';
  const kvkHi = getNearestKvk(input.districtName, 'hi');
  const kvkEn = getNearestKvk(input.districtName, 'en');

  return {
    id,
    createdAt: now,
    updatedAt: now,
    status: 'demo',
    mode: 'demo',
    cropId: input.cropId,
    cropNameCustom: input.cropNameCustom?.trim() || undefined,
    cropStage: input.cropStage,
    stateName: input.stateName.trim(),
    districtName: input.districtName.trim(),
    villageName: input.villageName?.trim() || undefined,
    symptoms: input.symptoms,
    customProblem: input.customProblem.trim(),
    photoDataUrl: input.photoDataUrl,
    photoFileName: input.photoFileName,
    inputMethod: input.inputMethod,
    title: {
      hi: `${cropHi}: ${primarySymptomHi}`,
      en: `${cropEn}: ${primarySymptomEn}`,
    },
    shortSummary: {
      hi: `${locHi || 'भारत'} (${stageHi})। डेमो मोड में तैयार की गई प्रारंभिक जांच मार्गदर्शिका।`,
      en: `${locEn || 'India'} (${stageEn}). Preliminary scouting guide generated in demo mode.`,
    },
    keyFinding: {
      hi: `यह एक डेमो रिपोर्ट है। आपने ${cropHi} (${stageHi}) में "${primarySymptomHi}" की जानकारी दी है। क्योंकि अभी कोई लाइव AI या कृषि रिसर्च प्रोवाइडर जुड़ा नहीं है, इसलिए यह रिपोर्ट केवल सुरक्षित जांच कदम दिखाती है और किसी बीमारी की पुष्टि नहीं करती।`,
      en: `This is a demo report. You reported "${primarySymptomEn}" in ${cropEn} (${stageEn}). Because no live AI or agricultural research provider is connected yet, this report provides safe scouting guidance only and does not confirm any disease diagnosis.`,
    },
    keyFindingBullets: [
      {
        hi: 'समस्या कितने पौधों में है और किस हिस्से (पुराने पत्ते, नए पत्ते, तना, फूल/फल) में दिख रही है, इसे नोट करें।',
        en: 'Note how many plants are affected and which part (older leaves, new growth, stem, flowers/fruits) shows symptoms.',
      },
      {
        hi: input.photoDataUrl
          ? 'आपने फोटो जोड़ी है। डेमो मोड में फोटो का स्वचालित विश्लेषण नहीं होता — इसे सीधे विशेषज्ञ को दिखाना सबसे भरोसेमंद है।'
          : 'साफ रोशनी में प्रभावित हिस्से की फोटो लेने से KVK विशेषज्ञ को समझने में आसानी होती है।',
        en: input.photoDataUrl
          ? 'You attached a photo. Automated image analysis is off in demo mode — sharing the photo directly with a KVK specialist is most reliable.'
          : 'Taking a clear daylight photo of affected parts helps a KVK specialist inspect the problem more accurately.',
      },
    ],
    supportedFacts: [
      {
        hi: 'लाइव रिसर्च प्रोवाइडर कॉन्फ़िगर न होने पर AGRINEXT कोई मनगढ़ंत वैज्ञानिक दावा, स्रोत लिंक या प्रकाशन तारीख नहीं दिखाता।',
        en: 'When no live research provider is configured, AGRINEXT never invents scientific claims, source URLs, or publication dates.',
      },
    ],
    possibleExplanations: [
      {
        label: { hi: 'मौसम या सिंचाई से जुड़ा तनाव', en: 'Weather or irrigation stress' },
        detail: {
          hi: 'अचानक तापमान बदलाव, अधिक नमी/ओस, या कम-ज्यादा सिंचाई से भी पत्तों पर लक्षण दिख सकते हैं।',
          en: 'Sudden weather shifts, high humidity/dew, or uneven watering can trigger similar visible symptoms.',
        },
        evidenceType: 'ai_interpretation',
        certainty: 'low',
      },
      {
        label: { hi: 'कीट, फफूंद या जीवाणु से जुड़ी संभावना', en: 'Possible pest, fungal, or bacterial issue' },
        detail: {
          hi: 'इनमें से किसी भी कारण की पुष्टि केवल प्रत्यक्ष खेत जांच या KVK विशेषज्ञ के परामर्श के बाद ही हो सकती है।',
          en: 'None of these can be confirmed without direct field inspection or expert consultation.',
        },
        evidenceType: 'unverified',
        certainty: 'low',
      },
    ],
    uncertainties: [
      {
        hi: 'यह डेमो मोड आउटपुट है — कोई लाइव कृषि डेटाबेस खोज या प्रयोगशाला परीक्षण नहीं हुआ है।',
        en: 'This is a demo mode output — no live agricultural database search or lab verification was performed.',
      },
      {
        hi: 'केवल लक्षणों या एक फोटो के आधार पर निश्चित बीमारी का नाम या रासायनिक दवा नहीं बताई जा सकती।',
        en: 'A definite disease name or chemical treatment cannot be given from symptoms or a photo alone.',
      },
    ],
    sourceAgreementNote: {
      hi: 'डेमो मोड सूचना: इस रिपोर्ट में अभी बाहरी स्रोतों से लाइव पुष्टि नहीं की गई है।',
      en: 'Demo mode notice: External sources have not been queried live for this report.',
    },
    safeNextSteps: [
      {
        hi: 'खेत में 8–10 पौधों की ऊपर और नीचे दोनों तरफ से जांच करें ताकि फैलाव का अंदाजा लगे।',
        en: 'Check 8–10 plants across the field (upper and lower leaf surfaces) to judge whether symptoms are spreading.',
      },
      {
        hi: 'हाल के 3–4 दिनों की सिंचाई और मौसम (बारिश, ओस, तेज धूप) का विवरण नोट करें।',
        en: 'Note recent irrigation timing and weather conditions (rain, dew, heat) from the last 3–4 days.',
      },
      {
        hi: 'पत्ते या पौधे की स्पष्ट फोटो लें और नीचे दिए गए विशेषज्ञ परामर्श विकल्प का उपयोग करें।',
        en: 'Keep clear daylight photos ready for your nearest KVK expert consultation.',
      },
    ],
    precautions: [
      {
        hi: 'बिना सही पहचान के किसी भी कीटनाशक, फफूंदनाशक या अतिरिक्त खाद का छिड़काव न करें।',
        en: 'Do not apply pesticides, fungicides, or extra fertilizer until the cause is confirmed.',
      },
      {
        hi: 'अलग-अलग दवाओं को मिलाकर छिड़कने से फसल को नुकसान और अनावश्यक खर्च हो सकता है।',
        en: 'Mixing unverified chemicals can harm crops and increase unnecessary cost.',
      },
    ],
    expertGuidance: {
      hi: `सही जांच और सुरक्षित समाधान के लिए ${kvkHi} से संपर्क करें या किसान कॉल सेंटर 1800-180-1551 पर नि:शुल्क कॉल करें।`,
      en: `For verified field guidance, consult ${kvkEn} or call the free Kisan Call Centre at 1800-180-1551.`,
    },
    sources: [
      {
        id: `${id}-src-demo`,
        title: {
          hi: `${cropHi} समस्या के लिए लाइव स्रोत उपलब्ध नहीं (डेमो मोड)`,
          en: `Live sources unavailable for ${cropEn} query (Demo mode)`,
        },
        publisher: 'ICAR / KVK Research Connector (Not Configured)',
        sourceType: 'icar',
        originalUrl: null,
        publishedDate: null,
        retrievalDate: new Date().toISOString().slice(0, 10),
        excerpt: {
          hi: 'Supabase Edge Function में AI और रिसर्च प्रोवाइडर की कुंजियां जोड़ने पर यहां ICAR, कृषि विश्वविद्यालय और KVK के असली स्रोत लिंक और तिथियां दिखेंगी।',
          en: 'Once AI and research provider credentials are configured in the Supabase Edge Function, real ICAR, Agricultural University, and KVK citations will appear here.',
        },
        isDemoReference: true,
        freshnessStatus: 'demo',
      },
    ],
    followUps: [],
  };
}
