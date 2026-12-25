/** The most workers that the tool accepts. */
export const WORKERS = 10;

/** The versions of Kubernetes that the tool accepts. The first one is the usual one, so its command does not name it. */
export const VERSIONS = ['1.37', '1.36', '1.35'];

/** What the tool can add to the cluster, with the ids and the order of its command. The names are the same in every language. */
export const TOOLS = { cilium: 'Cilium', helm: 'Helm', 'metrics-server': 'metrics-server', storage: 'StorageClass', 'gateway-api': 'Gateway API', traefik: 'Traefik', istio: 'Istio', falco: 'Falco', gvisor: 'gVisor', 'kube-bench': 'kube-bench', trivy: 'Trivy', bom: 'bom' };
export type Tool = keyof typeof TOOLS;
const app: Tool[] = ['helm', 'metrics-server', 'storage', 'gateway-api', 'traefik'];
/** The tools of each exam, which has a short name in the command. */
export const SETS: Record<string, Tool[]> = { cka: app, ckad: app, cks: ['falco', 'gvisor', 'kube-bench', 'trivy', 'bom'], ckne: ['cilium', 'gateway-api', 'istio'] };

/** The machines of an open lab, as the seatrials tool makes them, and its command. "tools" is an exam, or a list of tools with commas. More than one master needs a load balancer. */
export function openLab(masters: number, workers: number, empty: boolean, tools = '', version = VERSIONS[0]) {
  const balancer = masters > 1;
  const cluster = (version === VERSIONS[0] ? '' : ` --kubernetes ${version}`) + (tools ? ` --tools ${tools}` : '');
  return {
    balancer,
    machines: masters + workers + (balancer ? 1 : 0),
    /** In GB: 2 for each node, and 1 for the load balancer. */
    memory: 2 * (masters + workers) + (balancer ? 1 : 0),
    command: `seatrials open --masters ${masters} --workers ${workers}${empty ? ' --empty' : cluster}`,
  };
}
