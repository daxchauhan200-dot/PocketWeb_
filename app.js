/* ==========================================================================
   PocketWeb Main Application Logic
   Features: Dynamic Firestore Portfolio, Device Mockups, Live Preview Modal,
             Firebase Auth (Google + Email), Wishlist, Order Tracking,
             Client Reviews, WhatsApp Lead System
   ========================================================================== */

let allProjects = [...DEFAULT_PROJECTS];
let activeFilter = "All";
let currentUser = null;
let likedProjectIds = new Set(JSON.parse(localStorage.getItem("pw_likes") || "[]"));
let selectedRating = 5;

function showToast(msg) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => el.classList.remove("show"), 3200);
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function openModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.add("open");
}

function closeModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove("open");
}

function buildWhatsAppUrl(text) {
  return `https://wa.me/${POCKETWEB_CONFIG.whatsappPrimary}?text=${encodeURIComponent(text)}`;
}

/* --------------------------------------------------------------------------
   Language Switcher
   -------------------------------------------------------------------------- */
function initLanguageSelector() {
  const sel = document.getElementById("langSelect");
  if (!sel) return;
  sel.innerHTML = PW_LANGUAGES.map(
    (l) => `<option value="${l.code}">${l.label}</option>`
  ).join("");
  sel.value = currentLang;
  sel.addEventListener("change", (e) => {
    applyLanguage(e.target.value);
    renderProjects();
  });
  applyLanguage(currentLang);
}

/* --------------------------------------------------------------------------
   Portfolio Loading (Firestore + Safe Fallback)
   -------------------------------------------------------------------------- */
async function loadProjects() {
  if (pwDb) {
    try {
      const snap = await pwDb.collection("projects").get();
      if (!snap.empty) {
        allProjects = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      }
    } catch (err) {
      console.warn("Using default projects (Firestore unavailable):", err.message);
    }
  }
  renderProjects();
}

function renderMockScreen(project, isMobile) {
  const img = isMobile ? (project.mobileImage || project.desktopImage) : project.desktopImage;
  if (img) {
    return `<img src="${escapeHtml(img)}" alt="${escapeHtml(project.title)}" loading="lazy">`;
  }
  return `
    <div class="mock-ui">
      <div class="mock-ui-header">
        <span>${escapeHtml(project.title)}</span>
        <span class="mock-ui-pill">${escapeHtml(project.tag || project.category)}</span>
      </div>
      <div class="mock-ui-hero">
        <h4>${escapeHtml(project.title)}</h4>
        <p>${escapeHtml((project.description || "").slice(0, 72))}</p>
      </div>
      <div class="mock-ui-bars">
        <div class="mock-ui-box"></div>
        <div class="mock-ui-box"></div>
        <div class="mock-ui-box"></div>
      </div>
    </div>
  `;
}

function renderProjects() {
  const grid = document.getElementById("portfolioGrid");
  if (!grid) return;

  const filtered = activeFilter === "All"
    ? allProjects
    : allProjects.filter((p) => (p.category || "").toLowerCase() === activeFilter.toLowerCase());

  if (!filtered.length) {
    grid.innerHTML = `<div class="glass-card" style="padding:36px;text-align:center;grid-column:1/-1;color:var(--text-muted);">આ કેટેગરીમાં હજી કોઈ પ્રોજેક્ટ નથી.</div>`;
    return;
  }

  grid.innerHTML = filtered.map((p) => {
    const isLiked = likedProjectIds.has(p.id);
    const waMsg = `નમસ્તે Dax bhai, મને PocketWeb પરથી "${p.title}" જેવી વેબસાઈટ બનાવવા અંગે માહિતી જોઈએ છે.`;
    return `
      <article class="glass-card project-card">
        <div class="project-mockup-wrap">
          <div class="device-mockup-combo">
            <div style="width:92%;">
              <div class="laptop-frame">
                <div class="laptop-topbar">
                  <span class="dot red"></span>
                  <span class="dot yellow"></span>
                  <span class="dot green"></span>
                </div>
                <div class="laptop-screen">${renderMockScreen(p, false)}</div>
              </div>
              <div class="laptop-base"></div>
            </div>
            <div class="phone-frame">
              <div class="phone-notch"></div>
              <div class="phone-screen">${renderMockScreen(p, true)}</div>
            </div>
          </div>
        </div>

        <div class="project-meta">
          <span class="project-cat-badge">${escapeHtml(p.category || "Web")}</span>
          <div class="project-stats">
            <span title="Views">👁 <strong id="views-${escapeHtml(p.id)}">${Number(p.views || 0)}</strong></span>
            <button class="like-btn ${isLiked ? "liked" : ""}" onclick="toggleLike('${escapeHtml(p.id)}')">
              <span>${isLiked ? "❤️" : "🤍"}</span>
              <strong id="likes-${escapeHtml(p.id)}">${Number(p.likes || 0)}</strong>
            </button>
          </div>
        </div>

        <div>
          <h3 class="project-title">${escapeHtml(p.title)}</h3>
          <p class="project-desc">${escapeHtml(p.description)}</p>
          <div class="project-impact">
            <strong>${t("label_impact")}</strong> ${escapeHtml(p.impact || "ગ્રાહક માટે ઝડપી અને વિશ્વસનીય ઓનલાઈન હાજરી.")}
          </div>
        </div>

        <div class="project-actions">
          <button class="btn btn-primary btn-sm" onclick="openPreview('${escapeHtml(p.id)}')">
            ${t("btn_live_preview")}
          </button>
          ${p.liveUrl ? `<a class="btn btn-glass btn-sm" href="${escapeHtml(p.liveUrl)}" target="_blank" rel="noopener">${t("btn_open_site")} ↗</a>` : ""}
          <a class="btn btn-whatsapp btn-sm" href="${buildWhatsAppUrl(waMsg)}" target="_blank" rel="noopener">WhatsApp</a>
        </div>
      </article>
    `;
  }).join("");
}

