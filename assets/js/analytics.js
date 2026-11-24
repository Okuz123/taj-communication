/* TAJ COMMUNICATION — local-only privacy-conscious demo analytics.
   Counts browser sessions and page views on THIS device only. Replace with
   hosted analytics/backend before publishing for cross-device totals. */
(function () {
  const KEY = 'taj.demo.analytics.v1';
  const today = new Date().toISOString().slice(0, 10);
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (_) { return {}; } };
  const save = (data) => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (_) {} };
  const data = read();
  data.totalVisits = Number(data.totalVisits || 0);
  data.totalPageViews = Number(data.totalPageViews || 0);
  data.daily = data.daily && typeof data.daily === 'object' ? data.daily : {};
  data.daily[today] = data.daily[today] || { visits: 0, pageViews: 0 };
  if (!sessionStorage.getItem('taj.demo.visit.counted')) {
    data.totalVisits += 1;
    data.daily[today].visits += 1;
    sessionStorage.setItem('taj.demo.visit.counted', '1');
  }
  const recordPage = () => {
    const route = (location.hash || '#/home').split('?')[0].slice(0, 80);
    if (route.startsWith('#/admin')) return;
    const d = read();
    d.totalVisits = Number(d.totalVisits || data.totalVisits);
    d.totalPageViews = Number(d.totalPageViews || 0) + 1;
    d.daily = d.daily || {};
    d.daily[today] = d.daily[today] || { visits: 0, pageViews: 0 };
    d.daily[today].pageViews += 1;
    d.lastPage = route;
    d.lastSeen = new Date().toISOString();
    save(d);
  };
  save(data);
  window.TajAnalytics = {
    summary() {
      const d = read();
      const day = d.daily && d.daily[today] || { visits: 0, pageViews: 0 };
      return { totalVisits: Number(d.totalVisits || 0), totalPageViews: Number(d.totalPageViews || 0), todayVisits: Number(day.visits || 0), todayPageViews: Number(day.pageViews || 0), scope: 'This browser/device only' };
    },
    resetDemo() { localStorage.removeItem(KEY); }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', recordPage, { once: true }); else recordPage();
  window.addEventListener('hashchange', recordPage);
})();
