/* TAJ COMMUNICATION V18 — dependency-free Supabase REST/Auth client.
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
      let remoteError = null;
      try {
        const current = await refreshIfNeeded();
        if (current && current.access_token) {
          await request("/auth/v1/logout", {method:"POST",headers:authHeaders(current.access_token)});
        }
      } catch (error) {
        remoteError = error;
      } finally {
        // Always clear this browser's session, even if the network is unavailable.
        saveSession(null,"SIGNED_OUT");
      }
      if (remoteError) console.warn("TAJ: remote sign-out could not be confirmed; local session was cleared.", remoteError);
      return {error:null};
    },
    async resetPasswordForEmail(email, options={}) {
      const redirectTo = String(options.redirectTo || (location.origin + location.pathname));
      const data = await request("/auth/v1/recover?redirect_to=" + encodeURIComponent(redirectTo), {
        method:"POST", headers:authHeaders(),
        body:JSON.stringify({email:String(email||"").trim().toLowerCase()})
      });
      return {data,error:null};
    },
    async updatePassword(password, accessToken) {
      const token = accessToken || (await refreshIfNeeded())?.access_token;
      if (!token) throw new Error("Your password-reset link is missing or expired. Request a new reset email.");
      const data = await request("/auth/v1/user", {
        method:"PUT", headers:authHeaders(token), body:JSON.stringify({password:String(password||"")})
      });
      return {data,error:null};
    },
    recoveryToken() {
      try {
        const params = new URLSearchParams(String(location.hash||"").replace(/^#/,""));
        return params.get("type")==="recovery" ? params.get("access_token") : null;
      } catch (_) { return null; }
    },
    onAuthStateChange(callback) {
      listeners.add(callback);
      queueMicrotask(() => { try { callback("INITIAL_SESSION", session); } catch(e) {} });
      return { data:{ subscription:{ unsubscribe:()=>listeners.delete(callback) } } };
    }
  };
  function query(table) {
    let method="GET", body=null, params=new URLSearchParams(), prefer="", single=false, range=null;
    const builder={
      select(columns="*"){params.set("select",columns); if(method==="POST"||method==="PATCH")prefer=prefer?prefer+",return=representation":"return=representation";return builder;},
      upsert(value,opts={}){method="POST";body=value;prefer="resolution=merge-duplicates,return=representation";if(opts.onConflict)params.set("on_conflict",opts.onConflict);return builder;},
      insert(value){method="POST";body=value;prefer="return=representation";return builder;},
      update(value){method="PATCH";body=value;return builder;},
      eq(column,value){params.append(column,"eq."+value);return builder;},
      is(column,value){params.append(column,"is."+value);return builder;},
      in(column,values){if(!Array.isArray(values)||!values.length)return builder;const list=values.map(value=>{const s=String(value);return '"' + s.replace(/\\/g,"\\\\").replace(/"/g,'\\"') + '"' }).join(",");params.append(column,"in.("+list+")");return builder;},
      not(column,operator,value){params.append(column,"not."+operator+"."+value);return builder;},
      order(column,opts={}){params.append("order",column+"."+(opts.ascending===false?"desc":"asc"));return builder;},
      limit(value){params.set("limit",String(value));return builder;},
      range(from,to){const start=Number(from),end=Number(to);if(!Number.isInteger(start)||!Number.isInteger(end)||start<0||end<start)throw new Error("Invalid query range.");range={start,end};return builder;},
      maybeSingle(){single=true;return execute();},
      then(resolve,reject){return execute().then(resolve,reject);}
    };
    async function execute(){
      const current=await refreshIfNeeded();
      const headers=authHeaders(current?.access_token);
      if(prefer)headers.Prefer=prefer;
      if(range){headers["Range-Unit"]="items";headers.Range=range.start+"-"+range.end;}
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
  // Minimal Supabase Storage REST adapter used by the payment module.
  // Keep it on the same authenticated client as database and Auth requests.
  const storage={
    from(bucket){
      const bucketName=String(bucket||"").trim();
      if(!bucketName) throw new Error("Storage bucket name is required.");
      const objectPath=path=>String(path||"").split("/").filter(Boolean).map(encodeURIComponent).join("/");
      async function storageRequest(path,options={}){
        const current=await refreshIfNeeded();
        const headers={apikey:key,Authorization:"Bearer "+(current?.access_token||key),...(options.headers||{})};
        const response=await fetch(url+"/storage/v1"+path,{...options,headers});
        const body=await response.json().catch(()=>({}));
        if(!response.ok) throw new Error(body.message||body.error||body.error_description||("Supabase Storage request failed ("+response.status+")."));
        return body;
      }
      return {
        async upload(path,file,options={}){
          try{
            if(!(file instanceof Blob)) throw new Error("Storage upload requires a File or Blob.");
            const clean=objectPath(path);if(!clean)throw new Error("Storage file path is required.");
            const data=await storageRequest("/object/"+encodeURIComponent(bucketName)+"/"+clean,{
              method:"POST",
              headers:{"Content-Type":options.contentType||file.type||"application/octet-stream","cache-control":"max-age="+String(options.cacheControl||"3600"),"x-upsert":String(!!options.upsert)},
              body:file
            });
            return {data:{path:String(path),fullPath:data.Key||bucketName+"/"+String(path),id:data.Id||null},error:null};
          }catch(error){return {data:null,error};}
        },
        async remove(paths){
          try{
            const prefixes=(Array.isArray(paths)?paths:[paths]).map(x=>String(x||"")).filter(Boolean);
            if(!prefixes.length)return {data:[],error:null};
            const data=await storageRequest("/object/"+encodeURIComponent(bucketName),{method:"DELETE",headers:{"Content-Type":"application/json"},body:JSON.stringify({prefixes})});
            return {data,error:null};
          }catch(error){return {data:null,error};}
        },
        async createSignedUrl(path,expiresIn=60){
          try{
            const data=await storageRequest("/object/sign/"+encodeURIComponent(bucketName)+"/"+objectPath(path),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({expiresIn:Number(expiresIn)||60})});
            const signed=data.signedURL||data.signedUrl||"";
            return {data:{signedUrl:signed.startsWith("http")?signed:url+"/storage/v1"+signed},error:null};
          }catch(error){return {data:null,error};}
        },
        getPublicUrl(path){
          const publicUrl=url+"/storage/v1/object/public/"+encodeURIComponent(bucketName)+"/"+objectPath(path);
          return {data:{publicUrl}};
        }
      };
    }
  };
  const db={
    auth,
    from:query,
    storage,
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
    async register(name,email,password,phone,locationInfo={}) {
      const ua=String(navigator.userAgent||"");
      const device=/tablet|ipad/i.test(ua)?"Tablet":/mobi|android|iphone/i.test(ua)?"Mobile":"Desktop";
      const browser=/edg\//i.test(ua)?"Edge":/firefox\//i.test(ua)?"Firefox":/chrome\//i.test(ua)?"Chrome":/safari\//i.test(ua)?"Safari":"Other";
      const metadata={display_name:String(name).trim(),phone:String(phone||"").replace(/\D/g,"").slice(-10),city:String(locationInfo.city||"").trim().slice(0,80),state:String(locationInfo.state||"").trim().slice(0,80),device_label:device,browser_label:browser};
      const {data}=await auth.signUp({email:String(email).trim().toLowerCase(),password,options:{data:metadata}});
      if(data.user && data.session) {
        const result=await db.from("customer_profiles").upsert({user_id:data.user.id,display_name:String(name).trim(),email:String(email).trim().toLowerCase(),phone:String(phone||"").replace(/\D/g,"").slice(-10),city:metadata.city||null,state:metadata.state||null,device_label:device,browser_label:browser},{onConflict:"user_id"});
        if(result.error) throw result.error;
      }
      return data;
    },
    async login(email,password){
      const {data}=await auth.signInWithPassword({email:String(email).trim().toLowerCase(),password});
      if(data.user && data.session){
        const meta=data.user.user_metadata||{};
        const profile=await db.from("customer_profiles").upsert({
          user_id:data.user.id,
          display_name:String(meta.display_name||meta.name||"").trim(),
          email:String(data.user.email||email).trim().toLowerCase(),
          phone:String(meta.phone||"").replace(/\D/g,"").slice(-10)
        },{onConflict:"user_id"});
        if(profile.error) throw profile.error;
        const status=await db.from("customer_profiles").select("is_blocked").eq("user_id",data.user.id).maybeSingle();
        if(status.error) throw status.error;
        if(status.data && status.data.is_blocked){ await auth.signOut(); throw new Error("This customer account is currently blocked. Please contact TAJ COMMUNICATION."); }
      }
      return data;
    },
    async logout(){const result=await auth.signOut();if(result.error)throw result.error;},
    async resetPassword(email){return auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname});},
    async completePasswordReset(password){const token=auth.recoveryToken();if(!token)throw new Error("Reset link is missing or expired. Request a new password-reset email.");const result=await auth.updatePassword(password,token);try{history.replaceState(null,"",location.pathname+location.search+"#/login");}catch(_){}return result.data;},
    async completeInvitePassword(password,token){if(!token)throw new Error("Invitation link is missing or expired. Ask the main admin to send a new invitation.");const result=await auth.updatePassword(password,token);return result.data;},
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
      const r=await db.from("shop_orders").select("id, public_reference, tracking_code, order_type, status, item_summary, amount, customer_phone, customer_name, order_details, deleted_at, created_at, payment_status, payment_method").eq("customer_user_id",s.user.id).is("archived_at","null").is("deleted_at","null").order("created_at",{ascending:false});
      if(r.error)throw r.error;return r.data||[];
    }
  };
  console.info("TAJ V18: Supabase REST/Auth client initialized.");
})();