function initFilters() {
  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeFilter = btn.getAttribute("data-filter") || "All";
      renderProjects();
    });
  });
}

/* --------------------------------------------------------------------------
   Live Views & Likes Tracker
   -------------------------------------------------------------------------- */
async function toggleLike(projectId) {
  const proj = allProjects.find((p) => p.id === projectId);
  if (!proj) return;

  const alreadyLiked = likedProjectIds.has(projectId);
  const delta = alreadyLiked ? -1 : 1;

  if (alreadyLiked) {
    likedProjectIds.delete(projectId);
  } else {
    likedProjectIds.add(projectId);
  }

  proj.likes = Math.max(0, Number(proj.likes || 0) + delta);
  localStorage.setItem("pw_likes", JSON.stringify([...likedProjectIds]));
  renderProjects();

  if (pwDb) {
    try {
      await pwDb.collection("projects").doc(projectId).update({
        likes: firebase.firestore.FieldValue.increment(delta)
      });
      if (currentUser) {
        const userRef = pwDb.collection("users").doc(currentUser.uid);
        await userRef.set({
          email: currentUser.email,
          savedProjects: alreadyLiked
            ? firebase.firestore.FieldValue.arrayRemove(projectId)
            : firebase.firestore.FieldValue.arrayUnion(projectId)
        }, { merge: true });
      }
    } catch (err) {
      console.warn("Like sync skipped:", err.message);
    }
  }
  showToast(alreadyLiked ? "વિશલિસ્ટમાંથી દૂર કર્યું." : "❤️ પ્રોજેક્ટ લાઈક & સેવ થઈ ગયો!");
}

async function openPreview(projectId) {
  const proj = allProjects.find((p) => p.id === projectId);
  if (!proj) return;

  // Increment live view count
  proj.views = Number(proj.views || 0) + 1;
  const viewEl = document.getElementById(`views-${projectId}`);
  if (viewEl) viewEl.textContent = proj.views;

  if (pwDb) {
    try {
      pwDb.collection("projects").doc(projectId).update({
        views: firebase.firestore.FieldValue.increment(1)
      }).catch(() => {});
    } catch (_) {}
  }

  document.getElementById("previewTitle").textContent = proj.title;
  const externalBtn = document.getElementById("previewExternalLink");
  const frame = document.getElementById("previewIframe");
  const fallback = document.getElementById("previewFallback");

  if (proj.liveUrl) {
    externalBtn.href = proj.liveUrl;
    externalBtn.style.display = "inline-flex";
    frame.src = proj.liveUrl;
    frame.style.display = "block";
    fallback.style.display = "none";
  } else {
    externalBtn.style.display = "none";
    frame.style.display = "none";
    frame.src = "about:blank";
    fallback.style.display = "flex";
    fallback.innerHTML = `
      <div style="text-align:center;padding:28px;max-width:460px;margin:auto;">
        <img src="${escapeHtml(proj.desktopImage || 'assets/service-ecommerce.png')}" alt="${escapeHtml(proj.title)}" style="width:100%;border-radius:12px;margin-bottom:16px;border:1px solid var(--border-subtle);" />
        <h3 style="margin-bottom:8px;">${escapeHtml(proj.title)}</h3>
        <p style="color:var(--text-secondary);font-size:0.92rem;margin-bottom:16px;">${escapeHtml(proj.description)}</p>
        <a class="btn btn-whatsapp btn-sm" href="${buildWhatsAppUrl(`નમસ્તે, મને "${proj.title}" નો લાઈવ ડેમો જોવા માંગુ છું.`)}" target="_blank" rel="noopener">WhatsApp પર લાઈવ ડેમો માંગો</a>
      </div>
    `;
  }

  setPreviewMode("desktop");
  openModal("previewModal");
}

