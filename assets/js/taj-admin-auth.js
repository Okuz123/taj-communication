/* TAJ COMMUNICATION — Supabase admin authentication bridge.
   This replaces the insecure production PIN gate with a real Supabase session
   and server-side role check. It does NOT convert legacy localStorage admin
   features into cloud data; see ADMIN-CLOUD-STATUS.md. */
(function () {
  "use strict";
  let verified = false;
  let checking = false;

  function db() {
    if (!window.TAJ_DB) throw new Error("Supabase did not initialize. Check the SDK, project URL and publishable key.");
    return window.TAJ_DB;
  }

  async function verifyRole() {
    const client = db();
    const { data: sessionData, error: sessionError } = await client.auth.getSession();
    if (sessionError) throw sessionError;
    if (!sessionData.session) { verified = false; return false; }

    // This RPC executes on PostgreSQL using auth.uid(); a browser flag cannot grant access.
    const { data, error } = await client.rpc("taj_is_admin");
    if (error) throw error;
    verified = data === true;
    return verified;
  }

  Admin.unlocked = function () { return verified === true; };

  Admin.lock = async function () {
    verified = false;
    try { await db().auth.signOut(); } catch (e) { console.error("TAJ admin sign-out:", e); }
    if (window.App) App.render();
  };

  Admin.lockScreen = function () {
    return {
      title: "Secure admin login — TAJ COMMUNICATION",
      html: `<section class="section wrap"><div class="card" style="max-width:520px;margin:28px auto">
        <div class="info-ico" style="margin:0 auto 16px;width:58px;height:58px">${icon("shield")}</div>
        <h2 class="h2" style="text-align:center">Admin sign in</h2>
        <p class="small mt-8" style="text-align:center">Sign in with your authorised TAJ Supabase account. Access is checked against the server-side admin role.</p>
        <form id="taj-admin-login" class="mt-20">
          <label class="field-label" for="taj-admin-email">Owner email</label>
          <input class="input" id="taj-admin-email" name="email" type="email" autocomplete="username" required maxlength="254">
          <label class="field-label mt-12" for="taj-admin-password">Password</label>
          <input class="input" id="taj-admin-password" name="password" type="password" autocomplete="current-password" required>
          <p id="taj-admin-error" class="small mt-12" role="alert" style="color:#b42318"></p>
          <p class="small mt-8"><a href="#/reset-password" id="taj-admin-forgot">Forgot admin password?</a></p>
          <button class="btn btn-primary mt-16" id="taj-admin-submit" type="submit" style="width:100%">Sign in securely</button>
        </form>
        <p class="small mt-16" style="text-align:center"><a href="#/home">Return to storefront</a></p>
      </div></section>`
    };
  };

  document.addEventListener("click", async function (event) {
    const link = event.target && event.target.closest ? event.target.closest("#taj-admin-forgot") : null;
    if (!link) return;
    event.preventDefault();
    const form = document.getElementById("taj-admin-login");
    const email = String(form?.querySelector('[name="email"]')?.value || "").trim();
    const errorBox = form?.querySelector("#taj-admin-error");
    if (!email) { if (errorBox) errorBox.textContent = "Enter the owner email address first."; return; }
    link.textContent = "Requesting reset email…";
    try {
      await window.TAJ_AUTH.resetPassword(email);
      if (errorBox) errorBox.textContent = "If this owner account exists, Supabase will send a reset link. Check inbox and spam.";
    } catch (error) {
      if (errorBox) errorBox.textContent = error?.message || "Could not request password reset.";
    } finally {
      link.textContent = "Forgot admin password?";
    }
  });

  document.addEventListener("submit", async function (event) {
    const form = event.target;
    if (!form || form.id !== "taj-admin-login") return;
    event.preventDefault();
    const button = form.querySelector("#taj-admin-submit");
    const errorBox = form.querySelector("#taj-admin-error");
    const values = new FormData(form);
    button.disabled = true;
    button.textContent = "Verifying account…";
    errorBox.textContent = "";
    try {
      const client = db();
      const { error } = await client.auth.signInWithPassword({
        email: String(values.get("email") || "").trim().toLowerCase(),
        password: String(values.get("password") || "")
      });
      if (error) throw error;
      const allowed = await verifyRole();
      if (!allowed) {
        await client.auth.signOut();
        throw new Error("This account does not have an authorised TAJ admin role.");
      }
      if (window.App) App.render();
    } catch (error) {
      errorBox.textContent = error && error.message ? error.message : "Admin sign-in failed.";
      button.disabled = false;
      button.textContent = "Sign in securely";
    }
  });

  async function restore() {
    if (checking) return;
    checking = true;
    try {
      await verifyRole();
    } catch (error) {
      verified = false;
      console.error("TAJ admin session verification failed:", error);
    } finally {
      checking = false;
      if (window.location.hash.replace(/^#\/?/, "").split("/")[0] === "admin" && window.App) App.render();
    }
  }

  function start() {
    if (!window.TAJ_DB) {
      console.error("TAJ admin auth is unavailable: Supabase client is missing.");
      return;
    }
    db().auth.onAuthStateChange(function () {
      // Avoid awaiting Supabase calls inside the auth callback.
      Promise.resolve().then(restore);
    });
    restore();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
