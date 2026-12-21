import { parse } from "tldts";
import type { FieldKind } from "../../lexicon/reference/types.ts";

export interface Frame {
  readonly host: string;
  readonly match: "host" | "registrableDomain";
  readonly purpose: "payment" | "sso";
  readonly kinds: readonly FieldKind[];
  readonly evidence: string;
  readonly reviewed: string;
}
export interface FrameFile {
  readonly schemaVersion: 1;
  readonly frames: readonly Frame[];
}

const DAY = 24 * 60 * 60 * 1000;
export const REVIEW_LIFETIME_DAYS = 365;

/** Private suffixes count too: every customer of `github.io` or `myshopify.com` is another site. */
const lookUp = (host: string) => parse(host, { allowPrivateDomains: true, extractHostname: false });

/** Why a host does not belong to exactly one site, or undefined when it does. */
export function hostError(host: string): string | undefined {
  const { publicSuffix, isIcann, isPrivate, isIp } = lookUp(host);
  if (isIp === true) return `"${host}" is an IP address`;
  if (isIcann !== true && isPrivate !== true) return `"${host}" has no known public suffix`;
  if (publicSuffix === host) return `"${host}" is a public suffix and covers unrelated sites`;
  return undefined;
}

function checkEvidence(evidence: string): string | undefined {
  if (!URL.canParse(evidence)) return `evidence "${evidence}" is not a URL`;
  const { hostname, port, username, password } = new URL(evidence);
  const isPublic = hostError(hostname) === undefined && `${port}${username}${password}` === "";
  return isPublic ? undefined : `evidence "${evidence}" is not a public page`;
}

function checkReview(reviewed: string, today: Date, release: boolean): string | undefined {
  const time = Date.parse(`${reviewed}T00:00:00Z`);
  // `Date.parse` accepts February 30 in some engines and moves it to March.
  if (Number.isNaN(time) || new Date(time).toISOString().slice(0, 10) !== reviewed) {
    return `"${reviewed}" is not a calendar date`;
  }
  const age = (Date.parse(`${today.toISOString().slice(0, 10)}T00:00:00Z`) - time) / DAY;
  // The reviewer's date may be one day ahead of UTC.
  if (age < -1) return `reviewed on ${reviewed}, which is in the future`;
  if (release && age > REVIEW_LIFETIME_DAYS) {
    return `last reviewed on ${reviewed}, more than ${REVIEW_LIFETIME_DAYS} days ago; review it again or remove it`;
  }
  return undefined;
}

/**
 * Checks what the schema cannot. An entry lets a cross-origin frame receive vault data, so it has to
 * name one site, once, with evidence that somebody read within the last year.
 */
export function checkFrames(
  { frames }: FrameFile,
  today: Date,
  { release = false } = {},
): string[] {
  const errors: string[] = [];
  const wide = new Set(
    frames.filter(({ match }) => match === "registrableDomain").map(({ host }) => host),
  );
  const seen = new Set<string>();
  for (const { host, match, evidence, reviewed } of frames) {
    const report = (error: string | undefined) => {
      if (error !== undefined) errors.push(`${host}: ${error}`);
    };
    if (seen.has(host)) report("is listed twice");
    seen.add(host);
    report(hostError(host));
    report(checkEvidence(evidence));
    report(checkReview(reviewed, today, release));

    const site = lookUp(host).domain ?? host;
    if (match === "registrableDomain" && site !== host) {
      report(`match "registrableDomain" needs the registrable domain itself, "${site}"`);
    }
    if (site !== host && wide.has(site)) {
      report(`is already covered by the entry for "${site}"`);
    }
  }
  return errors;
}