function setPreviewMode(mode) {
  const shell = document.getElementById("previewShell");
  if (!shell) return;
  shell.className = "preview-frame-shell";
  if (mode === "tablet") shell.classList.add("tablet");
  if (mode === "mobile") shell.classList.add("mobile");

  document.querySelectorAll(".vp-btn").forEach((b) => {
    b.classList.toggle("active", b.getAttribute("data-vp") === mode);
  });
}

/* --------------------------------------------------------------------------
   Client Reviews / Testimonials (Firestore + Live Submit for Logged-In Users)
   -------------------------------------------------------------------------- */
async function loadReviews() {
  let reviews = [...DEFAULT_REVIEWS];
  if (pwDb) {
    try {
      const snap = await pwDb.collection("reviews").orderBy("createdAt", "desc").limit(12).get();
      if (!snap.empty) {
        const fetched = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .filter((r) => r.approved !== false);
        if (fetched.length) reviews = fetched;
      }
    } catch (err) {
      console.warn("Using default reviews:", err.message);
    }
  }

  const grid = document.getElementById("reviewsGrid");
  if (!grid) return;

  grid.innerHTML = reviews.map((r) => `
    <div class="glass-card review-card">
      <div class="stars">${"★".repeat(Math.min(5, Math.max(1, Number(r.rating || 5))))}${"☆".repeat(Math.max(0, 5 - Number(r.rating || 5)))}</div>
      <p class="review-text">"${escapeHtml(r.comment)}"</p>
      <div class="review-author">
        ${escapeHtml(r.name || "Client")}
        <span>${escapeHtml(r.business || "Verified Client")}</span>
      </div>
    </div>
  `).join("");
}

function initStarPicker() {
  const stars = document.querySelectorAll("#starPicker span");
  stars.forEach((s) => {
    s.addEventListener("click", () => {
      selectedRating = Number(s.getAttribute("data-star") || 5);
      stars.forEach((item) => {
        item.classList.toggle("active", Number(item.getAttribute("data-star")) <= selectedRating);
      });
    });
  });
}

async function submitReview(e) {
  e.preventDefault();
  if (!currentUser) {
    openModal("authModal");
    showToast("રિવ્યુ આપવા માટે પહેલા સાઈન ઇન કરો.");
    return;
  }

  const biz = document.getElementById("revBusiness").value.trim();
  const comment = document.getElementById("revComment").value.trim();
  if (!comment) return;

  const payload = {
    uid: currentUser.uid,
    email: currentUser.email,
    name: currentUser.displayName || currentUser.email.split("@")[0],
    business: biz || "PocketWeb Client",
    rating: selectedRating,
    comment,
    approved: true,
    createdAt: new Date().toISOString()
  };

  if (pwDb) {
    try {
      await pwDb.collection("reviews").add(payload);
      document.getElementById("reviewForm").reset();
      showToast("તમારો રિવ્યુ સફળતાપૂર્વક સેવ થઈ ગયો! આભાર.");
      loadReviews();
    } catch (err) {
      showToast("રિવ્યુ સેવ કરવામાં ભૂલ: " + err.message);
    }
  }
}

/* --------------------------------------------------------------------------
   Lead Form -> Firestore Save + Pre-typed WhatsApp Message
   -------------------------------------------------------------------------- */
