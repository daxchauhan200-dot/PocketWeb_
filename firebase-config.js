/* ==========================================================================
   PocketWeb — Centralized Firebase & Business Configuration
   Project: pocketweb-billing-software
   ========================================================================== */

const firebaseConfig = {
  apiKey: "AIzaSyCqQiqSbOz2T7XKVP0ciay464mGBlhPhuQ",
  authDomain: "pocketweb-billing-software.firebaseapp.com",
  projectId: "pocketweb-billing-software",
  storageBucket: "pocketweb-billing-software.firebasestorage.app",
  messagingSenderId: "41225497097",
  appId: "1:41225497097:web:638935da85b92fda88a6d8",
  measurementId: "G-4LVMNQHDS8"
};

let pwApp = null;
let pwAuth = null;
let pwDb = null;
let pwFirebaseInitError = "";

try {
  if (typeof firebase !== "undefined") {
    pwApp = firebase.apps.length ? firebase.app() : firebase.initializeApp(firebaseConfig);
    pwAuth = firebase.auth();
    pwDb = firebase.firestore();
  } else {
    pwFirebaseInitError = "Firebase SDK લોડ થઈ નથી. કૃપા કરીને ઇન્ટરનેટ કનેક્શન તપાસો.";
  }
} catch (err) {
  pwFirebaseInitError = err.message || "Firebase initialize થઈ શક્યું નથી.";
  console.warn("Firebase init error:", err);
}

// Friendly Gujarati helper for Firebase Auth error codes
function getFriendlyAuthError(err) {
  const code = (err && err.code) || "";
  const map = {
    "auth/operation-not-allowed":
      "Firebase Console → Authentication → Sign-in method માં જઈને Google અને Email/Password ને Enable કરો.",
    "auth/unauthorized-domain":
      `આ ડોમેન (${window.location.hostname || "local file"}) Authorized નથી. Firebase Console → Authentication → Settings → Authorized domains માં "daxchauhan200-dot.github.io" ઉમેરો. (નોંધ: ફાઈલને સીધી double-click થી ખોલવાને બદલે GitHub Pages લિંકથી ખોલો.)`,
    "auth/popup-blocked":
      "બ્રાઉઝરે Google લોગિન પોપઅપ બ્લોક કર્યું છે. કૃપા કરીને પોપઅપ Allow કરો અથવા નીચે ઈમેલ/પાસવર્ડથી લોગિન કરો.",
    "auth/popup-closed-by-user":
      "Google લોગિન વિન્ડો બંધ થઈ ગઈ હતી. કૃપા કરીને ફરી પ્રયત્ન કરો.",
    "auth/invalid-credential":
      "ઈમેલ અથવા પાસવર્ડ ખોટો છે. કૃપા કરીને ફરી તપાસો અથવા Sign Up થી નવું એકાઉન્ટ બનાવો.",
    "auth/user-not-found":
      "આ ઈમેલથી કોઈ એકાઉન્ટ મળ્યું નથી. પહેલા 'Create Account / Sign Up' પસંદ કરો.",
    "auth/wrong-password":
      "પાસવર્ડ ખોટો છે. ફરી પ્રયત્ન કરો અથવા 'Forgot Password' વાપરો.",
    "auth/email-already-in-use":
      "આ ઈમેલ પહેલેથી રજિસ્ટર છે. સીધું 'Login' ટેબમાંથી સાઈન ઇન કરો.",
    "auth/weak-password":
      "પાસવર્ડ ઓછામાં ઓછો 6 અક્ષરનો હોવો જોઈએ.",
    "auth/network-request-failed":
      "ઇન્ટરનેટ કનેક્શન અથવા Firebase સર્વર સુધી પહોંચી શકાયું નથી."
  };
  return map[code] || (err && err.message) || "લોગિન કરવામાં અજાણી ભૂલ આવી.";
}

const POCKETWEB_CONFIG = {
  brandName: "PocketWeb",
  tagline: "Digital Commerce Systems",
  founderName: "Dax Chauhan",
  founderRole: "Founder & Lead Web Architect",
  whatsappPrimary: "918980370599",
  phones: ["8980370599", "9033002275", "8140585895"],
  email: "daxchauhan200@gmail.com",
  websiteUrl: "https://daxchauhan200-dot.github.io/PocketWeb/",
  adminEmails: ["daxchauhan200@gmail.com"]
};

