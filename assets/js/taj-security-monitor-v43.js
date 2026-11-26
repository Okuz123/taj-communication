/* TAJ COMMUNICATION V43 — accurate, privacy-safe admin diagnostics. */
(function () {
  "use strict";
  const esc = (v) => window.esc ? window.esc(String(v ?? "")) :
    String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const endpoint = () => String(window.TAJ_SUPABASE_URL || "").replace(/\/+$/, "") + "/functions/v1/security-report";
  async function send(payload, session) {
    const response = await fetch(endpoint(), {
      method: "POST", mode: "cors", cache: "no-store",
      headers: { "Content-Type": "application/json", "apikey": window.TAJ_SUPABASE_PUBLISHABLE_KEY,
        "Authorization": "Bearer " + session.access_token },
      body: JSON.stringify(payload)
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(body.error || ("Report endpoint returned HTTP " + response.status + "."));
    return body;
  }
  function add(checks, name, status, detail) {
    checks.push({ name: String(name).slice(0, 80), status,
      detail: String(detail || "").replace(/[\r\n\t]+/g, " ").slice(0, 240) });
  }
  window.TAJ_SECURITY_MONITOR = {
    async run(root) {
      const statusEl = root.querySelector("#taj-security-report-status");
      const button = root.querySelector('[data-act="run-security-checks"]');
      if (button) { button.disabled = true; button.textContent = "Checking security…"; }
      try {
        const checks = [];
        const secure = location.protocol === "https:" && window.isSecureContext;
        add(checks, "HTTPS secure context", secure ? "pass" : "fail",
          secure ? "This page is running in a secure HTTPS context." : "Use the HTTPS production website.");
        try {
          const r = await fetch(location.origin + "/", { method: "HEAD", cache: "no-store" });
          const csp = r.headers.get("content-security-policy"), hsts = r.headers.get("strict-transport-security");
          const nosniff = r.headers.get("x-content-type-options");
          add(checks, "Content Security Policy", csp ? "pass" : "warning",
            csp ? "A CSP response header is present." : "No CSP response header was visible.");
          add(checks, "HSTS", hsts ? "pass" : "warning",
            hsts ? "Strict-Transport-Security is present." : "HSTS was not visible on the homepage response.");
          add(checks, "MIME sniffing protection", nosniff?.toLowerCase() === "nosniff" ? "pass" : "warning",
            nosniff || "X-Content-Type-Options: nosniff was not visible.");
        } catch {
          add(checks, "Homepage response headers", "warning", "The browser could not inspect same-origin response headers.");
        }
        const session = await window.TAJ_AUTH.session();
        if (!session?.access_token) throw new Error("Your admin session expired. Sign in again.");

        // A readable HTTP error is an API/schema/permission response, not a CORS failure.
        try {
          const api = String(window.TAJ_SUPABASE_URL || "").replace(/\/+$/, "") +
            "/rest/v1/security_reports?select=id&limit=1";
          const r = await fetch(api, { method: "GET", cache: "no-store",
            headers: { "apikey": window.TAJ_SUPABASE_PUBLISHABLE_KEY, "Authorization": "Bearer " + session.access_token } });
          add(checks, "Supabase Data API / CORS", r.ok ? "pass" : "fail",
            r.ok ? "Browser read the authenticated security_reports route (HTTP " + r.status + ")." :
              "Browser received HTTP " + r.status + ". This is an API/schema/permission response, not a browser CORS block.");
        } catch {
          add(checks, "Supabase Data API / CORS", "fail",
            "Browser could not read a response. Possible CORS preflight, network, DNS or project URL issue; browser cannot distinguish them.");
        }
        try {
          const role = await window.TAJ_DB.rpc("taj_is_admin");
          add(checks, "Signed-in admin role", !role.error && role.data === true ? "pass" : "fail",
            !role.error && role.data === true ? "Supabase confirmed this account has an admin role." :
              "The database did not confirm this account as an admin.");
        } catch {
          add(checks, "Signed-in admin role", "fail", "The admin role check could not reach Supabase.");
        }
        try {
          await send({ mode: "diagnostic" }, session);
          add(checks, "Security report function / CORS", "pass",
            "The browser reached the report function and it verified this admin session.");
        } catch (e) {
          add(checks, "Security report function / CORS", "fail", String(e.message || "The report function could not be reached."));
          throw new Error("Report endpoint check failed: " + String(e.message || "network/CORS issue") +
            ". Diagnostic checks were not stored.");
        }
        const failed = checks.filter(x => x.status === "fail").length;
        const warnings = checks.filter(x => x.status === "warning").length;
        const summary = failed ? failed + " security check(s) need attention" :
          warnings ? warnings + " security warning(s) need review" : "Security diagnostics completed";
        const result = await send({ mode: "report", summary, checks }, session);
        if (statusEl) statusEl.textContent = "Report saved privately. A dashboard alert was created. Reference: " + result.report.id;
        if (window.toast) window.toast("Security report saved and admin alert created.", "success");
        await this.refresh(root);
      } catch (e) {
        if (statusEl) statusEl.textContent = String(e.message || "Security report failed.");
        if (window.toast) window.toast(String(e.message || "Security report failed."), "err");
      } finally {
        if (button) { button.disabled = false; button.textContent = "Run checks & send report to admin"; }
      }
    },
    async refresh(root) {
      const list = root.querySelector("#taj-security-report-list");
      if (!list || !window.TAJ_DB) return;
      try {
        const r = await window.TAJ_DB.from("security_reports")
          .select("id,severity,status,summary,checks,created_at")
          .order("created_at", { ascending: false }).limit(10);
        if (r.error) throw r.error;
        list.innerHTML = '<h4>Recent admin security reports</h4>' +
          ((r.data || []).map(row => '<article class="v27-order-card"><div class="v27-order-main"><b>' +
            esc(row.summary) + '</b><small>' + esc(new Date(row.created_at).toLocaleString()) + ' · ' +
            esc(row.severity) + ' · ' + esc(row.status) + '</small><ul>' +
            (Array.isArray(row.checks) ? row.checks : []).map(c => '<li><b>' + esc(c.name) +
              '</b> — ' + esc(c.status) + ': ' + esc(c.detail) + '</li>').join("") +
            '</ul></div></article>').join("") || '<p class="small">No security reports have been submitted yet.</p>');
      } catch {
        list.textContent = "Could not load reports. Confirm the V43 security_reports migration and admin role.";
      }
    }
  };
})();
