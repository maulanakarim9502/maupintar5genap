import { SubBabData } from '../types';
import { enrichSubBabWithSiber } from './siberEnricher';

const cache = new Map<string, Record<string, SubBabData>>();

export async function loadSubjectData(mapelId: string): Promise<Record<string, SubBabData>> {
  const existing = cache.get(mapelId);
  if (existing) return existing;

  let mod: Record<string, SubBabData> = {};
  switch (mapelId) {
    case 'pai':
      mod = (await import('./subjects/pai')).PAI_DATA;
      break;
    case 'pancasila':
      mod = (await import('./subjects/pancasila')).PANCASILA_DATA;
      break;
    case 'bindo':
      mod = (await import('./subjects/bindo')).BINDO_DATA;
      break;
    case 'mtk':
      mod = (await import('./subjects/mtk')).MTK_DATA;
      break;
    case 'ipas':
      mod = (await import('./subjects/ipas')).IPAS_DATA;
      break;
    case 'pjok':
      mod = (await import('./subjects/pjok')).PJOK_DATA;
      break;
    case 'seni':
      mod = (await import('./subjects/seni')).SENI_DATA;
      break;
    case 'senimusik':
      mod = (await import('./subjects/senimusik')).SENIMUSIK_DATA;
      break;
    case 'bing':
      mod = (await import('./subjects/bing')).BING_DATA;
      break;
    case 'bjawa':
      mod = (await import('./subjects/bjawa')).BJAWA_DATA;
      break;
    case 'btq':
      mod = (await import('./subjects/btq')).BTQ_DATA;
      break;
    default:
      mod = {};
  }

  const enriched: Record<string, SubBabData> = {};
  for (const [key, val] of Object.entries(mod)) {
    enriched[key] = enrichSubBabWithSiber(val);
  }

  cache.set(mapelId, enriched);
  return enriched;
}

export async function loadSubBabData(mapelId: string, subBabId: string): Promise<SubBabData | null> {
  const subjectData = await loadSubjectData(mapelId);
  return subjectData[subBabId] ?? null;
}

export async function loadAllSubjectsData(): Promise<SubBabData[]> {
  const ids = ['pai', 'pancasila', 'bindo', 'mtk', 'ipas', 'pjok', 'seni', 'senimusik', 'bing', 'bjawa', 'btq'];
  const results = await Promise.all(ids.map((id) => loadSubjectData(id)));
  return results.flatMap((dict) => Object.values(dict));
}
