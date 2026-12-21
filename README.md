# PocketWeb — Complete Website & Hidden Admin Panel

આ ZIP ફાઈલમાં PocketWeb વેબસાઈટનો સંપૂર્ણ, GitHub Pages પર સીધો અપલોડ કરી શકાય તેવો કોડ છે.

## 1. ફાઈલ સ્ટ્રક્ચર
- `index.html` — મુખ્ય વેબસાઈટ (ડાર્ક ગ્લાસમોર્ફિઝમ થીમ, ડિવાઇસ મોકઅપ્સ, 9 ભાષાઓ, Firebase Auth, WhatsApp લીડ ફોર્મ). **અહીં એડમિન પેનલનું કોઈ જ બટન કે લિંક નથી.**
- `admin-pw-control-7x9k.html` — તમારી **સિક્રેટ એડમિન પેનલ** (ફક્ત સીધી URL થી ખુલશે). તમે આ ફાઈલનું નામ બદલીને વધુ સિક્રેટ પણ રાખી શકો છો.
- `js/firebase-config.js` — તમારો આપેલો `firebaseConfig` (`pocketweb-billing-software`) અહીં પહેલેથી સેટ કરેલો છે.
- `js/i18n.js` — ગુજરાતી, અંગ્રેજી, હિન્દી અને અન્ય 6 ભારતીય પ્રાદેશિક ભાષાઓનું ટ્રાન્સલેશન એન્જિન.
- `assets/` — E-commerce, Corporate Website, Business Portal માટેના પ્રીમિયમ વિઝ્યુઅલ્સ અને તમારું વિઝિટિંગ કાર્ડ.
- `firestore.rules` — Firebase Firestore માટેના સિક્યોરિટી રૂલ્સ.

## 2. GitHub Pages પર કેવી રીતે અપલોડ કરવું
1. ZIP ને Extract (Unzip) કરો.
2. અંદરની બધી ફાઈલો અને ફોલ્ડર્સ (`index.html`, `css/`, `js/`, `assets/`, `admin-pw-control-7x9k.html`) તમારા `PocketWeb` GitHub repository માં અપલોડ કરો.
3. GitHub Pages પર વેબસાઈટ લાઈવ થઈ જશે:
   - **મુખ્ય સાઈટ:** `https://daxchauhan200-dot.github.io/PocketWeb/`
   - **સિક્રેટ એડમિન પેનલ:** `https://daxchauhan200-dot.github.io/PocketWeb/admin-pw-control-7x9k.html`

## 3. Firebase સેટઅપ (ફક્ત 2 મિનિટ)
1. **Firebase Console** (`pocketweb-billing-software`) ખોલો.
2. **Authentication → Sign-in method** માં જઈને **Google** અને **Email/Password** બંને Enable કરો.
3. **Authentication → Settings → Authorized domains** માં `daxchauhan200-dot.github.io` ઉમેરો.
4. **Firestore Database → Rules** માં જઈને `firestore.rules` ફાઈલનો કોડ પેસ્ટ કરીને Publish કરો.
5. તમારી સિક્રેટ એડમિન પેનલ ખોલીને `daxchauhan200@gmail.com` થી લોગિન કરો અને ઉપર **"⚡ Seed Default Projects"** બટન દબાવો — બધા પ્રોજેક્ટ્સ તરત જ Firestore માં સેવ થઈ જશે!
