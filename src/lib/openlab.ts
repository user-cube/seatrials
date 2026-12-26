/** The most workers that the tool accepts. */
export const WORKERS = 10;

/** The versions of Kubernetes that the tool accepts. The first one is the usual one, so its command does not name it. */
export const VERSIONS = ['1.37', '1.36', '1.35'];

/** What the tool can add to the cluster, with the ids and the order of its command. The names are the same in every language. */
export const TOOLS = { cilium: 'Cilium', helm: 'Helm', 'metrics-server': 'metrics-server', storage: 'StorageClass', 'gateway-api': 'Gateway API', traefik: 'Traefik', istio: 'Istio', falco: 'Falco', gvisor: 'gVisor', 'kube-bench': 'kube-bench', trivy: 'Trivy', bom: 'bom',
  argocd: 'Argo CD', 'argo-rollouts': 'Argo Rollouts', 'argo-workflows': 'Argo Workflows', 'argo-events': 'Argo Events', flux: 'Flux', tekton: 'Tekton', crossplane: 'Crossplane', kyverno: 'Kyverno', prometheus: 'Prometheus', opentelemetry: 'OpenTelemetry', backstage: 'Backstage' };
export type Tool = keyof typeof TOOLS;
const app: Tool[] = ['helm', 'metrics-server', 'storage', 'gateway-api', 'traefik'], platform: Tool[] = ['helm', 'argocd', 'argo-rollouts', 'tekton', 'crossplane', 'kyverno', 'prometheus'];
/** The tools of each exam, which has a short name in the command. The KCNA, the KCSA and the LFCS have none. */
export const SETS: Record<string, Tool[]> = { cka: app, ckad: app, cks: ['falco', 'gvisor', 'kube-bench', 'trivy', 'bom'], ckne: ['cilium', 'gateway-api', 'istio'],
  ica: ['helm', 'gateway-api', 'istio'], pca: ['helm', 'prometheus'], cca: ['cilium', 'gateway-api'], cgoa: ['argocd', 'flux'], capa: ['argocd', 'argo-rollouts', 'argo-workflows', 'argo-events'],
  kca: ['helm', 'kyverno'], otca: ['opentelemetry'], cba: ['backstage'], cnpa: platform, cnpe: platform };

/** How much the biggest tools count. From three on, the tool gives 3 GB to each node. */
const BIG: Partial<Record<string, number>> = { istio: 1, argocd: 1, 'argo-workflows': 2, tekton: 1, crossplane: 1, kyverno: 1, prometheus: 1, backstage: 1 };

/** The machines of an open lab, as the seatrials tool makes them, and its command. "tools" is an exam, or a list of tools with commas. More than one master needs a load balancer. */
export function openLab(masters: number, workers: number, empty: boolean, tools = '', version = VERSIONS[0]) {
  const balancer = masters > 1;
  const big = !empty && (SETS[tools] ?? tools.split(',')).reduce((sum, id) => sum + (BIG[id] ?? 0), 0) >= 3;
  const cluster = (version === VERSIONS[0] ? '' : ` --kubernetes ${version}`) + (tools ? ` --tools ${tools}` : '');
  return {
    balancer,
    machines: masters + workers + (balancer ? 1 : 0),
    /** In GB: 2 or 3 for each node, and 1 for the load balancer. */
    memory: (big ? 3 : 2) * (masters + workers) + (balancer ? 1 : 0),
    command: `seatrials open --masters ${masters} --workers ${workers}${empty ? ' --empty' : cluster}`,
  };
}
