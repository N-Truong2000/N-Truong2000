import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const config = JSON.parse(await fs.readFile(path.join(__dirname, 'config.json'), 'utf8'));
const samplePath = path.join(__dirname, 'sample.json');
const outPath = path.join(__dirname, 'data.json');
const token = process.env.GITHUB_TOKEN || '';

async function fetchGraphQL(query, variables) {
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      'User-Agent': 'n-truong2000-profile-generator',
    },
    body: JSON.stringify({ query, variables }),
  });
  if (!res.ok) throw new Error(`GraphQL HTTP ${res.status}`);
  const json = await res.json();
  if (json.errors) throw new Error(json.errors.map((e) => e.message).join('; '));
  return json.data;
}

function calcStreaks(days) {
  let longest = 0;
  let running = 0;
  for (const d of days) {
    if (d.contributionCount > 0) {
      running += 1;
      if (running > longest) longest = running;
    } else {
      running = 0;
    }
  }
  let current = 0;
  for (let i = days.length - 1; i >= 0; i--) {
    if (days[i].contributionCount > 0) {
      current += 1;
    } else if (i === days.length - 1) {
      // Allow today to still be 0 if yesterday was active
      continue;
    } else {
      break;
    }
  }
  return { current, longest };
}

function toLevel(count) {
  if (count <= 0) return 0;
  if (count <= 2) return 1;
  if (count <= 5) return 2;
  if (count <= 10) return 3;
  return 4;
}

async function run() {
  if (!token) {
    console.log('No GITHUB_TOKEN found; copying sample.json -> data.json');
    await fs.copyFile(samplePath, outPath);
    return;
  }

  const query = `
    query($login: String!) {
      user(login: $login) {
        repositories(first: 100, ownerAffiliations: OWNER, isFork: false) {
          totalCount
          nodes {
            stargazerCount
            languages(first: 5, orderBy: { field: SIZE, direction: DESC }) {
              edges {
                size
                node { name }
              }
            }
          }
        }
        pullRequests(states: [OPEN, MERGED, CLOSED]) { totalCount }
        issues { totalCount }
        contributionsCollection {
          totalCommitContributions
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                date
                contributionCount
              }
            }
          }
        }
      }
    }
  `;

  const gql = await fetchGraphQL(query, { login: config.username });
  const user = gql.user;
  if (!user) throw new Error(`User ${config.username} not found`);

  const stars = user.repositories.nodes.reduce((sum, r) => sum + (r.stargazerCount || 0), 0);
  const langBytes = new Map();
  for (const repo of user.repositories.nodes) {
    for (const edge of repo.languages.edges || []) {
      langBytes.set(edge.node.name, (langBytes.get(edge.node.name) || 0) + edge.size);
    }
  }
  const totalBytes = [...langBytes.values()].reduce((a, b) => a + b, 0) || 1;
  const languages = [...langBytes.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([name, size]) => ({ name, percent: Math.max(1, Math.round((size / totalBytes) * 100)) }));

  const cal = user.contributionsCollection.contributionCalendar;
  const flatDays = cal.weeks.flatMap((w) => w.contributionDays);
  const { current, longest } = calcStreaks(flatDays);
  const weeks = cal.weeks.slice(-52).map((w) => w.contributionDays.map((d) => toLevel(d.contributionCount)));

  // Fetch recent public push events for git log card
  let commits = [];
  try {
    const evRes = await fetch(`https://api.github.com/users/${config.username}/events/public?per_page=30`, {
      headers: {
        Authorization: `Bearer ${token}`,
        'User-Agent': 'n-truong2000-profile-generator',
      },
    });
    if (evRes.ok) {
      const events = await evRes.json();
      for (const ev of events) {
        if (ev.type !== 'PushEvent') continue;
        const repoName = ev.repo.name.split('/').pop();
        const branch = (ev.payload.ref || '').replace('refs/heads/', '') || 'main';
        for (const c of ev.payload.commits || []) {
          commits.push({
            sha: (c.sha || '').slice(0, 7),
            repo: repoName,
            branch,
            date: new Date(ev.created_at).toISOString().slice(0, 16).replace('T', ' ') + ' UTC',
            message: (c.message || '').split('\n')[0],
          });
          if (commits.length >= 5) break;
        }
        if (commits.length >= 5) break;
      }
    }
  } catch (err) {
    console.warn('Could not fetch public events:', err.message);
  }

  if (commits.length === 0) {
    const sample = JSON.parse(await fs.readFile(samplePath, 'utf8'));
    commits = sample.commits;
  }

  const output = {
    generatedAt: new Date().toISOString(),
    source: 'github-api',
    stats: {
      commits: user.contributionsCollection.totalCommitContributions,
      prs: user.pullRequests.totalCount,
      issues: user.issues.totalCount,
      stars,
      repos: user.repositories.totalCount,
    },
    languages,
    commits,
    contributions: {
      total: cal.totalContributions,
      currentStreak: current,
      longestStreak: longest,
      weeks,
    },
  };

  await fs.writeFile(outPath, JSON.stringify(output, null, 2), 'utf8');
  console.log(`Fetched live GitHub data for ${config.username} -> profile/data.json`);
}

run().catch(async (err) => {
  console.warn(`Live fetch failed (${err.message}); falling back to sample.json`);
  await fs.copyFile(samplePath, outPath);
});
