import type { CloudSyncConfig, GameState } from '../types';

export const SUPABASE_SETUP_SQL = `-- 在 Supabase SQL Editor 中运行以下 6 行即可完成云同步建表：
create table if not exists public.homework_saves (
  family_code text primary key,
  state_json jsonb not null,
  updated_at bigint not null
);
alter table public.homework_saves enable row level security;
create policy "allow_family_sync" on public.homework_saves for all using (true) with check (true);`;

function normalizeBaseUrl(url: string): string {
  return url
    .trim()
    .replace(/\/+$/, '')
    .replace(/\/rest(\/v1)?$/i, '')
    .replace(/\/+$/, '');
}

/** 上传当前本地存档到 Supabase */
export async function pushStateToCloud(
  config: CloudSyncConfig,
  state: GameState
): Promise<{ ok: boolean; error?: string }> {
  const base = normalizeBaseUrl(config.supabaseUrl);
  const key = config.supabaseAnonKey.trim();
  const code = config.familyCode.trim();
  if (!base || !key || !code) {
    return { ok: false, error: '请填写完整的 Supabase URL、Anon Key 和家庭同步码' };
  }

  try {
    const res = await fetch(`${base}/rest/v1/homework_saves?on_conflict=family_code`, {
      method: 'POST',
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates,return=minimal',
      },
      body: JSON.stringify({
        family_code: code,
        state_json: state,
        updated_at: state.updatedAt || Date.now(),
      }),
    });
    if (!res.ok) {
      const txt = await res.text();
      return { ok: false, error: `上传失败 (${res.status}): ${txt.slice(0, 120)}` };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, error: `网络错误：${err instanceof Error ? err.message : String(err)}` };
  }
}

/** 从 Supabase 拉取云端存档 */
export async function pullStateFromCloud(
  config: CloudSyncConfig
): Promise<{ ok: boolean; state?: GameState; updatedAt?: number; notFound?: boolean; error?: string }> {
  const base = normalizeBaseUrl(config.supabaseUrl);
  const key = config.supabaseAnonKey.trim();
  const code = config.familyCode.trim();
  if (!base || !key || !code) {
    return { ok: false, error: '云同步配置不完整' };
  }

  try {
    const url = `${base}/rest/v1/homework_saves?family_code=eq.${encodeURIComponent(code)}&select=state_json,updated_at`;
    const res = await fetch(url, {
      method: 'GET',
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
      },
    });
    if (!res.ok) {
      const txt = await res.text();
      return { ok: false, error: `拉取失败 (${res.status}): ${txt.slice(0, 120)}` };
    }
    const rows = (await res.json()) as Array<{ state_json: GameState; updated_at: number }>;
    if (!rows || rows.length === 0) {
      return { ok: true, notFound: true };
    }
    return { ok: true, state: rows[0].state_json, updatedAt: rows[0].updated_at };
  } catch (err) {
    return { ok: false, error: `网络错误：${err instanceof Error ? err.message : String(err)}` };
  }
}
