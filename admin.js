/* ==========================================================================
   PocketWeb Hidden Admin Control Panel Logic
   Access ONLY via direct manual URL: admin-pw-control-7x9k.html
   ========================================================================== */

let adminUser = null;

function toast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(window.__admToast);
  window.__admToast = setTimeout(() => el.classList.remove("show"), 3200);
}

function esc(s) {
  return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function isAuthorizedAdmin(user) {
  if (!user || !user.email) return false;
  return POCKETWEB_CONFIG.adminEmails.map((e) => e.toLowerCase()).includes(user.email.toLowerCase());
}

function switchAdminTab(tab) {
  ["projects", "inquiries", "reviews"].forEach((t) => {
    document.getElementById(`tab-${t}`).classList.toggle("active", t === tab);
    document.getElementById(`panel-${t}`).style.display = t === tab ? "block" : "none";
  });
}

async function adminGoogleSignIn() {
  try {
    await pwAuth.signInWithPopup(new firebase.auth.GoogleAuthProvider());
  } catch (err) {
    toast("Login error: " + err.message);
  }
}

async function adminEmailSignIn(e) {
  e.preventDefault();
  const email = document.getElementById("admEmail").value.trim();
  const pass = document.getElementById("admPass").value;
  try {
    await pwAuth.signInWithEmailAndPassword(email, pass);
  } catch (err) {
    toast("Login error: " + err.message);
  }
}

async function adminSignOut() {
  await pwAuth.signOut();
}

async function seedDefaultProjects() {
  if (!pwDb) return;
  try {
    const batch = pwDb.batch();
    DEFAULT_PROJECTS.forEach((p) => {
      const ref = pwDb.collection("projects").doc(p.id);
      batch.set(ref, { ...p, updatedAt: new Date().toISOString() }, { merge: true });
    });
    await batch.commit();
    toast("✅ બધા ડિફોલ્ટ પ્રોજેક્ટ્સ Firestore માં સેવ થઈ ગયા!");
    loadAdminData();
  } catch (err) {
    toast("Seed ભૂલ: " + err.message);
  }
}

async function saveProject(e) {
  e.preventDefault();
  const idInput = document.getElementById("projId").value.trim();
  const id = idInput || document.getElementById("projTitle").value.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || `proj-${Date.now()}`;

  const data = {
    title: document.getElementById("projTitle").value.trim(),
    category: document.getElementById("projCategory").value,
    tag: document.getElementById("projTag").value.trim() || "Custom Build",
    description: document.getElementById("projDesc").value.trim(),
    impact: document.getElementById("projImpact").value.trim(),
    liveUrl: document.getElementById("projUrl").value.trim(),
    desktopImage: document.getElementById("projImg").value.trim() || "assets/service-corporate.png",
    mobileImage: document.getElementById("projImg").value.trim() || "assets/service-corporate.png",
    updatedAt: new Date().toISOString()
  };

  if (!idInput) {
    data.views = 0;
    data.likes = 0;
  }

  try {
    await pwDb.collection("projects").doc(id).set(data, { merge: true });
    document.getElementById("projectForm").reset();
    document.getElementById("projId").value = "";
    toast("✅ પ્રોજેક્ટ સેવ થઈ ગયો!");
    loadAdminData();
  } catch (err) {
    toast("Error: " + err.message);
  }
}

async function deleteProject(id) {
  if (!confirm("આ પ્રોજેક્ટ ડિલીટ કરવો છે?")) return;
  try {
    await pwDb.collection("projects").doc(id).delete();
    toast("🗑 પ્રોજેક્ટ ડિલીટ થઈ ગયો.");
    loadAdminData();
  } catch (err) {
    toast("Error: " + err.message);
  }
}

async function updateInquiryStatus(docId, status) {
  try {
    await pwDb.collection("inquiries").doc(docId).update({ status });
    toast("સ્ટેટસ અપડેટ થયું: " + status);
  } catch (err) {
    toast("Error: " + err.message);
  }
}

async function deleteInquiry(docId) {
  if (!confirm("આ ઈન્ક્વાયરી ડિલીટ કરવી છે?")) return;
  await pwDb.collection("inquiries").doc(docId).delete();
  loadAdminData();
}

async function toggleReviewApproval(docId, current) {
  await pwDb.collection("reviews").doc(docId).update({ approved: !current });
  loadAdminData();
}

async function deleteReview(docId) {
  if (!confirm("આ રિવ્યુ ડિલીટ કરવો છે?")) return;
  await pwDb.collection("reviews").doc(docId).delete();
  loadAdminData();
}

async function loadAdminData() {
  if (!pwDb) return;

  try {
    const [pSnap, iSnap, rSnap] = await Promise.all([
      pwDb.collection("projects").get(),
      pwDb.collection("inquiries").get(),
      pwDb.collection("reviews").get()
    ]);

    const projects = pSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
    const inquiries = iSnap.docs.map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
    const reviews = rSnap.docs.map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));

    const totalViews = projects.reduce((sum, p) => sum + Number(p.views || 0), 0);
    document.getElementById("kpiProjects").textContent = projects.length;
    document.getElementById("kpiInquiries").textContent = inquiries.length;
    document.getElementById("kpiReviews").textContent = reviews.length;
    document.getElementById("kpiViews").textContent = totalViews;

    // Render Projects Table
    document.getElementById("adminProjectsBody").innerHTML = projects.length
      ? projects.map((p) => `
          <tr>
            <td><strong>${esc(p.title)}</strong><br><small style="color:var(--text-muted)">${esc(p.id)}</small></td>
            <td>${esc(p.category)}</td>
            <td>👁 ${Number(p.views || 0)} / ❤️ ${Number(p.likes || 0)}</td>
            <td>${p.liveUrl ? `<a href="${esc(p.liveUrl)}" target="_blank" style="color:var(--accent-cyan)">Open ↗</a>` : "—"}</td>
            <td>
              <button class="btn btn-glass btn-sm" onclick="deleteProject('${esc(p.id)}')">Delete</button>
            </td>
          </tr>
        `).join("")
      : `<tr><td colspan="5" style="color:var(--text-muted);">Firestore માં હજી કોઈ પ્રોજેક્ટ નથી. ઉપર "Seed Default Projects" બટન દબાવો!</td></tr>`;

    // Render Inquiries Table
    document.getElementById("adminInquiriesBody").innerHTML = inquiries.length
      ? inquiries.map((inq) => {
          const phoneClean = String(inq.phone || "").replace(/\D/g, "");
          const waLink = phoneClean ? `https://wa.me/${phoneClean.length === 10 ? "91" + phoneClean : phoneClean}` : "#";
          return `
            <tr>
              <td><strong>${esc(inq.name)}</strong><br><small>${esc(inq.business)}</small></td>
              <td>${esc(inq.phone)}<br>${phoneClean ? `<a href="${waLink}" target="_blank" style="color:var(--whatsapp);font-size:0.8rem;">WhatsApp ↗</a>` : ""}</td>
              <td><strong>${esc(inq.service)}</strong><br><small style="color:var(--text-secondary)">${esc(inq.message)}</small></td>
              <td>
                <select class="form-control" style="padding:6px 8px;font-size:0.82rem;" onchange="updateInquiryStatus('${esc(inq.id)}', this.value)">
                  <option ${inq.status === "Pending" ? "selected" : ""}>Pending</option>
                  <option ${inq.status === "In Progress" ? "selected" : ""}>In Progress</option>
                  <option ${inq.status === "Completed" ? "selected" : ""}>Completed</option>
                </select>
              </td>
              <td><button class="btn btn-glass btn-sm" onclick="deleteInquiry('${esc(inq.id)}')">Delete</button></td>
            </tr>
          `;
        }).join("")
      : `<tr><td colspan="5" style="color:var(--text-muted);">હજી કોઈ ગ્રાહક ઈન્ક્વાયરી આવી નથી.</td></tr>`;

    // Render Reviews Table
    document.getElementById("adminReviewsBody").innerHTML = reviews.length
      ? reviews.map((r) => `
          <tr>
            <td><strong>${esc(r.name)}</strong><br><small>${esc(r.business)}</small></td>
            <td style="color:var(--accent-amber)">${"★".repeat(Number(r.rating || 5))}</td>
            <td>${esc(r.comment)}</td>
            <td>${r.approved !== false ? "Visible" : "Hidden"}</td>
            <td style="display:flex;gap:6px;flex-wrap:wrap;">
              <button class="btn btn-glass btn-sm" onclick="toggleReviewApproval('${esc(r.id)}', ${r.approved !== false})">${r.approved !== false ? "Hide" : "Show"}</button>
              <button class="btn btn-glass btn-sm" onclick="deleteReview('${esc(r.id)}')">Delete</button>
            </td>
          </tr>
        `).join("")
      : `<tr><td colspan="5" style="color:var(--text-muted);">હજી કોઈ રિવ્યુ નથી.</td></tr>`;

  } catch (err) {
    toast("Firestore લોડ ભૂલ: " + err.message);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("adminEmailForm")?.addEventListener("submit", adminEmailSignIn);
  document.getElementById("projectForm")?.addEventListener("submit", saveProject);

  if (pwAuth) {
    pwAuth.onAuthStateChanged((user) => {
      adminUser = user;
      const gate = document.getElementById("adminGate");
      const dash = document.getElementById("adminDash");
      const errBox = document.getElementById("adminAuthError");

      if (user && isAuthorizedAdmin(user)) {
        gate.style.display = "none";
        dash.style.display = "block";
        document.getElementById("adminUserBadge").textContent = user.email;
        loadAdminData();
      } else {
        gate.style.display = "block";
        dash.style.display = "none";
        if (user && !isAuthorizedAdmin(user)) {
          errBox.textContent = `Access Denied: ${user.email} એ એડમિન તરીકે authorized નથી.`;
          errBox.style.display = "block";
        } else {
          errBox.style.display = "none";
        }
      }
    });
  }
});