const DEFAULT_PROJECTS = [
  {
    id: "rk-enterprise",
    title: "RK Enterprise",
    category: "Business Sites",
    tag: "Corporate & Catalog",
    description: "મોડર્ન બિઝનેસ વેબસાઈટ અને પ્રોડક્ટ કેટલોગ કે જે મોબાઈલ અને ડેસ્કટોપ બંને પર ઝડપી અને વિશ્વસનીય દેખાય છે.",
    impact: "ગ્રાહકો હવે સીધા WhatsApp પરથી પ્રોડક્ટની પૂછપરછ કરી શકે છે અને બ્રાન્ડ વિશ્વસનીયતા વધી છે.",
    liveUrl: "https://daxchauhan200-dot.github.io/RK-enterprise-/",
    views: 184,
    likes: 42,
    accent: "#1d4ed8"
  },
  {
    id: "shree-shiv-shakti",
    title: "શ્રી શિવ શક્તિ જ્વેલરી",
    category: "E-commerce",
    tag: "Jewelry Storefront",
    description: "બ્રાસ, સિલ્વર અને ઈમિટેશન જ્વેલરી મેન્યુફેક્ચરિંગ અને હોલસેલ વેચાણ માટે પ્રીમિયમ ડિજિટલ શોરૂમ.",
    impact: "ડિજિટલ કેટલોગ અને WhatsApp ઓર્ડર લિંકથી બહારગામના ગ્રાહકોને ડિઝાઇન બતાવવું સરળ બન્યું.",
    liveUrl: "",
    views: 256,
    likes: 68,
    accent: "#0f2942"
  },
  {
    id: "jay-balvi-fashion",
    title: "Jay Balvi Fashion",
    category: "E-commerce",
    tag: "Fashion & Retail",
    description: "ફેશન અને રિટેલ બિઝનેસ માટે ક્લીન, મોબાઈલ-ફર્સ્ટ પ્રોડક્ટ ડિસ્પ્લે અને સીધું ઓર્ડર ઇન્ટિગ્રેશન.",
    impact: "સોશિયલ મીડિયા પરથી આવતા ગ્રાહકો હવે એક જ ક્લિકમાં ઓર્ડર અને ઈન્ક્વાયરી મોકલી શકે છે.",
    liveUrl: "",
    views: 149,
    likes: 37,
    accent: "#0369a1"
  },
  {
    id: "pocketweb-billing",
    title: "PocketWeb Billing Software",
    category: "Tools / Billing",
    tag: "Firebase Web App",
    description: "ગુજરાતી ઈન્ટરફેસ સાથેનું સ્માર્ટ બિલિંગ, ક્લાયન્ટ લેજર, PDF પ્રિન્ટ અને CSV એક્સપોર્ટ વેબ સોફ્ટવેર.",
    impact: "મેન્યુઅલ હિસાબ-કિતાબની ઝંઝટ દૂર થઈ અને ગમે ત્યાંથી Firebase માંથી સુરક્ષિત ડેટા એક્સેસ મળે છે.",
    liveUrl: "https://daxchauhan200-dot.github.io/PocketWeb/",
    views: 312,
    likes: 89,
    accent: "#059669"
  }
];

const DEFAULT_REVIEWS = [
  {
    id: "rev-1",
    name: "પરાગભાઈ",
    business: "શ્રી શિવ શક્તિ જ્વેલરી",
    rating: 5,
    comment: "અમારા બિઝનેસ માટે જે ડિજિટલ કેટલોગ અને WhatsApp સિસ્ટમ બનાવી છે તે ખૂબ જ પ્રોફેશનલ અને વાપરવામાં સરળ છે.",
    approved: true
  },
  {
    id: "rev-2",
    name: "RK Enterprise Team",
    business: "RK Enterprise",
    rating: 5,
    comment: "સમયસર કામ અને મોબાઈલમાં એકદમ સ્મૂધ ચાલતી વેબસાઈટ મળી. ગ્રાહકો તરફથી સારો પ્રતિસાદ મળી રહ્યો છે.",
    approved: true
  },
  {
    id: "rev-3",
    name: "Jay Balvi Store",
    business: "Jay Balvi Fashion",
    rating: 5,
    comment: "નવી ડિઝાઇનથી અમારી ઓનલાઈન ઈન્ક્વાયરી વધી છે. WhatsApp ડાયરેક્ટ બટનથી ઓર્ડર લેવાનું બહુ ઝડપી બન્યું.",
    approved: true
  }
];
