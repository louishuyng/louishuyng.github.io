import { links, projects } from './profile';

export type Sticker = { id: string; name: string; line: string; href?: string; action?: string };

const [email, , , , certificates] = links;

const tools: Sticker[] = [
  { id: 'go', name: 'Go', line: 'I rewrote memory-heavy Node.js services in Go: 1.5 GB down to 400–500 MB each.' },
  { id: 'helm', name: 'Kubernetes', line: 'Knative and event-driven services: 40% more throughput for 30% less cost.' },
  { id: 'redis', name: 'Redis', line: 'Write-behind caching took one service from 10K to 100K writes per second.' },
  { id: 'temporal', name: 'Temporal', line: 'AI workflows pick up where they stopped, even after a restart.' },
  { id: 'traefik', name: 'Traefik', line: 'The API gateway at PerxTech: routing, load balancing and access control.' },
  { id: 'grafana', name: 'Grafana Cloud', line: 'Baselines, SLOs and alerts on every microservice at RegASK.' },
  { id: 'mcp', name: 'MCP', line: 'An authorization server that connects our apps to Claude, with scoped access for each user.' },
  { id: 'dotfiles', name: 'Dotfiles', line: 'My whole setup is on GitHub. Take what you like.', href: 'https://github.com/louishuyng/dotfiles', action: 'Open my dotfiles' },
  { id: 'space', name: 'Space bar', line: 'My leader key in Neovim.' },
  { id: 'medal', name: 'Certificates', line: 'Claude Code in Action, and the rest on Credly.', href: certificates.href, action: 'See them on Credly' },
];

const crew: Sticker[] = [
  { id: 'louis-tag', name: 'Louis', line: 'On call. Asleep. Both on purpose.' },
  { id: 'moon', name: 'Quiet night', line: 'My favourite kind of fix lets everyone sleep through the night.' },
  { id: 'byte', name: 'Byte Me', line: 'Plays in the Muỗi band.' },
  { id: 'lag', name: 'Kill Lag', line: 'Plays in the Muỗi band.' },
  { id: 'nosleep', name: 'No Sleep', line: 'Plays in the Muỗi band. Needs a better platform.' },
  { id: 'esc', name: 'Esc Artist', line: 'Plays in the Muỗi band.' },
  { id: 'mail', name: 'Email', line: email.href.replace('mailto:', ''), href: email.href, action: 'Write to me' },
];

// Project stickers are found in the album, the others in these packs.
export const packs = [
  ['louis-tag', 'go', 'helm', 'moon', 'medal'],
  ['redis', 'temporal', 'byte', 'space'],
  ['traefik', 'grafana', 'lag', 'dotfiles'],
  ['mcp', 'nosleep', 'esc', 'mail'],
];

export const stickers: Sticker[] = [
  ...projects.map(({ sticker, name, title }) => ({ id: sticker, name, line: `${title}.`, href: `#${sticker}-page`, action: 'Go to its page' })),
  ...tools,
  ...crew,
];
