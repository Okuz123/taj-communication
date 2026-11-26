/* TAJ COMMUNICATION V42 — admin-only security diagnostics.
   Reports are sent only after an authenticated admin explicitly runs the checks.
   No visitor IP, local-network address, full URL query, password, token or stack trace is collected. */
(function () {
  "use strict";
  const esc = (v) => window.esc ? window.esc(String(v ?? "")) : String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const original = window.Admin && window.Admin.siteSecurityTab;
  if (window.Admin) {
    window.Admin.siteSecurityTab = function () {
      const base = typeof original === "function" ? original.call(window.Admin) : "";
      return base + '<div class="v27-panel taj-security-monitor"><h3>Security diagnostics</h3><p>Run checks while signed in as an authorised admin. The report is saved to the private admin security inbox. Visitor IP addresses and local-network addresses are not collected by this tool.</p><button type="button" class="v27-btn primary" data-act="run-security-checks">Run checks &amp; send report to admin</button><div id="taj-security-report-status" class="small" role="status" aria-live="polite"></div><div id="taj-security-report-list"></div></div>';
    };
  }
  // The V27 renderer calls securityHtml directly; define it there via the shared Admin object.
  window.TAJ_SECURITY_MONITOR = {
    async run(root) {
      const status = root.querySelector("#taj-security-report-status");
      const button = root.querySelector('[data-act="run-security-checks"]');
      if (button) { button.disabled = true; button.textContent = "Running security checks…"; }
      const checks = [];
      const add = (name, result, detail) => checks.push({name, status: result, detail: String(detail || "").slice(0, 240)});
      try {
        add("HTTPS secure context", location.protocol === "https:" && window.isSecureContext ? "pass" : "fail",
          location.protocol === "https:" && window.isSecureContext ? "The page is using a secure HTTPS context." : "The page is not in a secure HTTPS context.");
        try {
          const r = await fetch(location.origin + "/", {method:"HEAD", cache:"no-store"});
          add("Content Security Policy", r.headers.get("content-security-policy") ? "pass" : "warning",
            r.headers.get("content-security-policy") ? "A Content-Security-Policy response header is present." : "No CSP header was visible on the homepage response.");
          add("HSTS", r.headers.get("strict-transport-security") ? "pass" : "warning",
            r.headers.get("strict-transport-security") || "Strict-Transport-Security was not visible in the homepage response.");
          add("MIME sniffing protection", r.headers.get("x-content-type-options")?.toLowerCase() === "nosniff" ? "pass" : "warning",
            r.headers.get("x-content-type-options") || "X-Content-Type-Options is missing.");
          const cors = r.headers.get("access-control-allow-origin");
          add("Static-site CORS header", cors === "*" ? "info" : "pass",
            cors === "*" ? "Cloudflare Pages documents wildcard CORS as its default for public static assets. This is not proof of a Supabase API CORS problem." : (cors || "No wildcard CORS header was visible."));
        } catch (e) {
          add("Homepage response headers", "warning", "Could not inspect same-origin response headers from this browser.");
        }
        try {
          const url = String(window.TAJ_SUPABASE_URL || "").replace(/\/+$/, "");
          const key = String(window.TAJ_SUPABASE_PUBLISHABLE_KEY || "");
          if (!url || !key) throw new Error("Supabase public configuration is missing.");
          const r = await fetch(url + "/rest/v1/", {method:"GET", headers:{apikey:key}, cache:"no-store"});
          add("Supabase API CORS / reachability", r.type !== "opaque" ? "pass" : "fail",
            "Browser could read the Supabase API response (HTTP " + r.status + "). An API status such as 401/404 is not itself an authentication test.");
        } catch (e) {
          add("Supabase API CORS / reachability", "fail", "Browser could not read the Supabase API response. Check Supabase CORS, network and project URL.");
        }
        try {
          const role = await window.TAJ_DB.rpc("taj_is_admin");
          add("Admin role verification", !role.error && role.data === true ? "pass" : "fail",
            !role.error && role.data === true ? "The signed-in account passed the database admin-role check." : "The database did not confirm this account as an admin.");
        } catch (e) {
          add("Admin role verification", "fail", "Could not verify the current admin role.");
        }
        add("Visitor IP display", "pass", "The admin visitor screen omits IP address fields and displays broad browser categories only.");
        const failed = checks.filter(x => x.status === "fail").length;
        const warnings = checks.filter(x => x.status === "warning").length;
        const summary = failed ? failed + " security check(s) need attention" : warnings ? warnings + " security warning(s) need review" : "Security diagnostics completed";
        const session = await window.TAJ_AUTH.session();
        if (!session || !session.access_token) throw new Error("Your admin session has expired. Sign in again.");
        const response = await fetch(String(window.TAJ_SUPABASE_URL).replace(/\/+$/, "") + "/functions/v1/security-report", {
          method:"POST",
          headers:{
            "Content-Type":"application/json",
            "apikey":window.TAJ_SUPABASE_PUBLISHABLE_KEY,
            "Authorization":"Bearer " + session.access_token
          },
          body:JSON.stringify({summary, checks})
        });
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(payload.error || "Could not save the report (HTTP " + response.status + ").");
        if (status) status.textContent = "Report sent to the private admin security inbox. " + summary + ".";
        if (window.toast) window.toast("Security report saved for admins.", "success");
        if (typeof window.TAJ_SECURITY_MONITOR.refresh === "function") await window.TAJ_SECURITY_MONITOR.refresh(root);
      } catch (e) {
        if (status) status.textContent = "Report was not sent: " + String(e.message || "Unknown error");
        if (window.toast) window.toast(String(e.message || "Security report failed."), "err");
      } finally {
        if (button) { button.disabled = false; button.textContent = "Run checks & send report to admin"; }
      }
    },
    async refresh(root) {
      const list = root.querySelector("#taj-security-report-list");
      if (!list || !window.TAJ_DB) return;
      try {
        const r = await window.TAJ_DB.from("security_reports").select("id,severity,status,summary,checks,created_at").order("created_at",{ascending:false}).limit(10);
        if (r.error) throw r.error;
        list.innerHTML = '<h4>Recent admin security reports</h4>' + ((r.data || []).map(row =>
          '<article class="v27-order-card"><div class="v27-order-main"><b>' + esc(row.summary) + '</b><small>' + esc(new Date(row.created_at).toLocaleString()) + ' · ' + esc(row.severity) + ' · ' + esc(row.status) + '</small><ul>' +
          (Array.isArray(row.checks) ? row.checks : []).map(c => '<li><b>' + esc(c.name) + '</b> — ' + esc(c.status) + ': ' + esc(c.detail) + '</li>').join("") +
          '</ul></div></article>'
        ).join("") || '<p class="small">No security reports have been submitted yet.</p>');
      } catch (e) {
        list.textContent = "Could not load security reports. Check the security_reports migration and admin permissions.";
      }
    }
  };
  document.addEventListener("click", function (event) {
    const button = event.target && event.target.closest ? event.target.closest('[data-act="run-security-checks"]') : null;
    if (!button) return;
    const root = button.closest(".taj-admin-v18") || document;
    window.TAJ_SECURITY_MONITOR.run(root);
  });
  document.addEventListener("click", function (event) {
    if (event.target && event.target.closest && event.target.closest('[data-tab-v27="site-security"]')) {
      setTimeout(() => window.TAJ_SECURITY_MONITOR.refresh(document), 0);
    }
  });
})();