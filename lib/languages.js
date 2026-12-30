export const LANGUAGES = [
  { name: 'Hindi', code: 'hi-IN' },
  { name: 'English', code: 'en-IN' },
  { name: 'Tamil', code: 'ta-IN' },
  { name: 'Telugu', code: 'te-IN' },
  { name: 'Marathi', code: 'mr-IN' },
  { name: 'Gujarati', code: 'gu-IN' },
  { name: 'Bengali', code: 'bn-IN' },
  { name: 'Kannada', code: 'kn-IN' },
  { name: 'Malayalam', code: 'ml-IN' },
  { name: 'Punjabi', code: 'pa-IN' },
];

export const LANGUAGE_CODE_MAP = Object.fromEntries(
  LANGUAGES.map((lang) => [lang.name, lang.code])
);

export const VOICES = [
  { id: 'madan', label: 'Madan (Male)', speaker: 'shubh' },
  { id: 'angel', label: 'Angel (Female)', speaker: 'priya' },
];

export const VOICE_SPEAKER_MAP = Object.fromEntries(
  VOICES.map((voice) => [voice.id, voice.speaker])
);

export const WELCOME_SEGMENTS = [
  {
    voice: 'angel',
    speakerLabel: 'Angel (Female)',
    language: 'Hindi',
    text: 'नमस्ते और सादर प्रणाम! Sarvam Year-End Hackathon में प्रस्तुत हमारे प्रोजेक्ट K-Setu AI में आपका हार्दिक स्वागत है। मैं एंजेल हूँ। हमारा उद्देश्य है कि भारत के हर छात्र को उसकी अपनी मातृभाषा में गुणवत्तापूर्ण शिक्षा आसानी से मिल सके।',
  },
  {
    voice: 'madan',
    speakerLabel: 'Madan (Male)',
    language: 'Hindi',
    text: 'नमस्ते, मैं मदन हूँ। अक्सर कठिन विषय सिर्फ़ भाषा की वजह से मुश्किल लगते हैं। K-Setu AI क्लास 1 से अंडरग्रेजुएट तक के छात्रों को 10 भारतीय भाषाओं में सरल उदाहरणों के साथ विषय समझाता है, और 5 सवालों के क्विज़ से अभ्यास भी कराता है।',
  },
  {
    voice: 'angel',
    speakerLabel: 'Angel (Female)',
    language: 'Hindi',
    text: 'इसे उपयोग करना बेहद सरल है। कृपया अपना लेवल, भाषा, एक्टिविटी और आवाज़ चुनें, बोलकर या लिखकर टॉपिक लिखें, और स्टार्ट लर्निंग पर क्लिक करें। पूरा जवाब सुनने के लिए लिसन, पॉज़ और स्टॉप बटन का उपयोग करें। अपना कीमती समय देने के लिए बहुत-बहुत धन्यवाद! थैंक यू!',
  },
];
