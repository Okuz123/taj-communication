(function () {
  "use strict";

  const url = window.TAJ_SUPABASE_URL;
  const key = window.TAJ_SUPABASE_PUBLISHABLE_KEY;

  if (!window.supabase || !url || !key) {
    console.error("TAJ: Supabase SDK or public configuration is missing.");
    window.TAJ_DB = null;
    return;
  }

  window.TAJ_DB = window.supabase.createClient(url, key, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true
    }
  });

  window.TAJ_AUTH = {
    async register(name, email, password, phone) {
      const { data, error } = await window.TAJ_DB.auth.signUp({
        email: String(email).trim().toLowerCase(),
        password,
        options: {
          data: { display_name: String(name).trim(), phone: String(phone || "").replace(/\\D/g, "").slice(-10) }
        }
      });

      if (error) throw error;

      if (data.user && data.session) {
        const { error: profileError } = await window.TAJ_DB
          .from("customer_profiles")
          .upsert({
            user_id: data.user.id,
            display_name: String(name).trim(),
            email: String(email).trim().toLowerCase(),
            phone: String(phone || "").replace(/\\D/g, "").slice(-10)
          }, { onConflict: "user_id" });

        if (profileError) throw profileError;
      }

      return data;
    },

    async login(email, password) {
      const { data, error } = await window.TAJ_DB.auth.signInWithPassword({
        email: String(email).trim().toLowerCase(),
        password
      });
      if (error) throw error;
      return data;
    },

    async logout() {
      const { error } = await window.TAJ_DB.auth.signOut();
      if (error) throw error;
    },

    async session() {
      const { data, error } = await window.TAJ_DB.auth.getSession();
      if (error) throw error;
      return data.session;
    },

    async profile() {
      const session = await this.session();
      if (!session) return null;

      const { data, error } = await window.TAJ_DB
        .from("customer_profiles")
        .select("*")
        .eq("user_id", session.user.id)
        .maybeSingle();

      if (error) throw error;
      return data;
    }
  };

  window.TAJ_ORDERS = {
    async create(order) {
      const session = await window.TAJ_AUTH.session();
      if (!session) throw new Error("Please sign in before submitting an order.");

      const response = await fetch(
        url + "/functions/v1/create-order",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "apikey": key,
            "Authorization": "Bearer " + session.access_token
          },
          body: JSON.stringify(order)
        }
      );

      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result.error || "Order submission failed.");
      }
      return result.order;
    },

    async mine() {
      const session = await window.TAJ_AUTH.session();
      if (!session) throw new Error("Please sign in.");

      const { data, error } = await window.TAJ_DB
        .from("shop_orders")
        .select("id, public_reference, tracking_code, order_type, status, item_summary, amount, created_at")
        .eq("customer_user_id", session.user.id)
        .is("archived_at", null)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data || [];
    }
  };

  console.info("TAJ: Supabase connection module loaded.");
})();