async function submitLeadForm(e) {
  e.preventDefault();
  const name = document.getElementById("leadName").value.trim();
  const phone = document.getElementById("leadPhone").value.trim();
  const business = document.getElementById("leadBiz").value.trim();
  const service = document.getElementById("leadService").value;
  const message = document.getElementById("leadMsg").value.trim();

  if (!name || !phone) {
    showToast("કૃપા કરીને નામ અને WhatsApp નંબર લખો.");
    return;
  }

  const inquiry = {
    name,
    phone,
    business: business || "-",
    service,
    message: message || "-",
    status: "Pending",
    userUid: currentUser ? currentUser.uid : null,
    userEmail: currentUser ? currentUser.email : null,
    createdAt: new Date().toISOString()
  };

  if (pwDb) {
    try {
      await pwDb.collection("inquiries").add(inquiry);
    } catch (err) {
      console.warn("Inquiry Firestore save error:", err.message);
    }
  }

  const waText =
    `નમસ્તે Dax bhai (PocketWeb),\n` +
    `હું નવી વેબસાઈટ માટે ઈન્ક્વાયરી કરવા માંગુ છું:\n\n` +
    `• નામ: ${name}\n` +
    `• WhatsApp: ${phone}\n` +
    `• બિઝનેસ: ${business || "-"}\n` +
    `• સર્વિસ: ${service}\n` +
    `• વિગત: ${message || "-"}`;

  showToast("ઈન્ક્વાયરી Firebase માં સેવ થઈ ગઈ! WhatsApp ખુલી રહ્યું છે...");
  window.open(buildWhatsAppUrl(waText), "_blank", "noopener");
  document.getElementById("leadForm").reset();
}

function quickSelectService(serviceName) {
  const select = document.getElementById("leadService");
  if (select) select.value = serviceName;
  document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
}

/* --------------------------------------------------------------------------
   Firebase Authentication (Google + Email/Password)
   -------------------------------------------------------------------------- */
function initAuth() {
  if (!pwAuth) return;

  pwAuth.onAuthStateChanged(async (user) => {
    currentUser = user;
    const authBtn = document.getElementById("authNavBtn");
    const reviewGate = document.getElementById("reviewLoginGate");
    const reviewFormWrap = document.getElementById("reviewFormWrap");

    if (user) {
      const displayName = user.displayName || user.email.split("@")[0];
      const avatar = user.photoURL
        ? `<img src="${escapeHtml(user.photoURL)}" alt="${escapeHtml(displayName)}" />`
        : `<span class="user-avatar-fallback">${escapeHtml(displayName.charAt(0).toUpperCase())}</span>`;

      authBtn.className = "user-chip";
      authBtn.innerHTML = `${avatar}<span>${escapeHtml(displayName.split(" ")[0])}</span>`;
      authBtn.onclick = () => {
        loadUserDashboard();
        openModal("dashboardModal");
      };

      if (reviewGate) reviewGate.style.display = "none";
      if (reviewFormWrap) reviewFormWrap.style.display = "block";

      // Load saved wishlist from Firestore
      if (pwDb) {
        try {
          const doc = await pwDb.collection("users").doc(user.uid).get();
          if (doc.exists && Array.isArray(doc.data().savedProjects)) {
            doc.data().savedProjects.forEach((id) => likedProjectIds.add(id));
            localStorage.setItem("pw_likes", JSON.stringify([...likedProjectIds]));
            renderProjects();
          }
        } catch (_) {}
      }
    } else {
      authBtn.className = "btn btn-primary btn-sm";
      authBtn.textContent = t("btn_signin");
      authBtn.onclick = () => openModal("authModal");

      if (reviewGate) reviewGate.style.display = "block";
      if (reviewFormWrap) reviewFormWrap.style.display = "none";
    }
  });
}

async function signInWithGoogle() {
  if (!pwAuth) return showToast("Firebase Auth ઉપલબ્ધ નથી.");
  try {
    const provider = new firebase.auth.GoogleAuthProvider();
    await pwAuth.signInWithPopup(provider);
    closeModal("authModal");
    showToast("Google થી સફળતાપૂર્વક સાઈન ઇન થઈ ગયું!");
  } catch (err) {
    showToast("Google સાઈન ઇન ભૂલ: " + err.message);
  }
}

async function handleEmailAuth(e) {
  e.preventDefault();
  if (!pwAuth) return;
  const mode = document.getElementById("authMode").value;
  const email = document.getElementById("authEmail").value.trim();
  const password = document.getElementById("authPassword").value;

  try {
    if (mode === "signup") {
      await pwAuth.createUserWithEmailAndPassword(email, password);
      showToast("તમારું એકાઉન્ટ બની ગયું!");
    } else {
      await pwAuth.signInWithEmailAndPassword(email, password);
      showToast("સફળતાપૂર્વક લોગિન થઈ ગયું!");
    }
    closeModal("authModal");
  } catch (err) {
    showToast("ઓથેન્ટિકેશન ભૂલ: " + err.message);
  }
}

