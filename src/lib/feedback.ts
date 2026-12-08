import { site } from "../site.config";

/** The two thumbs at the end of a session. Each opens its own small page, so a tap counts as a page view. */
export const votes = {
  worked: { thumb: "👍", label: "Worked", heading: "Counted. Thanks!", question: "Anything else?", tone: "bg-go" },
  didnt: { thumb: "👎", label: "Didn't", heading: "Noted. Thanks!", question: "What got in the way?", tone: "bg-warn" },
} as const;
export type Vote = keyof typeof votes;

/** The comment form; session and vote travel as hidden fields. Fails the build on a placeholder URL. */
export function commentUrl(slug: string, vote: Vote): string {
  if (!site.tallyFormUrl.startsWith("https://")) {
    throw new Error(
      `site.tallyFormUrl is "${site.tallyFormUrl}": set a real https:// feedback form URL in src/site.config.ts (or TALLY_FORM_URL) before building with sessions.`,
    );
  }
  return `${site.tallyFormUrl}?session=${encodeURIComponent(slug)}&vote=${vote}`;
}
