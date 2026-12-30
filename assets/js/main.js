// Shared layout for every page: header, footer, theme toggle, mobile menu, toast.
(function () {
  const NAV = [
    { href: "index.html", label: "Home" },
    { href: "calculator.html", label: "Calculator" },
    { href: "pricing.html", label: "Pricing" },
    { href: "membership.html", label: "Membership" },
    { href: "about.html", label: "About" },
    { href: "contact.html", label: "Contact" },
  ];

  // Which page are we on? Works with /about, /about.html and / (home).
  const path = location.pathname.split("/").pop().replace(/\.html$/, "") || "index";

  // ---- Theme (saved in localStorage, defaults to system preference) ----
  const saved = localStorage.getItem("theme");
  const prefersLight = matchMedia("(prefers-color-scheme: light)").matches;
  const theme = saved || (prefersLight ? "light" : "dark");
  document.documentElement.dataset.theme = theme;

  const header = document.getElementById("site-header");
  if (header) {
    header.className = "site-header";
    header.innerHTML = `
      <a class="skip-link" href="#main">Skip to content</a>
      <nav class="nav container" aria-label="Main">
        <a class="logo" href="index.html"><span>🧮</span> Sarthak's Calc</a>
        <ul class="nav-links" id="nav-links">
          ${NAV.map((n) => {
            const page = n.href.replace(".html", "");
            const current = page === path ? ' aria-current="page"' : "";
            return `<li><a href="${n.href}"${current}>${n.label}</a></li>`;
          }).join("")}
        </ul>
        <div class="nav-actions">
          <button class="icon-btn" id="theme-btn" aria-label="Toggle dark/light theme"></button>
          <a class="btn btn-primary btn-sm" href="calculator.html">Open Calculator</a>
          <button class="icon-btn menu-btn" id="menu-btn" aria-label="Open menu" aria-expanded="false" aria-controls="nav-links">☰</button>
        </div>
      </nav>`;

    const themeBtn = document.getElementById("theme-btn");
    const setIcon = () => (themeBtn.textContent = document.documentElement.dataset.theme === "light" ? "🌙" : "☀️");
    setIcon();
    themeBtn.addEventListener("click", () => {
      const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
      document.documentElement.dataset.theme = next;
      localStorage.setItem("theme", next);
      setIcon();
    });

    const menuBtn = document.getElementById("menu-btn");
    const links = document.getElementById("nav-links");
    menuBtn.addEventListener("click", () => {
      const open = links.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(open));
      menuBtn.textContent = open ? "✕" : "☰";
    });
  }

  const footer = document.getElementById("site-footer");
  if (footer) {
    footer.className = "site-footer";
    footer.innerHTML = `
      <div class="container">
        <div class="footer-grid">
          <div>
            <a class="logo" href="index.html"><span>🧮</span> Sarthak's Calc</a>
            <p>The world's most honest calculator: typing is free, answers cost ₹100.</p>
          </div>
          <div>
            <h4>Product</h4>
            <ul>
              <li><a href="calculator.html">Calculator</a></li>
              <li><a href="pricing.html">Pricing</a></li>
              <li><a href="membership.html">Membership</a></li>
              <li><a href="payment-details.html">Payment details</a></li>
              <li><a href="about.html">About</a></li>
              <li><a href="contact.html">Contact</a></li>
            </ul>
          </div>
          <div>
            <h4>Legal</h4>
            <ul>
              <li><a href="terms.html">Terms &amp; Conditions</a></li>
              <li><a href="privacy.html">Privacy Policy</a></li>
              <li><a href="refund.html">Refund Policy</a></li>
            </ul>
          </div>
        </div>
        <p class="copyright">© ${new Date().getFullYear()} Sarthak Dongare. Payments via UPI.</p>
      </div>`;
  }

  // ---- Toast helper, used by other scripts ----
  window.toast = function (msg, ms = 3000) {
    const el = document.createElement("div");
    el.className = "toast";
    el.setAttribute("role", "status");
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), ms);
  };

  // ---- Installable app (PWA) ----
  if ("serviceWorker" in navigator && location.protocol === "https:") {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
})();
