import { expect, test } from "bun:test";
import { type StudioOutcome, campaignFor, consumeStudioOutcome, marketingChoice, openCleanLanding, studioForm, takeJourney } from "../app/lib/marketing-journeys";
import { canStartMarketingAnalytics, marketingReferrer } from "../app/lib/analytics-privacy";
import { normalizedPublicRequestUrl } from "../app/lib/url-normalization";

const origin = "https://mlai.au";
const query = "?utm_campaign=mlai_updates&utm_medium=email&utm_source=newsletter";

test("the three public landings accept only the complete newsletter and social mappings", () => {
  for (const path of ["/", "/kindness", "/mlai-studio"]) {
    for (const [params, key] of [[query, "newsletter"], [query.replace("email", "social").replace("newsletter", "linkedin"), "linkedin"]]) {
      const url = new URL(origin+path+params);
      expect(campaignFor(url)).toBe(key);
      expect(normalizedPublicRequestUrl(new Request(url))).toBeNull();
      expect(canStartMarketingAnalytics(url.href)).toBe(false);
    }
  }
  for (const url of [
    origin+"/events"+query, origin+"/kindness/app"+query, origin+"/kindness/login"+query,
    origin+"/mlai-studio/start-project"+query, origin+"/kindness/"+query,
    origin+"/"+query+"&token=private", origin+"/"+query+"&utm_medium=email",
    origin+"/"+query+"#private", origin+"/"+query.replace("newsletter","user%40example.test"),
    origin+"/"+query.replace("mlai_updates","secret"), "https://preview.example.test/"+query,
    "https://user:secret@mlai.au/"+query,
  ]) expect(campaignFor(new URL(url)),url).toBeUndefined();
});

test("unreviewed tagged landings strip sensitive values and keep the destination untracked", () => {
  for (const suffix of [query+"&token=private", "?utm_source=user%40example.test", query+"&utm_medium=email"]) {
    const target = normalizedPublicRequestUrl(new Request(origin+"/kindness"+suffix));
    expect(target?.href).toBe(origin+"/kindness?__mlai_private_document=1");
    expect(canStartMarketingAnalytics(target!.href)).toBeFalse();
    expect(normalizedPublicRequestUrl(new Request(target!))).toBeNull();
  }
});

test("consent defaults closed and privacy signals override a saved grant", () => {
  for (const signal of [{doNotTrack:"1"},{globalPrivacyControl:true}]) {
    const w = { navigator:signal,localStorage:{ getItem:()=>"granted" } } as unknown as Window;
    expect(marketingChoice(w)).toBe("denied");
  }
  expect(marketingChoice({navigator:{}} as Window)).toBe("denied");
  expect(marketingChoice({navigator:{},localStorage:{getItem:()=>null}} as unknown as Window)).toBeNull();
  for (const ref of [origin+"/kindness/app", origin+"/kindness/login",origin+"/events?account=a", "https://other.test/customer/private", "https://other.test/#private", "https://private-customer.example/", origin + "/articles/unreviewed-value"]) {
    expect(canStartMarketingAnalytics(origin+"/kindness",ref)).toBeFalse();
  }
});

test("a clean handoff keeps one fixed campaign or confirmed outcome for just one load", () => {
  const store = new Map<string,string>();
  let destination = "";
  const w = {
    localStorage:{getItem:()=>"granted"},
    sessionStorage:{getItem:(k:string)=>store.get(k),setItem:(k:string,v:string)=>store.set(k,v),removeItem:(k:string)=>store.delete(k)},
    location:{href:origin+"/mlai-studio",replace(path:string){destination=path;}},
  } as unknown as Window;
  openCleanLanding(w,"/mlai-studio","linkedin");
  expect(destination).toBe("/mlai-studio");
  const [storageKey, raw] = [...store.entries()][0];
  expect(Object.keys(JSON.parse(raw)).sort()).toEqual(["created","journey","path"]);
  expect(takeJourney(w)).toEqual({campaign:"linkedin"});
  expect(takeJourney(w)).toEqual({});
  for (const kind of ["studio_builder_application_submitted","studio_project_brief_submitted"] as const) {
    openCleanLanding(w,"/mlai-studio",kind);
    expect(takeJourney(w)).toEqual({outcome:kind});
    expect(takeJourney(w)).toEqual({});
  }
  for (const [journey, created, path] of [["unknown", Date.now(),"/mlai-studio"], ["newsletter",Date.now()-70000,"/mlai-studio"],
      ["newsletter", Date.now()+60000,"/mlai-studio"], ["newsletter",Date.now(),"/kindness"]]) {
    store.set(storageKey,JSON.stringify({journey,created,path}));
    expect(takeJourney(w)).toEqual({});
    expect(store.size).toBe(0);
  }
});

test("only the two exact, public Studio intake forms can issue the matching receipt", () => {
  expect(studioForm(new URL(origin+"/mlai-studio/build-with-us#apply"))).toBe("studio_builder_application_submitted");
  expect(studioForm(new URL(origin+"/mlai-studio/start-project"))).toBe("studio_project_brief_submitted");
  for (const path of ["/kindness/app", "/mlai-studio", "/mlai-studio/start-project?token=t", "/mlai-studio/build-with-us#private"]) {
    expect(studioForm(new URL(origin+path))).toBeUndefined();
  }
});


test("recognised search and campaign referrers retain only a reviewed origin", () => {
  for (const ref of ["https://www.google.com.au/", "https://www.linkedin.com/", "https://mlaiaus.substack.com/"]) {
    expect(canStartMarketingAnalytics(origin, ref)).toBeTrue();
    expect(marketingReferrer(origin, ref)).toBe(new URL(ref).origin);
    expect(canStartMarketingAnalytics(origin, ref + "customer/")).toBeFalse();
  }
});


test("a mounted receipt can emit once on clean Studio across route changes and a fresh submission can emit again", () => {
  const name: StudioOutcome = "studio_project_brief_submitted";
  const pending = { current: name as StudioOutcome | undefined };
  const studio = origin + "/mlai-studio";
  for (const href of [origin + "/articles", studio + "?token=fixture", studio + "#private", "https://preview.test/mlai-studio"]) {
    expect(consumeStudioOutcome(pending, href)).toBeUndefined();
  }
  expect(consumeStudioOutcome(pending, studio)).toBe(name);
  for (const href of [origin + "/articles", studio, origin + "/articles", studio, studio]) {
    expect(consumeStudioOutcome(pending, href)).toBeUndefined();
  }
  pending.current = name;
  expect(consumeStudioOutcome(pending, studio)).toBe(name);
  expect(consumeStudioOutcome(pending, studio)).toBeUndefined();
});
