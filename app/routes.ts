import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/_index.tsx"),
  route("/sponsors", "routes/sponsors.tsx"),
  route("/mlai-studio", "routes/mlai-studio.tsx"),
  route("/mlai-studio/build-with-us", "routes/mlai-studio.build-with-us.tsx"),
  route("/mlai-studio/start-project", "routes/mlai-studio.start-project.tsx"),
  route("/press-kit", "routes/press-kit.tsx"),
  route("/volunteers", "routes/volunteers.tsx"),
  route("/events", "routes/events.tsx"),
  route("/contact", "routes/contact.tsx"),
  route("/community", "routes/community.tsx"),
  route("/join", "routes/join.tsx"),
  route("/how-to-pitch-your-idea", "routes/how-to-pitch-your-idea.tsx"),
  route("/privacy", "routes/privacy.tsx"),
  route("/terms", "routes/terms.tsx"),
  route("/resources", "routes/resources.tsx"),
  route("/displaylink", "routes/displaylink.tsx"),
  route("/roo", "routes/roo.tsx"),
  route("/roo/topup", "routes/roo.topup.tsx"),
  route("/mentors", "routes/mentors.tsx"),
  route("/kindness", "routes/kindness.tsx"),
  // Hacks of Kindness signed-in area: the only website routes that read the member session.
  route("/kindness/login", "routes/kindness.login.tsx"),
  route("/kindness/logout", "routes/kindness.logout.tsx"),
  route("/verify-email", "routes/kindness.verify-email.tsx"),
  route("/kindness/judge/:token", "routes/kindness.judge.tsx"),
  route("/kindness/app", "routes/kindness.app.tsx", [
    index("routes/kindness.app._index.tsx"),
    route("team", "routes/kindness.app.team.tsx"),
    route("briefs", "routes/kindness.app.briefs.tsx"),
    route("pitch", "routes/kindness.app.pitch.tsx"),
    route("judging", "routes/kindness.app.judging.tsx"),
    route("updates", "routes/kindness.app.updates.tsx"),
    route("submit", "routes/kindness.app.submit.tsx"),
    route("credits", "routes/kindness.app.credits.tsx"),
    route("location", "routes/kindness.app.location.tsx"),
    route("organisers", "routes/kindness.app.organisers.tsx"),
    route("organisers/teams.csv", "routes/kindness.app.organisers.teams-csv.tsx"),
    route("organisers/schedule", "routes/kindness.app.organisers.schedule.tsx"),
    route("organisers/judging", "routes/kindness.app.organisers.judging.tsx"),
    route("resources/:resourceId/:linkIndex", "routes/kindness.app.resource.tsx"),
  ]),
  route("/rhok", "routes/article-link-cleanups.tsx", { id: "cleanup-rhok" }),
  route("/hacks-of-kindness", "routes/article-link-cleanups.tsx", { id: "cleanup-hacks-of-kindness" }),
  route("/&", "routes/article-link-cleanups.tsx", { id: "cleanup-root-ampersand" }),
  route("/$", "routes/article-link-cleanups.tsx", { id: "cleanup-root-dollar" }),
  route("/practical-ai-learning-beginners-builders", "routes/article-link-cleanups.tsx", { id: "cleanup-practical-ai-learning" }),
  route("/ai-startup-building-pitching", "routes/article-link-cleanups.tsx", { id: "cleanup-ai-startup-building-pitching" }),
  route("/templates/startup-traction", "routes/article-link-cleanups.tsx", { id: "cleanup-startup-traction-template" }),
  route("/ai-careers-learning", "routes/article-link-cleanups.tsx", { id: "cleanup-ai-careers-learning" }),
  route("/ai-engineering-development", "routes/article-link-cleanups.tsx", { id: "cleanup-ai-engineering-development" }),
  route("/ai-founder-community-pitching-ideas", "routes/article-link-cleanups.tsx", { id: "cleanup-ai-founder-community-pitching-ideas" }),
  route("/ai-events-meetups-australia", "routes/article-link-cleanups.tsx", { id: "cleanup-ai-events-meetups-australia" }),

  // Hackathon pages
  route("/hackathon", "routes/article-link-cleanups.tsx", { id: "cleanup-hackathon-singular" }),
  route("/hackathons", "routes/hackathons.tsx"),
  route("/healthhack", "routes/healthhack.tsx"),
  route("/medhack", "routes/medhack.tsx"),

  // Misc
  route("/.well-known/appspecific/com.chrome.devtools.json", "routes/chrome-devtools.tsx"),

  route("resources/article-events", "routes/article-events.ts"),

  // Article Routes
  route("/articles", "routes/articles.index.tsx"),
  route("/articles/featured/weekly-deep-dive-into-ai-and-ml-advancements-updates", "routes/article-link-cleanups.tsx", { id: "cleanup-featured-weekly-deep-dive" }),
  route("/articles/featured/weekly-deep-dive-into-ai-and-ml-advancements-updates-issue-2", "routes/article-link-cleanups.tsx", { id: "cleanup-featured-weekly-deep-dive-issue-2" }),
  route("/articles/careers/best-way-to-learn-about-ai-2026", "routes/article-link-cleanups.tsx", { id: "cleanup-careers-best-way-to-learn-ai-2026" }),
  route("/articles/startups/how-vcs-value-startups", "routes/article-link-cleanups.tsx", { id: "cleanup-startups-how-vcs-value-startups" }),
  route("/articles/ai-startup-accelerator", "routes/article-link-cleanups.tsx", { id: "cleanup-ai-startup-accelerator" }),
  route("/articles/featured/ai-startup-accelerator", "routes/article-link-cleanups.tsx", { id: "cleanup-featured-ai-startup-accelerator" }),
  route("/articles/featured/what-is-artificial-intelligence-with-example-for-everyday-readers", "routes/article-link-cleanups.tsx", { id: "cleanup-ai-example-duplicate" }),
  route("/articles/featured/how-to-startup-a-practical-guide-for-first-time-founders", "routes/article-link-cleanups.tsx", { id: "cleanup-how-to-startup-duplicate" }),
  route("/articles/featured/what-is-agi-in-artificial-intelligence-and-why-it-matters", "routes/article-link-cleanups.tsx", { id: "cleanup-agi-acronym-duplicate" }),
  route("/articles/*", "routes/articles.slug.tsx"),

  // Vibe Raising public landing
  route("/vibe-raising", "routes/vibe-raising-landing.tsx"),

  // Public overview of the founder workspace in MLAI Chat
  route("/founder-tools/start", "routes/founder-tools-start.tsx"),
] satisfies RouteConfig;
