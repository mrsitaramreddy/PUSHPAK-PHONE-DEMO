const DEMO_OTP = "246810";

const images = {
  paddy: "https://images.unsplash.com/photo-1627276229994-ac37496f7ae5?auto=format&fit=crop&w=900&q=80",
  tomatoes: "https://images.unsplash.com/photo-1769489023745-5d4effc83b9e?auto=format&fit=crop&w=900&q=80",
  vegetables: "https://images.unsplash.com/photo-1632776350300-11016768b521?auto=format&fit=crop&w=900&q=80",
  market: "https://images.unsplash.com/photo-1731601815517-37665d8990f4?auto=format&fit=crop&w=900&q=80",
  freight: "https://images.unsplash.com/photo-1730189695336-9976f883421c?auto=format&fit=crop&w=900&q=80"
};

const products = [
  { id: "paddy", name: "Premium paddy", category: "Grains", quantity: "12 tonnes available", price: "₹2,320", unit: "per quintal", location: "Guntur, Andhra Pradesh", seller: "Ravi Kumar Farms", image: images.paddy, badge: "FARM DIRECT" },
  { id: "tomatoes", name: "Fresh market tomatoes", category: "Produce", quantity: "2.5 tonnes available", price: "₹28", unit: "per kg", location: "Vijayawada, Andhra Pradesh", seller: "Siri Harvest Co-op", image: images.tomatoes, badge: "JUST LISTED" },
  { id: "vegetables", name: "Seasonal vegetables", category: "Produce", quantity: "800 kg available", price: "₹34", unit: "per kg", location: "Rajahmundry, Andhra Pradesh", seller: "Godavari Growers", image: images.vegetables, badge: "CO-OP SELLER" },
  { id: "market", name: "Mixed farm produce", category: "Produce", quantity: "1.2 tonnes available", price: "₹31", unit: "per kg", location: "Kakinada, Andhra Pradesh", seller: "Kaveri Produce Group", image: images.market, badge: "LOCAL PICKUP" },
  { id: "rice", name: "Milled rice · Sona Masuri", category: "Grains", quantity: "6 tonnes available", price: "₹4,600", unit: "per quintal", location: "Eluru, Andhra Pradesh", seller: "Lakshmi Rice Mill", image: images.paddy, badge: "QUALITY GRADED" },
  { id: "materials", name: "Reusable shipping crates", category: "Materials", quantity: "350 units available", price: "₹145", unit: "per unit", location: "Visakhapatnam, Andhra Pradesh", seller: "Coastline Packaging", image: images.freight, badge: "BULK READY" }
];

const productGrid = document.getElementById("product-grid");
const authModal = document.getElementById("auth-modal");
const actionModal = document.getElementById("action-modal");
const signupForm = document.getElementById("signup-form");
const loginForm = document.getElementById("login-form");
const authSuccess = document.getElementById("auth-success");
const authTabs = document.querySelector(".auth-tabs");
const otpRow = document.getElementById("otp-row");
const otpInput = signupForm.elements.otp;
const otpHint = document.getElementById("otp-hint");
const authFeedback = document.getElementById("auth-feedback");
const transportForm = document.getElementById("transport-form");
const sellForm = document.getElementById("sell-form");
const workflowSuccess = document.getElementById("workflow-success");
const toast = document.getElementById("toast");
let activeFilter = "All";
let alphabeticSort = false;
let otpSent = false;
let activeUser = null;
let toastTimer;
let lastFocusedElement = null;
let activeDashboardView = "overview";

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function renderProducts() {
  let visibleProducts = products.filter(product => activeFilter === "All" || product.category === activeFilter);
  if (alphabeticSort) visibleProducts = [...visibleProducts].sort((a, b) => a.name.localeCompare(b.name));
  if (!visibleProducts.length) {
    productGrid.innerHTML = '<div class="empty-products">No sample listings in this category yet. Try another filter.</div>';
    return;
  }
  productGrid.innerHTML = visibleProducts.map(product => `
    <article class="product-card" data-product="${escapeHtml(product.id)}">
      <div class="product-photo-wrap">
        <img class="product-photo" src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" loading="lazy" />
        <span class="product-badge">${escapeHtml(product.badge)}</span>
        <button class="save-product" data-save-product="${escapeHtml(product.id)}" aria-label="Save ${escapeHtml(product.name)}" aria-pressed="false">♡</button>
      </div>
      <div class="product-info">
        <div class="product-topline"><span>${escapeHtml(product.category.toUpperCase())}</span><span class="verified-mark">✓ Sample seller</span></div>
        <h3 class="product-title">${escapeHtml(product.name)}</h3>
        <div class="product-meta"><svg class="icon"><use href="#i-pin"></use></svg><span>${escapeHtml(product.location)}</span></div>
        <div class="product-meta" style="margin-top:6px"><svg class="icon"><use href="#i-box"></use></svg><span>${escapeHtml(product.quantity)}</span></div>
        <div class="product-bottom"><div class="product-price">${escapeHtml(product.price)} <small>${escapeHtml(product.unit)}</small></div><button class="product-action" data-request-quote="${escapeHtml(product.id)}" aria-label="Request a quote for ${escapeHtml(product.name)}"><svg class="icon"><use href="#i-up-right"></use></svg></button></div>
      </div>
    </article>`).join("");
  productGrid.querySelectorAll(".product-photo").forEach(image => {
    image.addEventListener("error", () => {
      image.style.display = "none";
      image.parentElement.classList.add("image-failed");
    }, { once: true });
  });
}

