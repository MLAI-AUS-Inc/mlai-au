import type { Route } from "./+types/kindness";
import KindnessPage from "~/components/kindness/KindnessPage";
import { meta as page } from "~/data/kindness";
import tokensCss from "~/styles/kindness/tokens.css?url";
import recapCss from "~/styles/kindness/recap.css?url";

export function meta({}: Route.MetaArgs) {
  return [
    { title: page.title },
    { name: "description", content: page.description },
    { property: "og:title", content: page.title },
    { property: "og:description", content: page.description },
    { property: "og:type", content: "website" },
    { property: "og:image", content: page.image },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
    { property: "og:image:alt", content: page.imageAlt },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: page.title },
    { name: "twitter:description", content: page.description },
    { name: "twitter:image", content: page.image },
    { name: "theme-color", content: page.themeColor },
  ];
}

export const links: Route.LinksFunction = () => [
  { rel: "stylesheet", href: tokensCss },
  { rel: "stylesheet", href: recapCss },
];

export default function KindnessRoute() {
  return <KindnessPage />;
}
