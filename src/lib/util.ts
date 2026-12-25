import type { Lang } from './types';

export const pct = (part: number, whole: number) => (whole ? Math.round((part / whole) * 100) : 0);
export const sum = (list: number[]) => list.reduce((a, b) => a + b, 0);

export function shuffle<T>(list: readonly T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/** "core-concepts" -> "Core concepts", "ebpf-in-cilium" -> "eBPF in Cilium" */
export const topicName = (topic: string) => (topic[0].toUpperCase() + topic.slice(1).replaceAll('-', ' ')).replace(/\b(ai|api|cd|cel|ci|cis|cli|cni|dag|dns|dora|ip|ipam|ldap|llm|nat|oci|sbom|tls|ui|yaml)\b/gi, x => x.toUpperCase())
  .replace(/\b(cilium|hubble|kubernetes|kustomize)\b/g, x => x[0].toUpperCase() + x.slice(1)).replace(/\bebpf\b/i, 'eBPF').replace(/\bselinux\b/i, 'SELinux').replace(/\bopenssh\b/i, 'OpenSSH').replace(/\bapis\b/gi, 'APIs').replace(/\bgitops\b/gi, 'GitOps').replace(/\bsdk\b/gi, 'SDK').replace(/\btypescript\b/gi, 'TypeScript').replace(/\bdev(sec)?ops\b/gi, (_, sec) => (sec ? 'DevSecOps' : 'DevOps'));

/** 84000 -> "1:24" */
export function clock(ms: number) {
  const s = Math.round(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export const locale = (lang: Lang) => (lang === 'pt' ? 'pt-PT' : lang);

/** Dates are local days: "2026-12-21" is that day wherever the person is. */
export function parseDay(day: string) { const [y, m, d] = day.split('-').map(Number); return new Date(y, m - 1, d); }
export const today = () => new Date(new Date().setHours(0, 0, 0, 0));
export const isoDay = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
