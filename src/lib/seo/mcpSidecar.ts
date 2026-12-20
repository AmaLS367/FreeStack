import rawSidecar from '../../../data/enrichment/mcp-github-meta.json' with { type: 'json' };

export interface McpGithubRepoMeta {
  repo: string;
  license: string | null;
  last_commit: string | null;
  stars: number | null;
  language: string | null;
  install_command: string | null;
  checked_at: string;
}

export interface McpSidecarFile {
  schemaVersion: string;
  generatedAt: string | null;
  source: string;
  repos: Record<string, McpGithubRepoMeta>;
}

const SIDECAR = rawSidecar as McpSidecarFile;

export function getMcpGithubMeta(slug: string): McpGithubRepoMeta | null {
  const entry = SIDECAR.repos?.[slug];
  return entry ?? null;
}

export function getMcpSidecarSummary(): { generatedAt: string | null; count: number } {
  return {
    generatedAt: SIDECAR.generatedAt ?? null,
    count: Object.keys(SIDECAR.repos ?? {}).length,
  };
}