async function signOutUser() {
  if (!pwAuth) return;
  await pwAuth.signOut();
  closeModal("dashboardModal");
  showToast("તમે સાઈન આઉટ થઈ ગયા.");
}

async function loadUserDashboard() {
  if (!currentUser) return;
  document.getElementById("dashUserEmail").textContent = currentUser.email;

  // Render Wishlist
  const wishEl = document.getElementById("dashWishlist");
  const saved = allProjects.filter((p) => likedProjectIds.has(p.id));
  wishEl.innerHTML = saved.length
    ? saved.map((p) => `
        <div class="dash-item" style="display:flex;justify-content:space-between;align-items:center;gap:12px;">
          <div>
            <strong>${escapeHtml(p.title)}</strong>
            <div style="color:var(--text-muted);font-size:0.8rem;">${escapeHtml(p.category)}</div>
          </div>
          <button class="btn btn-glass btn-sm" onclick="closeModal('dashboardModal');openPreview('${escapeHtml(p.id)}')">જુઓ</button>
        </div>
      `).join("")
    : `<div class="dash-item" style="color:var(--text-muted);">હજી કોઈ પ્રોજેક્ટ લાઈક/સેવ કર્યો નથી.</div>`;

  // Load User Inquiries / Order Status
  const inqEl = document.getElementById("dashInquiries");
  inqEl.innerHTML = `<div class="dash-item" style="color:var(--text-muted);">લોડ થઈ રહ્યું છે...</div>`;
  if (pwDb) {
    try {
      const snap = await pwDb
        .collection("inquiries")
        .where("userUid", "==", currentUser.uid)
        .get();

      if (snap.empty) {
        inqEl.innerHTML = `<div class="dash-item" style="color:var(--text-muted);">તમારી હજી કોઈ ઈન્ક્વાયરી નથી.</div>`;
      } else {
        const items = snap.docs
          .map((d) => d.data())
          .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));

        inqEl.innerHTML = items.map((inq) => {
          const st = (inq.status || "Pending").toLowerCase();
          const cls = st === "completed" ? "status-completed" : st === "in progress" ? "status-progress" : "status-pending";
          return `
            <div class="dash-item">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
                <strong>${escapeHtml(inq.service)}</strong>
                <span class="status-pill ${cls}">${escapeHtml(inq.status || "Pending")}</span>
              </div>
              <div style="color:var(--text-secondary);font-size:0.83rem;">${escapeHtml(inq.business)} — ${escapeHtml(inq.message)}</div>
            </div>
          `;
        }).join("");
      }
    } catch (err) {
      inqEl.innerHTML = `<div class="dash-item" style="color:var(--text-muted);">સ્ટેટસ લોડ કરવામાં ભૂલ: ${escapeHtml(err.message)}</div>`;
    }
  }
}

function switchAuthTab(mode) {
  document.getElementById("authMode").value = mode;
  document.getElementById("tabLogin").classList.toggle("active", mode === "login");
  document.getElementById("tabSignup").classList.toggle("active", mode === "signup");
  document.getElementById("authSubmitBtn").textContent = mode === "signup" ? "નવું એકાઉન્ટ બનાવો" : "ઈમેલથી લોગિન કરો";
}

function switchDashTab(tab) {
  document.getElementById("dashTabInq").classList.toggle("active", tab === "inquiries");
  document.getElementById("dashTabWish").classList.toggle("active", tab === "wishlist");
  document.getElementById("dashInquiries").style.display = tab === "inquiries" ? "grid" : "none";
  document.getElementById("dashWishlist").style.display = tab === "wishlist" ? "grid" : "none";
}

/* --------------------------------------------------------------------------
   Boot
   -------------------------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", () => {
  initLanguageSelector();
  initFilters();
  initStarPicker();
  initAuth();
  loadProjects();
  loadReviews();

  document.getElementById("menuToggle")?.addEventListener("click", () => {
    document.getElementById("navLinks")?.classList.toggle("open");
  });

  document.querySelectorAll("#navLinks a").forEach((a) => {
    a.addEventListener("click", () => {
      document.getElementById("navLinks")?.classList.remove("open");
    });
  });

  document.getElementById("leadForm")?.addEventListener("submit", submitLeadForm);
  document.getElementById("reviewForm")?.addEventListener("submit", submitReview);
  document.getElementById("emailAuthForm")?.addEventListener("submit", handleEmailAuth);
});
