// Cloudflare Pages Function: /api/stats
// Password-protected proxy to Cloudflare Web Analytics (GraphQL).
// Secrets (set on the Pages project, never in the repo):
//   ADMIN_PASSWORD     - gate for the /admin dashboard
//   CF_ANALYTICS_TOKEN - API token with Account Analytics read

const ACCOUNT = "ab70710e00f924f5bbf824b838475eda";
const SITE_TAG = "de0efe1b6ec54d49bdb73cca22c42865";
const ZONE_TAG = "34f3ca77287ffce74edd57ad23568c64";

const QUERY = `query($acc:string!,$zone:string!,$since:string!,$tag:string!){viewer{zones(filter:{zoneTag:$zone}){infra: httpRequests1dGroups(limit:120,filter:{date_geq:$since},orderBy:[date_ASC]){dimensions{date} sum{requests cachedRequests pageViews threats} uniq{uniques}}} accounts(filter:{accountTag:$acc}){
  total: rumPageloadEventsAdaptiveGroups(limit:1,filter:{date_geq:$since,siteTag:$tag}){count sum{visits}}
  daily: rumPageloadEventsAdaptiveGroups(limit:120,filter:{date_geq:$since,siteTag:$tag},orderBy:[date_ASC]){count sum{visits} dimensions{date}}
  paths: rumPageloadEventsAdaptiveGroups(limit:50,filter:{date_geq:$since,siteTag:$tag},orderBy:[count_DESC]){count dimensions{requestPath}}
  countries: rumPageloadEventsAdaptiveGroups(limit:10,filter:{date_geq:$since,siteTag:$tag},orderBy:[count_DESC]){count dimensions{countryName}}
  referers: rumPageloadEventsAdaptiveGroups(limit:10,filter:{date_geq:$since,siteTag:$tag},orderBy:[count_DESC]){count dimensions{refererHost}}
  browsers: rumPageloadEventsAdaptiveGroups(limit:8,filter:{date_geq:$since,siteTag:$tag},orderBy:[count_DESC]){count dimensions{userAgentBrowser}}
  devices: rumPageloadEventsAdaptiveGroups(limit:5,filter:{date_geq:$since,siteTag:$tag},orderBy:[count_DESC]){count dimensions{deviceType}}
}}}`;

export async function onRequestGet({ request, env }) {
  const json = (o, status = 200) =>
    new Response(JSON.stringify(o), {
      status,
      headers: { "content-type": "application/json", "cache-control": "no-store" },
    });

  if (!env.ADMIN_PASSWORD || !env.CF_ANALYTICS_TOKEN)
    return json({ error: "not_configured" }, 503);

  const key = request.headers.get("x-admin-key") || "";
  const enc = new TextEncoder();
  const a = enc.encode(key);
  const b = enc.encode(env.ADMIN_PASSWORD);
  let ok = a.length === b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++)
    ok = ok && a[i % a.length] === b[i % b.length];
  if (!ok) return json({ error: "unauthorized" }, 401);

  let days = parseInt(new URL(request.url).searchParams.get("days") || "30", 10);
  if (![7, 30, 90].includes(days)) days = 30;
  const since = new Date(Date.now() - days * 864e5).toISOString().slice(0, 10);

  const res = await fetch("https://api.cloudflare.com/client/v4/graphql", {
    method: "POST",
    headers: {
      authorization: `Bearer ${env.CF_ANALYTICS_TOKEN}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({ query: QUERY, variables: { acc: ACCOUNT, zone: ZONE_TAG, since, tag: SITE_TAG } }),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok || !data || data.errors)
    return json(
      { error: "upstream", detail: (data && data.errors && data.errors[0] && data.errors[0].message) || res.status },
      502,
    );

  const zones = data.data.viewer.zones;
  return json({
    since,
    days,
    infra: (zones && zones[0] && zones[0].infra) || [],
    ...data.data.viewer.accounts[0],
  });
}