function showToast(message) {
  document.getElementById("toast-message").textContent = message;
  toast.classList.add("visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("visible"), 4200);
}

function openModal(modal) {
  lastFocusedElement = document.activeElement;
  modal.hidden = false;
  document.body.classList.add("modal-open");
  const firstFocusable = modal.querySelector("input:not([type=file]), button:not([data-close-modal]), select");
  window.setTimeout(() => firstFocusable?.focus(), 20);
}

function closeModal(modal) {
  modal.hidden = true;
  if (modal.id === "action-modal") document.querySelector(".action-dialog-heading").hidden = false;
  if (authModal.hidden && actionModal.hidden && document.getElementById("dashboard-modal").hidden) document.body.classList.remove("modal-open");
  if (lastFocusedElement && typeof lastFocusedElement.focus === "function") lastFocusedElement.focus();
}

function setAuthMode(mode) {
  const isSignup = mode === "signup";
  signupForm.hidden = !isSignup;
  loginForm.hidden = isSignup;
  authTabs.hidden = false;
  authSuccess.hidden = true;
  document.getElementById("auth-title").textContent = isSignup ? "Join the journey." : "Welcome back.";
  document.querySelector(".auth-subtitle").textContent = isSignup ? "Create a demo profile to explore the PUSHPAK experience." : "Sign in to preview the PUSHPAK member experience.";
  document.getElementById("signup-tab").classList.toggle("active", isSignup);
  document.getElementById("signup-tab").setAttribute("aria-selected", String(isSignup));
  document.getElementById("login-tab").classList.toggle("active", !isSignup);
  document.getElementById("login-tab").setAttribute("aria-selected", String(!isSignup));
}

function openAuth(mode = "signup", role = "") {
  setAuthMode(mode);
  if (mode === "signup" && role) signupForm.elements.role.value = role;
  if (activeUser) showToast(`You’re signed in to the demo as ${activeUser.name}.`);
  openModal(authModal);
}

function renderHeaderUser() {
  const headerActions = document.querySelector(".header-actions");
  if (!activeUser) {
    headerActions.innerHTML = '<button class="header-signin" data-open-auth="login">Sign in</button><button class="button button-dark button-small" data-open-auth="signup">Join PUSHPAK <svg class="icon"><use href="#i-up-right"></use></svg></button>';
    return;
  }
  const safeName = escapeHtml(activeUser.name.split(" ")[0]);
  headerActions.innerHTML = `<button class="header-signin profile-greeting" id="profile-greeting">Hi, ${safeName} · Dashboard</button><button class="button button-dark button-small" id="sign-out-button">Sign out</button>`;
  document.getElementById("profile-greeting").addEventListener("click", openDashboard);
  document.getElementById("sign-out-button").addEventListener("click", () => {
    activeUser = null;
    renderHeaderUser();
    showToast("You’ve signed out of the demo profile.");
  });
}

function finishSignIn(profile) {
  activeUser = profile;
  renderHeaderUser();
  authTabs.hidden = true;
  signupForm.hidden = true;
  loginForm.hidden = true;
  authSuccess.hidden = false;
  document.getElementById("auth-title").textContent = `Hello, ${profile.name.split(" ")[0]}.`;
  document.querySelector(".auth-subtitle").textContent = "Your demo profile is ready for this session.";
}

function openAction(action, details = {}) {
  document.querySelector(".action-dialog-heading").hidden = false;
  transportForm.hidden = action !== "transport";
  sellForm.hidden = action !== "sell";
  workflowSuccess.hidden = true;
  document.getElementById("action-aside-title").textContent = action === "sell" ? "Bring your goods to market." : "Make the next move.";
  document.getElementById("action-aside-copy").textContent = action === "sell" ? "Preview how a product listing could reach buyers across the network." : "A preview of how PUSHPAK can help your goods find their way.";
  document.getElementById("action-kicker").textContent = action === "sell" ? "PUSHPAK TRADE" : "PUSHPAK MOVE";
  document.getElementById("action-title").textContent = action === "sell" ? "Create a sample listing." : "Find a vehicle for your goods.";
  document.getElementById("action-description").textContent = action === "sell" ? "Add a few details to preview your goods listing." : "Tell us about your route and cargo to see a demo match.";
  if (action === "transport") {
    transportForm.reset();
    transportForm.elements.pickup.value = details.pickup || "";
    transportForm.elements.destination.value = details.destination || "";
    const today = new Date();
    const localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    transportForm.elements.date.min = localDate;
  } else {
    sellForm.reset();
  }
  openModal(actionModal);
}

const dashboardViews = {
  overview: {
    label: "Overview",
    html: name => `<div class="dash-heading-row"><div><div class="section-kicker">YOUR PUSHPAK DEMO</div><h3>Welcome, ${escapeHtml(name.split(" ")[0])}.</h3><p>Here’s a sample view of your goods and transport activity.</p></div><button class="button button-green dash-action" data-dashboard-action="transport">+ New transport request</button></div>
      <div class="dash-stat-grid"><div class="dash-stat"><span>My orders</span><strong>05</strong><small>+2 this month</small></div><div class="dash-stat"><span>Active transport</span><strong>02</strong><small>1 in transit</small></div><div class="dash-stat"><span>Products listed</span><strong>03</strong><small>1 buyer interested</small></div><div class="dash-stat"><span>Completed trips</span><strong>08</strong><small>Sample activity</small></div></div>
      <div class="dash-columns"><section class="dash-panel"><div class="dash-panel-title"><strong>Recent activity</strong><button data-dashboard-view="orders">View all</button></div><div class="dash-activity"><strong>Paddy purchase</strong><span class="demo-status">CONFIRMED</span><small>Guntur · 12 tonnes · PUSH-10032</small></div><div class="dash-activity"><strong>Truck booking</strong><span class="demo-status">IN TRANSIT</span><small>Vijayawada → Hyderabad · PUSH-10001</small></div><div class="dash-activity"><strong>Coconut listing</strong><span class="demo-status">INTERESTED</span><small>Kakinada · Listed 2 days ago</small></div></section><section class="dash-panel"><div class="dash-panel-title"><strong>Shipment tracking</strong><button data-dashboard-view="transport">Open</button></div><div class="dash-activity"><strong>PUSH-10001 · In transit</strong><small>Vijayawada → Hyderabad</small></div><div class="dash-timeline"><span class="timeline-point"></span><span class="timeline-step">Order confirmed <small>19 Dec · 08:30</small></span><span class="timeline-point"></span><span class="timeline-step">Vehicle loaded <small>19 Dec · 11:15</small></span><span class="timeline-point"></span><span class="timeline-step">In transit <small>Live GPS unavailable in demo</small></span><span class="timeline-point pending"></span><span class="timeline-step">Delivered <small>Estimated · Demo status</small></span></div></section></div>
      <div class="dash-callout"><div><strong>Your next step, all in one place.</strong><small>Try buying goods, creating a listing, or finding a return load.</small></div><button class="button button-outline" data-dashboard-action="sell">Create listing</button></div>`
  },
  orders: {
    label: "My orders",
    html: () => `<div class="dash-heading-row"><div><div class="section-kicker">BUYER WORKSPACE</div><h3>My orders</h3><p>Sample order history for the demo experience.</p></div><button class="button button-green dash-action" data-dashboard-action="browse">Browse goods</button></div><section class="dash-panel table-panel"><table class="dash-table"><thead><tr><th>ORDER</th><th>PRODUCT</th><th>SELLER</th><th>DATE</th><th>STATUS</th></tr></thead><tbody><tr><td>PUSH-10032</td><td>Paddy · 12 tonnes</td><td>Ravi Kumar Farms</td><td>18 Dec</td><td class="demo-status">Confirmed</td></tr><tr><td>PUSH-10027</td><td>Fresh tomatoes · 1 tonne</td><td>Siri Harvest Co-op</td><td>16 Dec</td><td class="demo-status">Delivered</td></tr><tr><td>PUSH-10014</td><td>Rice · 3 tonnes</td><td>Lakshmi Rice Mill</td><td>12 Dec</td><td class="demo-status">Delivered</td></tr></tbody></table></section><div class="dash-callout"><div><strong>Find your next supplier.</strong><small>Explore illustrative goods listings in the marketplace.</small></div><button class="button button-outline" data-dashboard-action="browse">Explore marketplace</button></div>`
  },
  listings: {
    label: "My listings",
    html: () => `<div class="dash-heading-row"><div><div class="section-kicker">SELLER WORKSPACE</div><h3>My listings</h3><p>See how a seller’s product dashboard could look.</p></div><button class="button button-green dash-action" data-dashboard-action="sell">+ New listing</button></div><section class="dash-panel"><div class="dash-listing-card"><img class="dash-listing-thumb" src="${images.paddy}" alt="Rice field" /><span><strong>Premium paddy</strong><small>Guntur · 12 tonnes · 2 buyer enquiries</small></span><b>₹2,320 / qtl</b></div><div class="dash-listing-card"><img class="dash-listing-thumb" src="${images.tomatoes}" alt="Tomatoes" /><span><strong>Fresh tomatoes</strong><small>Vijayawada · 800 kg · Available</small></span><b>₹28 / kg</b></div><div class="dash-listing-card"><img class="dash-listing-thumb" src="${images.vegetables}" alt="Market vegetables" /><span><strong>Seasonal vegetables</strong><small>Rajahmundry · 350 kg · Draft</small></span><b>₹34 / kg</b></div></section><div class="dash-callout"><div><strong>Listing preview only</strong><small>These examples do not represent live stock or real sellers.</small></div><span class="dash-badge">DEMO DATA</span></div>`
  },
  transport: {
    label: "My transport",
    html: () => `<div class="dash-heading-row"><div><div class="section-kicker">PUSHPAK MOVE</div><h3>My transport</h3><p>Sample bookings and their simulated shipment progress.</p></div><button class="button button-green dash-action" data-dashboard-action="transport">+ Book a vehicle</button></div><section class="dash-panel table-panel"><table class="dash-table"><thead><tr><th>BOOKING</th><th>ROUTE</th><th>VEHICLE</th><th>ETA</th><th>STATUS</th></tr></thead><tbody><tr><td>PUSH-10001</td><td>Vijayawada → Hyderabad</td><td>Open truck · 10 t</td><td>20 Dec</td><td class="demo-status">In transit</td></tr><tr><td>PUSH-09982</td><td>Guntur → Visakhapatnam</td><td>Container · 12 t</td><td>18 Dec</td><td class="demo-status">Delivered</td></tr></tbody></table></section><section class="dash-panel" style="margin-top:10px"><div class="dash-panel-title"><strong>PUSH-10001 · Shipment timeline</strong><span class="dash-badge">SIMULATED</span></div><div class="dash-timeline"><span class="timeline-point"></span><span class="timeline-step">Order confirmed <small>Sample event</small></span><span class="timeline-point"></span><span class="timeline-step">Transporter assigned <small>Sample event</small></span><span class="timeline-point"></span><span class="timeline-step">In transit <small>GPS is not connected</small></span></div></section>`
  },
  loads: {
    label: "My loads",
    html: () => `<div class="dash-heading-row"><div><div class="section-kicker">TRANSPORTER WORKSPACE</div><h3>Return loads</h3><p>Illustrative loads matched to a truck’s next route.</p></div><button class="button button-green dash-action" data-dashboard-action="transporter">Join as transporter</button></div><section class="dash-panel table-panel"><table class="dash-table"><thead><tr><th>ROUTE</th><th>CARGO</th><th>VEHICLE</th><th>EST. FREIGHT</th><th>STATUS</th></tr></thead><tbody><tr><td>Hyderabad → Vijayawada</td><td>Rice · 8 t</td><td>Open truck</td><td>₹12,500</td><td class="demo-status">Open</td></tr><tr><td>Guntur → Rajahmundry</td><td>Produce · 4 t</td><td>Mini truck</td><td>₹8,800</td><td class="demo-status">Open</td></tr><tr><td>Visakhapatnam → Kakinada</td><td>Industrial goods · 12 t</td><td>Container</td><td>₹10,200</td><td class="demo-status">Open</td></tr></tbody></table></section><div class="dash-callout"><div><strong>Reduce an empty return trip.</strong><small>Sample route matching only; verify every load in real life.</small></div><span class="dash-badge">ROUTE PREVIEW</span></div>`
  },
  payments: {
    label: "Payments",
    html: () => `<div class="dash-heading-row"><div><div class="section-kicker">PAYMENT CENTRE</div><h3>Payments &amp; invoices</h3><p>Example records only. No payment gateway is connected.</p></div><span class="dash-badge">NO REAL MONEY</span></div><section class="dash-panel"><div class="dash-stat-grid"><div class="dash-stat"><span>Demo orders</span><strong>₹42,600</strong><small>Illustrative total</small></div><div class="dash-stat"><span>Service fee</span><strong>₹0</strong><small>No fee collected</small></div><div class="dash-stat"><span>Pending refunds</span><strong>0</strong><small>Demo record</small></div><div class="dash-stat"><span>Invoices</span><strong>03</strong><small>Sample documents</small></div></div></section><section class="dash-panel table-panel" style="margin-top:10px"><table class="dash-table"><thead><tr><th>REFERENCE</th><th>DESCRIPTION</th><th>AMOUNT</th><th>METHOD</th><th>STATUS</th></tr></thead><tbody><tr><td>TX-DEMO-032</td><td>Paddy order</td><td>₹27,840</td><td>Demo UPI</td><td class="demo-status">Sample only</td></tr><tr><td>TX-DEMO-027</td><td>Transport request</td><td>₹12,500</td><td>Not charged</td><td class="demo-status">Preview</td></tr></tbody></table></section>`
  },
  documents: {
    label: "Documents",
    html: () => `<div class="dash-heading-row"><div><div class="section-kicker">DOCUMENT CENTRE</div><h3>Documents &amp; verification</h3><p>Only sample statuses appear here; no personal files are collected.</p></div><span class="dash-badge">SECURE FLOW LATER</span></div><section class="dash-panel"><div class="dash-document"><span><strong>Business profile</strong><small>Demo profile details</small></span><span class="dash-badge">PREVIEW</span></div><div class="dash-document"><span><strong>Seller verification</strong><small>Business documents not uploaded</small></span><span class="dash-badge">NOT STARTED</span></div><div class="dash-document"><span><strong>Vehicle documents</strong><small>Registration, permit and insurance</small></span><span class="dash-badge">NOT STARTED</span></div><div class="dash-document"><span><strong>Export documents</strong><small>Available in a future export workflow</small></span><span class="dash-badge">PLANNED</span></div></section><div class="dash-callout"><div><strong>Your documents stay yours.</strong><small>This prototype does not upload or store identity or vehicle documents.</small></div><svg class="icon"><use href="#i-shield"></use></svg></div>`
  },
  business: {
    label: "Business / exports",
    html: () => `<div class="dash-heading-row"><div><div class="section-kicker">BUSINESS WORKSPACE</div><h3>Business &amp; exports</h3><p>Preview the bulk tools PUSHPAK could grow into.</p></div><span class="dash-badge">FUTURE MODULE</span></div><div class="dash-stat-grid"><div class="dash-stat"><span>Open requirements</span><strong>04</strong><small>Sample requests</small></div><div class="dash-stat"><span>Supplier quotes</span><strong>12</strong><small>Illustrative count</small></div><div class="dash-stat"><span>Bulk shipments</span><strong>03</strong><small>Sample activity</small></div><div class="dash-stat"><span>Export requests</span><strong>02</strong><small>Future workflow</small></div></div><div class="dash-columns"><section class="dash-panel"><div class="dash-panel-title"><strong>Business tools</strong><span class="dash-badge">DEMO</span></div><div class="dash-document"><span><strong>Post a bulk requirement</strong><small>Describe your quantity and delivery window</small></span><span class="dash-badge">PREVIEW</span></div><div class="dash-document"><span><strong>Compare supplier quotes</strong><small>Sample side-by-side comparison</small></span><span class="dash-badge">PREVIEW</span></div></section><section class="dash-panel"><div class="dash-panel-title"><strong>Export readiness</strong></div><div class="dash-document"><span><strong>Product sourcing</strong><small>Connect with Indian suppliers</small></span><span class="dash-badge">PLANNED</span></div><div class="dash-document"><span><strong>Export logistics</strong><small>Coordinate documents and freight</small></span><span class="dash-badge">PLANNED</span></div></section></div>`
  },
  operations: {
    label: "Operations preview",
    html: () => `<div class="dash-heading-row"><div><div class="section-kicker">PUSHPAK OPERATIONS</div><h3>Admin dashboard preview</h3><p>Illustrative operations screens; no real user or business records.</p></div><span class="dash-badge">SAMPLE DATA</span></div><div class="dash-stat-grid"><div class="dash-stat"><span>Registered demo profiles</span><strong>128</strong><small>Illustrative count</small></div><div class="dash-stat"><span>Sample listings</span><strong>46</strong><small>Illustrative count</small></div><div class="dash-stat"><span>Open load posts</span><strong>19</strong><small>Illustrative count</small></div><div class="dash-stat"><span>Demo bookings</span><strong>32</strong><small>Illustrative count</small></div></div><section class="dash-panel table-panel" style="margin-top:12px"><div class="dash-panel-title"><strong>Operations queue</strong><span class="dash-badge">PREVIEW ONLY</span></div><table class="dash-table"><thead><tr><th>QUEUE ITEM</th><th>TYPE</th><th>LOCATION</th><th>REVIEW</th></tr></thead><tbody><tr><td>Sample seller profile</td><td>Verification</td><td>Guntur</td><td class="demo-status">Demo verified</td></tr><tr><td>Fresh produce listing</td><td>Product</td><td>Vijayawada</td><td class="demo-status">Sample only</td></tr><tr><td>Return-load request</td><td>Transport</td><td>Hyderabad</td><td class="demo-status">Preview</td></tr><tr><td>Delivery timeline</td><td>Shipment</td><td>Rajahmundry</td><td class="demo-status">Simulated</td></tr></tbody></table></section>`
  }
};

function renderDashboard(view = "overview") {
  activeDashboardView = dashboardViews[view] ? view : "overview";
  const definition = dashboardViews[activeDashboardView];
  document.getElementById("dashboard-page-label").textContent = definition.label;
  document.getElementById("dashboard-view").innerHTML = definition.html(activeUser?.name || "Demo member");
  document.querySelectorAll("[data-dashboard-view]").forEach(button => {
    button.classList.toggle("active", button.dataset.dashboardView === activeDashboardView);
  });
  document.getElementById("dashboard-user-name").textContent = activeUser?.name || "Demo member";
  document.getElementById("dashboard-user-role").textContent = activeUser?.role || "Demo account";
  document.getElementById("dashboard-avatar").textContent = (activeUser?.name || "P").trim().charAt(0).toUpperCase();
}

function openDashboard() {
  if (!activeUser) {
    openAuth("login");
    return;
  }
  renderDashboard("overview");
  openModal(document.getElementById("dashboard-modal"));
}

document.addEventListener("click", event => {
  const mobileProfileButton = event.target.closest("[data-mobile-profile]");
  if (mobileProfileButton) {
    if (activeUser) openDashboard();
    else openAuth("signup");
    return;
  }
  const authButton = event.target.closest("[data-open-auth]");
  if (authButton) {
    openAuth(authButton.dataset.openAuth, authButton.dataset.role || "");
    return;
  }
  const actionButton = event.target.closest("[data-open-action]");
  if (actionButton) {
    openAction(actionButton.dataset.openAction);
    return;
  }
  const scrollButton = event.target.closest("[data-scroll-to]");
  if (scrollButton) {
    document.getElementById(scrollButton.dataset.scrollTo)?.scrollIntoView({ behavior: "smooth" });
    document.getElementById("main-nav").classList.remove("open");
    document.getElementById("mobile-menu-button").setAttribute("aria-expanded", "false");
    return;
  }
  const quoteButton = event.target.closest("[data-request-quote]");
  if (quoteButton) {
    const product = products.find(item => item.id === quoteButton.dataset.requestQuote);
    showToast(`Demo quote preview for ${product?.name || "this listing"}. No request was sent.`);
    return;
  }
  const saveButton = event.target.closest("[data-save-product]");
  if (saveButton) {
    const saved = saveButton.getAttribute("aria-pressed") !== "true";
    saveButton.setAttribute("aria-pressed", String(saved));
    saveButton.classList.toggle("saved", saved);
    saveButton.textContent = saved ? "♥" : "♡";
    showToast(saved ? "Saved to your demo favourites." : "Removed from demo favourites.");
    return;
  }
  const loadButton = event.target.closest("[data-load-route]");
  if (loadButton) {
    const route = loadButton.dataset.loadRoute.split(" to ");
    openAction("transport", { pickup: route[0], destination: route[1] });
    return;
  }
  const filterButton = event.target.closest("[data-filter]");
  if (filterButton) {
    activeFilter = filterButton.dataset.filter;
    document.querySelectorAll(".filter-pill").forEach(button => button.classList.toggle("active", button === filterButton));
    renderProducts();
    return;
  }
  const tabButton = event.target.closest("[data-auth-tab]");
  if (tabButton) {
    setAuthMode(tabButton.dataset.authTab);
    return;
  }
  const dashboardViewButton = event.target.closest("[data-dashboard-view]");
  if (dashboardViewButton) {
    renderDashboard(dashboardViewButton.dataset.dashboardView);
    return;
  }
  const dashboardActionButton = event.target.closest("[data-dashboard-action]");
  if (dashboardActionButton) {
    const action = dashboardActionButton.dataset.dashboardAction;
    closeModal(document.getElementById("dashboard-modal"));
    if (action === "browse") {
      document.getElementById("marketplace").scrollIntoView({ behavior: "smooth" });
    } else if (action === "transporter") {
      openAuth("signup", "transporter");
    } else {
      openAction(action);
    }
    return;
  }
  if (event.target.closest("[data-close-modal]")) {
    closeModal(event.target.closest(".modal-backdrop"));
    return;
  }
  if (event.target.classList.contains("modal-backdrop")) {
    closeModal(event.target);
  }
});

document.getElementById("mobile-menu-button").addEventListener("click", event => {
  const nav = document.getElementById("main-nav");
  const isOpen = nav.classList.toggle("open");
  event.currentTarget.setAttribute("aria-expanded", String(isOpen));
});
document.querySelectorAll(".main-nav a").forEach(link => link.addEventListener("click", () => {
  document.getElementById("main-nav").classList.remove("open");
  document.getElementById("mobile-menu-button").setAttribute("aria-expanded", "false");
}));
document.querySelectorAll("[data-mobile-tab]").forEach(tab => tab.addEventListener("click", () => {
  document.querySelectorAll("[data-mobile-tab]").forEach(item => {
    item.classList.toggle("active", item === tab);
    if (item === tab) item.setAttribute("aria-current", "page");
    else item.removeAttribute("aria-current");
  });
}));
document.getElementById("sort-products").addEventListener("click", event => {
  alphabeticSort = !alphabeticSort;
  event.currentTarget.innerHTML = alphabeticSort ? 'A–Z <span>⌄</span>' : 'Newest first <span>⌄</span>';
  renderProducts();
});
document.getElementById("send-otp").addEventListener("click", () => {
  const requiredFields = [signupForm.elements.fullName, signupForm.elements.email, signupForm.elements.phone, signupForm.elements.password, signupForm.elements.confirmPassword];
  const invalid = requiredFields.find(field => !field.checkValidity());
  if (invalid) {
    invalid.reportValidity();
    return;
  }
  if (signupForm.elements.password.value !== signupForm.elements.confirmPassword.value) {
    authFeedback.textContent = "Passwords do not match. Please check both fields.";
    signupForm.elements.confirmPassword.focus();
    return;
  }
  otpSent = true;
  otpRow.hidden = false;
  otpInput.required = true;
  otpHint.textContent = `Demo code: ${DEMO_OTP}`;
  authFeedback.textContent = "Demo OTP is ready. Enter the code shown above to continue.";
  document.getElementById("send-otp").textContent = "Resend demo OTP";
  otpInput.focus();
});

signupForm.addEventListener("submit", event => {
  event.preventDefault();
  if (!otpSent) {
    authFeedback.textContent = "Enter your details and request a demo OTP first.";
    return;
  }
  if (signupForm.elements.password.value !== signupForm.elements.confirmPassword.value) {
    authFeedback.textContent = "Passwords do not match. Please check both fields.";
    signupForm.elements.confirmPassword.focus();
    return;
  }
  if (otpInput.value !== DEMO_OTP) {
    authFeedback.textContent = `That code did not match. Use the demo code ${DEMO_OTP}.`;
    otpInput.focus();
    return;
  }
  const profile = {
    name: signupForm.elements.fullName.value.trim(),
    email: signupForm.elements.email.value.trim(),
    phone: `+91 ${signupForm.elements.phone.value.trim()}`,
    role: signupForm.elements.role.selectedOptions[0].textContent
  };
  otpSent = false;
  otpInput.required = false;
  signupForm.reset();
  finishSignIn(profile);
});

loginForm.addEventListener("submit", event => {
  event.preventDefault();
  const identifier = loginForm.elements.identifier.value.trim();
  const name = identifier.includes("@") ? identifier.split("@")[0].replace(/[._-]/g, " ") : "PUSHPAK Member";
  const titleName = name.split(" ").filter(Boolean).map(part => part[0]?.toUpperCase() + part.slice(1)).join(" ");
  finishSignIn({ name: titleName || "PUSHPAK Member", email: identifier.includes("@") ? identifier : "", phone: identifier.includes("@") ? "" : identifier, role: "Demo member" });
  loginForm.reset();
});

document.getElementById("auth-success-close").addEventListener("click", () => {
  closeModal(authModal);
  showToast(`Welcome to PUSHPAK, ${activeUser?.name.split(" ")[0] || "friend"}. This is a demo profile.`);
});

transportForm.addEventListener("submit", event => {
  event.preventDefault();
  const formData = new FormData(transportForm);
  document.getElementById("workflow-success-title").textContent = "Your demo matches are ready.";
  document.getElementById("workflow-success-message").textContent = `We found illustrative vehicle options for ${formData.get("pickup")} to ${formData.get("destination")}. No transporter was contacted and no booking was made.`;
  transportForm.hidden = true;
  document.querySelector(".action-dialog-heading").hidden = true;
  workflowSuccess.hidden = false;
});

sellForm.addEventListener("submit", event => {
  event.preventDefault();
  const formData = new FormData(sellForm);
  const productName = String(formData.get("product")).trim();
  const location = String(formData.get("location")).trim();
  document.getElementById("workflow-success-title").textContent = "Listing preview created.";
  document.getElementById("workflow-success-message").textContent = `${productName} · ${location}. This preview was not published to a real marketplace.`;
  sellForm.hidden = true;
  document.querySelector(".action-dialog-heading").hidden = true;
  workflowSuccess.hidden = false;
});

document.getElementById("workflow-done").addEventListener("click", () => {
  closeModal(actionModal);
  document.querySelector(".action-dialog-heading").hidden = false;
});

document.getElementById("toast-close").addEventListener("click", () => toast.classList.remove("visible"));

const assistantButton = document.getElementById("assistant-button");
const assistantPanel = document.getElementById("assistant-panel");
assistantButton.addEventListener("click", () => {
  assistantPanel.hidden = !assistantPanel.hidden;
  if (!assistantPanel.hidden) document.getElementById("assistant-input").focus();
});
document.getElementById("assistant-close").addEventListener("click", () => { assistantPanel.hidden = true; });

function addAssistantMessage(text, kind) {
  const message = document.createElement("div");
  message.className = `assistant-message ${kind === "user" ? "assistant-user" : "assistant-reply"}`;
  message.textContent = text;
  document.getElementById("assistant-messages").appendChild(message);
  message.scrollIntoView({ block: "nearest" });
}

function assistantReply(question) {
  const normalized = question.toLowerCase();
  if (/truck|transport|vehicle|load|route/.test(normalized)) {
    return "Open Book transport to share your route and cargo, or browse the sample return loads. The listings are illustrative only.";
  }
  if (/sell|farmer|product|goods|market/.test(normalized)) {
    return "Choose Sell goods to create a listing preview, or explore the sample products in PUSHPAK Trade.";
  }
  if (/otp|password|account|sign/.test(normalized)) {
    return "You can try the account demo from Join PUSHPAK. The OTP is simulated, and no password is saved.";
  }
  return "I can help you preview buying goods, creating a listing, finding a vehicle, or browsing return loads. Which one would you like to explore?";
}

function submitAssistantQuestion(question) {
  const cleanQuestion = question.trim();
  if (!cleanQuestion) return;
  addAssistantMessage(cleanQuestion, "user");
  window.setTimeout(() => addAssistantMessage(assistantReply(cleanQuestion), "assistant"), 220);
}

document.getElementById("assistant-form").addEventListener("submit", event => {
  event.preventDefault();
  const input = document.getElementById("assistant-input");
  submitAssistantQuestion(input.value);
  input.value = "";
});
document.querySelectorAll("[data-prompt]").forEach(button => button.addEventListener("click", () => submitAssistantQuestion(button.dataset.prompt)));

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    if (!authModal.hidden) closeModal(authModal);
    else if (!actionModal.hidden) closeModal(actionModal);
    else if (!assistantPanel.hidden) assistantPanel.hidden = true;
    document.getElementById("main-nav").classList.remove("open");
  }
});

renderProducts();
renderHeaderUser();
