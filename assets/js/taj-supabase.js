/* TAJ COMMUNICATION V16 — dependency-free Supabase REST/Auth client.
   Uses Supabase's documented HTTP endpoints; no third-party SDK CDN is required. */
(function () {
  "use strict";
  const url = String(window.TAJ_SUPABASE_URL || "").replace(/\/+$/, "");
  const key = String(window.TAJ_SUPABASE_PUBLISHABLE_KEY || "");
  const STORAGE = "taj.supabase.rest.session.v1";
  const listeners = new Set();

  function readSession() {
    try {
      const raw = localStorage.getItem(STORAGE);
      if (!raw) return null;
      const s = JSON.parse(raw);
      if (!s || !s.access_token || !s.user) return null;
      if (s.expires_at && Date.now() > s.expires_at * 1000) {
        // Do not silently keep an expired access token. Refresh is handled below.
        return s.refresh_token ? s : null;
      }
      return s;
    } catch (_) { return null; }
  }
  let session = readSession();
  function saveSession(s, event) {
    session = s || null;
    try {
      if (session) localStorage.setItem(STORAGE, JSON.stringify(session));
      else localStorage.removeItem(STORAGE);
    } catch (_) {}
    for (const cb of listeners) {
      try { cb(event || (session ? "SIGNED_IN" : "SIGNED_OUT"), session); } catch (e) { console.error(e); }
    }
  }
  function authHeaders(token) {
    return { "apikey": key, "Authorization": "Bearer " + (token || key), "Content-Type": "application/json" };
  }
  async function request(path, options) {
    if (!url || !key) throw new Error("Supabase project URL or publishable key is missing.");
    const response = await fetch(url + path, options || {});
    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      const message = body.msg || body.message || body.error_description || body.error || ("Supabase request failed (" + response.status + ").");
      throw new Error(String(message));
    }
    return body;
  }
  async function refreshIfNeeded() {
    if (!session || !session.refresh_token) return session;
    if (!session.expires_at || Date.now() < (session.expires_at - 60) * 1000) return session;
    const data = await request("/auth/v1/token?grant_type=refresh_token", {
      method: "POST", headers: authHeaders(), body: JSON.stringify({ refresh_token: session.refresh_token })
    });
    const next = Object.assign({}, data, { expires_at: Math.floor(Date.now()/1000) + Number(data.expires_in || 3600) });
    saveSession(next, "TOKEN_REFRESHED");
    return session;
  }
  const auth = {
    async signUp({email,password,options={}}) {
      const data = await request("/auth/v1/signup", {
        method:"POST", headers:authHeaders(),
        body:JSON.stringify({email,password,data:options.data || {}})
      });
      if (data.access_token) saveSession(Object.assign({},data,{expires_at:Math.floor(Date.now()/1000)+Number(data.expires_in||3600)}),"SIGNED_IN");
      return { data:{ user:data.user || data, session:data.access_token ? session : null }, error:null };
    },
    async signInWithPassword({email,password}) {
      const data = await request("/auth/v1/token?grant_type=password", {
        method:"POST", headers:authHeaders(), body:JSON.stringify({email,password})
      });
      saveSession(Object.assign({},data,{expires_at:Math.floor(Date.now()/1000)+Number(data.expires_in||3600)}),"SIGNED_IN");
      return { data:{user:data.user,session}, error:null };
    },
    async getSession() {
      try { await refreshIfNeeded(); } catch (e) { saveSession(null,"SIGNED_OUT"); throw e; }
      return { data:{session}, error:null };
    },
    async signOut() {
      const current = await refreshIfNeeded();
      if (current && current.access_token) {
        await request("/auth/v1/logout", {method:"POST",headers:authHeaders(current.access_token)});
      }
      saveSession(null,"SIGNED_OUT");
      return {error:null};
    },
    onAuthStateChange(callback) {
      listeners.add(callback);
      queueMicrotask(() => { try { callback("INITIAL_SESSION", session); } catch(e) {} });
      return { data:{ subscription:{ unsubscribe:()=>listeners.delete(callback) } } };
    }
  };
  function query(table) {
    let method="GET", body=null, params=new URLSearchParams(), prefer="", single=false;
    const builder={
      select(columns="*"){params.set("select",columns); if(method==="POST"||method==="PATCH")prefer=prefer?prefer+",return=representation":"return=representation";return builder;},
      upsert(value,opts={}){method="POST";body=value;prefer="resolution=merge-duplicates,return=representation";if(opts.onConflict)params.set("on_conflict",opts.onConflict);return builder;},
      insert(value){method="POST";body=value;prefer="return=representation";return builder;},
      update(value){method="PATCH";body=value;return builder;},
      eq(column,value){params.append(column,"eq."+value);return builder;},
      is(column,value){params.append(column,"is."+value);return builder;},
      order(column,opts={}){params.append("order",column+"."+(opts.ascending===false?"desc":"asc"));return builder;},
      limit(value){params.set("limit",String(value));return builder;},
      maybeSingle(){single=true;return execute();},
      then(resolve,reject){return execute().then(resolve,reject);}
    };
    async function execute(){
      const current=await refreshIfNeeded();
      const headers=authHeaders(current?.access_token);
      if(prefer)headers.Prefer=prefer;
      if(single)headers.Accept="application/vnd.pgrst.object+json";
      if(body!==null)headers["Content-Type"]="application/json";
      const suffix=params.toString()?"?"+params.toString():"";
      try {
        const data=await request("/rest/v1/"+encodeURIComponent(table)+suffix,{method,headers,body:body===null?undefined:JSON.stringify(body)});
        return {data,error:null};
      } catch(error) {
        if(single && /0 rows|multiple rows/i.test(error.message)) return {data:null,error:null};
        return {data:null,error};
      }
    }
    return builder;
  }
  const db={
    auth,
    from:query,
    async rpc(name,args={}) {
      const current=await refreshIfNeeded();
      try { const data=await request("/rest/v1/rpc/"+encodeURIComponent(name),{method:"POST",headers:authHeaders(current?.access_token),body:JSON.stringify(args)});return {data,error:null}; }
      catch(error){return {data:null,error};}
    }
  };
  if (!url || !key) {
    console.error("TAJ Supabase config missing. Check assets/js/supabase-config.js.");
    window.TAJ_DB=null; window.TAJ_AUTH=null; return;
  }
  window.TAJ_DB=db;
  window.TAJ_AUTH={
    async register(name,email,password,phone) {
      const {data}=await auth.signUp({email:String(email).trim().toLowerCase(),password,options:{data:{display_name:String(name).trim(),phone:String(phone||"").replace(/\D/g,"").slice(-10)}}});
      if(data.user && data.session) {
        const result=await db.from("customer_profiles").upsert({user_id:data.user.id,display_name:String(name).trim(),email:String(email).trim().toLowerCase(),phone:String(phone||"").replace(/\D/g,"").slice(-10)},{onConflict:"user_id"});
        if(result.error) throw result.error;
      }
      return data;
    },
    async login(email,password){const {data}=await auth.signInWithPassword({email:String(email).trim().toLowerCase(),password});return data;},
    async logout(){const result=await auth.signOut();if(result.error)throw result.error;},
    async session(){const result=await auth.getSession();return result.data.session;},
    async profile(){const s=await this.session();if(!s)return null;const r=await db.from("customer_profiles").select("*").eq("user_id",s.user.id).maybeSingle();if(r.error)throw r.error;return r.data;}
  };
  window.TAJ_ORDERS={
    async create(order){
      const s=await window.TAJ_AUTH.session();if(!s)throw new Error("Please sign in before submitting an order.");
      const result=await request("/functions/v1/create-order",{method:"POST",headers:authHeaders(s.access_token),body:JSON.stringify(order)});
      return result.order;
    },
    async mine(){
      const s=await window.TAJ_AUTH.session();if(!s)throw new Error("Please sign in.");
      const r=await db.from("shop_orders").select("id, public_reference, tracking_code, order_type, status, item_summary, amount, created_at").eq("customer_user_id",s.user.id).is("archived_at","null").order("created_at",{ascending:false});
      if(r.error)throw r.error;return r.data||[];
    }
  };
  console.info("TAJ V16: Supabase REST/Auth client initialized.");
})();