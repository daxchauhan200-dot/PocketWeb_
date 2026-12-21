/* ==========================================================================
   PocketWeb Firebase Configuration & Shared Constants
   Note: Keep admin emails private inside Admin Panel logic only.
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

// Initialize Firebase (compat SDK loaded via CDN)
let pwApp = null;
let pwAuth = null;
let pwDb = null;

try {
  if (typeof firebase !== "undefined") {
    pwApp = firebase.apps.length ? firebase.app() : firebase.initializeApp(firebaseConfig);
    pwAuth = firebase.auth();
    pwDb = firebase.firestore();
  }
} catch (err) {
  console.warn("Firebase initialization warning:", err.message);
}

// Business & Contact Configuration (Verified from Visiting Card)
const POCKETWEB_CONFIG = {
  brandName: "PocketWeb",
  founderName: "Dax Chauhan",
  founderRole: "Founder & Lead Web Architect",
  whatsappPrimary: "918980370599",
  phones: ["8980370599", "9033002275", "8140585895"],
  email: "daxchauhan200@gmail.com",
  websiteUrl: "https://daxchauhan200-dot.github.io/PocketWeb/",
  adminEmails: ["daxchauhan200@gmail.com"]
};

// Default Portfolio Projects (Used both as fallback & 1-click Firestore seed)
const DEFAULT_PROJECTS = [
  {
    id: "rk-enterprise",
    title: "RK Enterprise",
    category: "Business Sites",
    tag: "Corporate & Catalog",
    description: "મોડર્ન બિઝનેસ વેબસાઈટ અને પ્રોડક્ટ કેટલોગ કે જે મોબાઈલ અને ડેસ્કટોપ બંને પર ઝડપી અને આકર્ષક દેખાય છે.",
    impact: "ગ્રાહકો હવે સીધા WhatsApp પરથી પ્રોડક્ટની પૂછપરછ કરી શકે છે અને બ્રાન્ડ વિશ્વસનીયતા વધી છે.",
    liveUrl: "https://daxchauhan200-dot.github.io/RK-enterprise-/",
    desktopImage: "assets/service-corporate.png",
    mobileImage: "assets/service-corporate.png",
    views: 184,
    likes: 42,
    featured: true,
    accent: "#38bdf8"
  },
  {
    id: "shree-shiv-shakti",
    title: "શ્રી શિવ શક્તિ જ્વેલરી",
    category: "E-commerce",
    tag: "Jewelry Storefront",
    description: "બ્રાસ, સિલ્વર અને ઈમિટેશન જ્વેલરી મેન્યુફેક્ચરિંગ અને હોલસેલ વેચાણ માટે પ્રીમિયમ ડિજિટલ શોરૂમ.",
    impact: "ડિજિટલ કેટલોગ અને WhatsApp ઓર્ડર લિંકથી બહારગામના ગ્રાહકોને ડિઝાઇન બતાવવું સરળ બન્યું.",
    liveUrl: "",
    desktopImage: "assets/service-ecommerce.png",
    mobileImage: "assets/service-ecommerce.png",
    views: 256,
    likes: 68,
    featured: true,
    accent: "#a855f7"
  },
  {
    id: "jay-balvi-fashion",
    title: "Jay Balvi Fashion",
    category: "E-commerce",
    tag: "Fashion & Retail",
    description: "ફેશન અને રિટેલ બિઝનેસ માટે ક્લીન, મોબાઈલ-ફર્સ્ટ પ્રોડક્ટ ડિસ્પ્લે અને સીધું ઓર્ડર ઇન્ટિગ્રેશન.",
    impact: "સોશિયલ મીડિયા પરથી આવતા ગ્રાહકો હવે એક જ ક્લિકમાં ઓર્ડર અને ઈન્ક્વાયરી મોકલી શકે છે.",
    liveUrl: "",
    desktopImage: "assets/service-ecommerce.png",
    mobileImage: "assets/service-ecommerce.png",
    views: 149,
    likes: 37,
    featured: false,
    accent: "#6366f1"
  },
  {
    id: "pocketweb-billing",
    title: "PocketWeb Billing Software",
    category: "Tools / Billing",
    tag: "Firebase Web App",
    description: "ગુજરાતી ઈન્ટરફેસ સાથેનું સ્માર્ટ બિલિંગ, ક્લાયન્ટ લેજર, બેલેન્સ ટ્રેકિંગ અને CSV એક્સપોર્ટ વેબ સોફ્ટવેર.",
    impact: "મેન્યુઅલ હિસાબ-કિતાબની ઝંઝટ દૂર થઈ અને ગમે ત્યાંથી Firebase માંથી સુરક્ષિત ડેટા એક્સેસ મળે છે.",
    liveUrl: "https://daxchauhan200-dot.github.io/PocketWeb/",
    desktopImage: "assets/service-portal.png",
    mobileImage: "assets/service-portal.png",
    views: 312,
    likes: 89,
    featured: true,
    accent: "#10b981"
  }
];

// Default Testimonials (Shown when Firestore reviews collection is empty)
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
