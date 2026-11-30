import { appConfig } from "~/config/app";

// GitHub and GitLab contribution calendars added up by day. It runs on the server because GitLab
// sends no CORS headers. If one of them fails, the other still shows and `sources` says which.

const GITHUB = `https://github-contributions-api.jogruber.de/v4/${appConfig.githubUser}?y=last`;
const GITLAB_EVENTS = "https://gitlab.com/api/v4/events";
const GITLAB_PUBLIC = `https://gitlab.com/users/${appConfig.gitlabUser}/calendar.json`;

// Events that are not work: entering or leaving a project, deleting a branch
const NOT_WORK = ["joined", "left", "expired", "deleted"];

const DAY = 86_400_000;
const isoDay = (time: number) => new Date(time).toISOString().slice(0, 10);

async function fromGithub(): Promise<Record<string, number>> {
  const { contributions } = await $fetch<{ contributions: { date: string; count: number }[] }>(GITHUB, { timeout: 8000 });
  return Object.fromEntries(contributions.map(({ date, count }) => [date, count]));
}

/** The public calendar leaves private projects out; GITLAB_TOKEN (scope read_user) counts them, one per event. */
async function fromGitlab(): Promise<Record<string, number>> {
  const token = process.env.GITLAB_TOKEN;
  if (!token) return $fetch<Record<string, number>>(GITLAB_PUBLIC, { timeout: 8000 });

  const counts: Record<string, number> = {};
  let page = "1";
  while (page) {
    const response = await $fetch.raw<{ action_name: string; created_at: string }[]>(GITLAB_EVENTS, {
      headers: { "PRIVATE-TOKEN": token },
      query: { after: isoDay(Date.now() - 367 * DAY), per_page: 100, page },
      timeout: 8000,
    });
    for (const event of response._data ?? []) {
      if (NOT_WORK.includes(event.action_name)) continue;
      const date = event.created_at.slice(0, 10);
      counts[date] = (counts[date] ?? 0) + 1;
    }
    page = response.headers.get("x-next-page") ?? "";
  }
  return counts;
}

export default defineCachedEventHandler(
  async () => {
    const results = await Promise.allSettled([fromGithub(), fromGitlab()]);
    const calendars = results.flatMap((result, index) => {
      const name = ["GitHub", "GitLab"][index]!;
      if (result.status === "fulfilled") return [{ name, counts: result.value }];
      console.error(`[activity] ${name} failed:`, result.reason?.message);
      return [];
    });
    if (!calendars.length) throw createError({ statusCode: 502, message: "GitHub and GitLab did not answer." });

    const today = Date.now();
    const days = Array.from({ length: 366 }, (_, index) => {
      const date = isoDay(today - (365 - index) * DAY);
      return { date, count: calendars.reduce((sum, { counts }) => sum + (Number(counts[date]) || 0), 0) };
    });

    // Levels 1 to 4 are the quarters of the days that have something, as the two sites scale differently
    const active = days.map(({ count }) => count).filter(Boolean).sort((a, b) => a - b);
    const cuts = [0.25, 0.5, 0.75].map((part) => active[Math.floor(active.length * part)] ?? 0);

    return {
      sources: calendars.map(({ name }) => name),
      total: active.reduce((sum, count) => sum + count, 0),
      days: days.map((day) => ({ ...day, level: day.count ? 1 + cuts.filter((cut) => day.count > cut).length : 0 })),
    };
  },
  { maxAge: 3600 },
);
