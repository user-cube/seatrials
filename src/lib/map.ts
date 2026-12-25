// The cluster map: its parts, and the paths that a person can follow step by step.
import type { Lang } from './types';

type Said = Record<Lang, string>;
/** A kind of part. A kubelet, a runtime or a kube-proxy stops on both nodes at once. */
export type Part = 'api' | 'etcd' | 'sched' | 'ctrl' | 'kubelet' | 'runtime' | 'proxy' | 'dns';
/** Where a part, a Pod or the person is on the map. The number is the node. */
export type Place = 'you' | 'api' | 'etcd' | 'sched' | 'ctrl' | 'kubelet1' | 'runtime1' | 'proxy1' | 'kubelet2' | 'runtime2' | 'proxy2' | 'dns' | 'client' | 'web1' | 'web2' | 'node1';
export const partOf = (place: Place): string => place.replace(/\d$/, '');

/** What is in the cluster after a step. "waiting" Pods have no node. */
export interface Scene { waiting?: number; web1?: Pod; web2?: Pod[]; client?: boolean; off?: ('node1' | 'etcd')[] }
export type Pod = 'new' | 'run' | 'lost';

/** What changes when a part is stopped. The path ends there, unless "goes" says that the rest still happens. */
interface Stop { text: Said; goes?: boolean }
export interface Step { from?: Place; to: Place[]; text: Said; scene: Scene; without?: Partial<Record<Part, Stop>> }
export interface Path { id: string; name: Said; start: Scene; steps: Step[]; end: Said; docs: [title: string, url: string] }

const DOCS = 'https://kubernetes.io/docs/';

export const PARTS: Record<Part, { name: string; text: Said }> = {
  api: { name: 'API server', text: { en: 'The door of the cluster. Every part talks to it, and not to the others.', pt: 'A porta do cluster. Todas as peças falam com ele, e não umas com as outras.' } },
  etcd: { name: 'etcd', text: { en: 'The database with the state of the cluster. Only the API server uses it.', pt: 'A base de dados com o estado do cluster. Só o API server a usa.' } },
  sched: { name: 'scheduler', text: { en: 'Chooses a node for each new Pod. It does not start the Pod.', pt: 'Escolhe um nó para cada Pod novo. Não é ele que arranca o Pod.' } },
  ctrl: { name: 'controller manager', text: { en: 'Compares what you asked for with what there is, and corrects the difference.', pt: 'Compara o que pediste com o que existe, e corrige a diferença.' } },
  kubelet: { name: 'kubelet', text: { en: 'The agent of each node. It makes sure that the Pods of its node run.', pt: 'O agente de cada nó. Garante que os Pods do seu nó estão a correr.' } },
  runtime: { name: 'container runtime', text: { en: 'Pulls the images and runs the containers, such as containerd.', pt: 'Descarrega as imagens e corre os containers, como o containerd.' } },
  proxy: { name: 'kube-proxy', text: { en: 'Writes the network rules that make the Services work on each node.', pt: 'Escreve as regras de rede que fazem funcionar os Services em cada nó.' } },
  dns: { name: 'CoreDNS', text: { en: 'Turns the name of a Service into its IP address.', pt: 'Transforma o nome de um Service no seu endereço IP.' } },
};

const NO_API: Said = { en: '`kubectl` gets no answer: the API server is the only door of the cluster.', pt: 'O `kubectl` fica sem resposta: o API server é a única porta do cluster.' };
const NO_ETCD: Said = { en: 'The API server can not save anything, so your command fails.', pt: 'O API server não consegue guardar nada, por isso o teu comando falha.' };
const NO_SCHED: Said = { en: 'Nobody chooses a node. The Pods stay `Pending`.', pt: 'Ninguém escolhe um nó. Os Pods ficam em `Pending`.' };
const NO_KUBELET: Said = { en: 'The Pods have a node, but nobody starts them there. They stay `Pending`.', pt: 'Os Pods já têm nó, mas ninguém os arranca lá. Ficam em `Pending`.' };
const NO_RUNTIME: Said = { en: 'The kubelet has nobody to run the containers. The Pods do not start, and the nodes go to `NotReady`.', pt: 'O kubelet não tem quem corra os containers. Os Pods não arrancam, e os nós passam a `NotReady`.' };

const FOR_NOW: Said = { en: 'The Pods answer for now. After a short time the nodes go to `NotReady`, and the Service no longer sends them requests.', pt: 'Por agora, os Pods respondem. Passado pouco tempo os nós passam a `NotReady`, e o Service deixa de lhes enviar pedidos.' };

const running: Scene = { web1: 'run', web2: ['run'], client: true };
const lost: Scene = { web1: 'lost', web2: ['run'], off: ['node1'] };
const noEtcd: Scene = { ...running, off: ['etcd'] };

export const PATHS: Path[] = [
  {
    id: 'deployment', name: { en: 'Create a Deployment', pt: 'Criar um Deployment' }, start: {}, docs: ['Kubernetes Components', DOCS + 'concepts/overview/components/'],
    steps: [
      { from: 'you', to: ['api'], scene: {}, without: { api: { text: NO_API } },
        text: { en: 'You run `kubectl create deployment web --replicas=2`. The API server checks who you are and what you can do.', pt: 'Corres `kubectl create deployment web --replicas=2`. O API server verifica quem és e o que podes fazer.' } },
      { from: 'api', to: ['etcd'], scene: {}, without: { etcd: { text: NO_ETCD } },
        text: { en: 'The API server saves the Deployment in etcd. Nothing runs yet.', pt: 'O API server guarda o Deployment no etcd. Ainda não há nada a correr.' } },
      { from: 'ctrl', to: ['api'], scene: { waiting: 2 }, without: { ctrl: { text: { en: 'The Deployment exists, but nobody creates its Pods.', pt: 'O Deployment existe, mas ninguém cria os seus Pods.' } } },
        text: { en: 'The controller manager sees a Deployment without Pods. It creates a ReplicaSet, and then two Pods.', pt: 'O controller manager vê um Deployment sem Pods. Cria um ReplicaSet, e depois dois Pods.' } },
      { from: 'sched', to: ['api'], scene: { web1: 'new', web2: ['new'] }, without: { sched: { text: NO_SCHED } },
        text: { en: 'The scheduler sees two Pods without a node, and chooses one for each.', pt: 'O scheduler vê dois Pods sem nó, e escolhe um para cada.' } },
      { from: 'api', to: ['kubelet1', 'kubelet2'], scene: { web1: 'new', web2: ['new'] }, without: { kubelet: { text: NO_KUBELET } },
        text: { en: 'The kubelet of each node sees that it has a new Pod.', pt: 'O kubelet de cada nó vê que tem um Pod novo.' } },
      { from: 'kubelet1', to: ['runtime1'], scene: { web1: 'run', web2: ['run'] }, without: { runtime: { text: NO_RUNTIME } },
        text: { en: 'The kubelet asks the container runtime to pull the image and start the containers.', pt: 'O kubelet pede ao container runtime para descarregar a imagem e arrancar os containers.' } },
      { from: 'kubelet1', to: ['api'], scene: { web1: 'run', web2: ['run'] },
        text: { en: 'The kubelet tells the API server that the Pods are `Running`. Now `kubectl get pods` shows it.', pt: 'O kubelet diz ao API server que os Pods estão em `Running`. Agora o `kubectl get pods` mostra-o.' } },
    ],
    end: { en: 'The two Pods run. No part gave an order to another: each one saw its work in the API server.', pt: 'Os dois Pods estão a correr. Nenhuma peça deu ordens a outra: cada uma viu o seu trabalho no API server.' },
  },
  {
    id: 'service', name: { en: 'Open a Service', pt: 'Abrir um Service' }, start: running, docs: ['Virtual IPs and Service Proxies', DOCS + 'reference/networking/virtual-ips/'],
    steps: [
      { from: 'you', to: ['api'], scene: running, without: { api: { text: NO_API }, etcd: { text: NO_ETCD } },
        text: { en: 'You run `kubectl expose deployment web --port=80`. The API server gives the Service an IP address that does not change.', pt: 'Corres `kubectl expose deployment web --port=80`. O API server dá ao Service um endereço IP que não muda.' } },
      { from: 'ctrl', to: ['api'], scene: running, without: { ctrl: { text: { en: 'The Service exists, but it has no Pods behind it. Nobody answers.', pt: 'O Service existe, mas não tem Pods por trás. Ninguém responde.' } } },
        text: { en: 'The controller manager finds the Pods with the labels of the Service, and writes their addresses in an EndpointSlice.', pt: 'O controller manager encontra os Pods com as labels do Service, e escreve os endereços deles num EndpointSlice.' } },
      { from: 'api', to: ['proxy1', 'proxy2'], scene: running, without: { proxy: { text: { en: 'The nodes have no rules for the new address, so it does not answer. The Services that already existed still work.', pt: 'Os nós não têm regras para o endereço novo, por isso ele não responde. Os Services que já existiam continuam a funcionar.' } } },
        text: { en: 'The kube-proxy of each node sees them, and writes the network rules.', pt: 'O kube-proxy de cada nó vê-os, e escreve as regras de rede.' } },
      { from: 'client', to: ['dns'], scene: running, without: { dns: { goes: true, text: { en: 'The name `web` does not work. The IP address of the Service still does.', pt: 'O nome `web` não funciona. O endereço IP do Service continua a funcionar.' } } },
        text: { en: 'A Pod opens `http://web`. CoreDNS gives it the IP address of the Service.', pt: 'Um Pod abre `http://web`. O CoreDNS dá-lhe o endereço IP do Service.' } },
      { from: 'client', to: ['web2'], scene: running, without: { kubelet: { goes: true, text: FOR_NOW }, runtime: { goes: true, text: FOR_NOW } },
        text: { en: 'The rules of the node send the request to one of the Pods. It does not go through kube-proxy, which only wrote the rules.', pt: 'As regras do nó enviam o pedido para um dos Pods. Não passa pelo kube-proxy, que só escreveu as regras.' } },
    ],
    end: { en: 'The Service answers. If a Pod changes, its address changes in the EndpointSlice, and the Service stays the same.', pt: 'O Service responde. Se um Pod mudar, muda o endereço no EndpointSlice, e o Service fica igual.' },
  },
  {
    id: 'node', name: { en: 'A node fails', pt: 'Um nó falha' }, start: { web1: 'run', web2: ['run'] }, docs: ['Nodes', DOCS + 'concepts/architecture/nodes/'],
    steps: [
      { to: ['node1'], scene: lost,
        text: { en: 'The first node loses power, and its Pod stops. The cluster does not know yet.', pt: 'O primeiro nó fica sem energia, e o seu Pod deixa de correr. O cluster ainda não sabe.' } },
      { from: 'ctrl', to: ['api'], scene: lost, without: {
          api: { text: { en: 'Nobody can write that the node failed. Nothing else happens.', pt: 'Ninguém consegue registar que o nó falhou. Não acontece mais nada.' } },
          etcd: { text: { en: 'The API server can not save that the node failed. Nothing else happens.', pt: 'O API server não consegue guardar que o nó falhou. Não acontece mais nada.' } },
          ctrl: { text: { en: 'Nobody notices. `kubectl get nodes` still says that the node is `Ready`.', pt: 'Ninguém dá por isso. O `kubectl get nodes` continua a dizer que o nó está `Ready`.' } } },
        text: { en: 'After about 50 seconds without news from the kubelet, the controller manager marks the node as `NotReady`.', pt: 'Depois de uns 50 segundos sem notícias do kubelet, o controller manager marca o nó como `NotReady`.' } },
      { from: 'api', to: ['proxy2'], scene: lost, without: { proxy: { goes: true, text: { en: 'The rules do not change. Some requests still go to the Pod that stopped, and fail.', pt: 'As regras não mudam. Alguns pedidos continuam a ir para o Pod que parou, e falham.' } } },
        text: { en: 'The Service takes out the Pod of that node. kube-proxy now sends the requests only to the other one.', pt: 'O Service retira o Pod desse nó. O kube-proxy passa a enviar os pedidos só para o outro.' } },
      { from: 'ctrl', to: ['api'], scene: { ...lost, waiting: 1 },
        text: { en: 'After 5 more minutes, the controller manager gives up on the Pod and creates another in its place.', pt: 'Passados mais 5 minutos, o controller manager desiste do Pod e cria outro no lugar dele.' } },
      { from: 'sched', to: ['api'], scene: { ...lost, web2: ['run', 'new'] }, without: { sched: { text: { en: 'The new Pod stays `Pending`: nobody chooses a node for it.', pt: 'O Pod novo fica em `Pending`: ninguém lhe escolhe um nó.' } } },
        text: { en: 'The scheduler chooses the node that still works.', pt: 'O scheduler escolhe o nó que ainda funciona.' } },
      { from: 'kubelet2', to: ['runtime2'], scene: { ...lost, web2: ['run', 'run'] }, without: { kubelet: { text: { en: 'The new Pod has a node, but nobody starts it there.', pt: 'O Pod novo já tem nó, mas ninguém o arranca lá.' } }, runtime: { text: { en: 'The kubelet has nobody to run the containers of the new Pod.', pt: 'O kubelet não tem quem corra os containers do Pod novo.' } } },
        text: { en: 'The kubelet and the container runtime of that node start the new Pod.', pt: 'O kubelet e o container runtime desse nó arrancam o Pod novo.' } },
    ],
    end: { en: 'There are two Pods again. With only one replica, the application would have stopped for more than 5 minutes.', pt: 'Há outra vez dois Pods. Com uma só réplica, a aplicação teria parado mais de 5 minutos.' },
  },
  {
    id: 'etcd', name: { en: 'etcd stops', pt: 'O etcd falha' }, start: running, docs: ['Operating etcd clusters for Kubernetes', DOCS + 'tasks/administer-cluster/configure-upgrade-etcd/'],
    steps: [
      { to: ['etcd'], scene: noEtcd,
        text: { en: 'etcd stops. The cluster keeps its state only there.', pt: 'O etcd deixa de funcionar. É só lá que o cluster guarda o seu estado.' } },
      { from: 'client', to: ['web2'], scene: noEtcd,
        text: { en: 'The application still answers. The containers run on the nodes, and the network rules are already there.', pt: 'A aplicação continua a responder. Os containers correm nos nós, e as regras de rede já lá estão.' } },
      { from: 'kubelet1', to: ['runtime1'], scene: noEtcd, without: { kubelet: { goes: true, text: { en: 'A container fails, and nobody starts it again on that node.', pt: 'Um container falha, e ninguém volta a arrancá-lo nesse nó.' } }, runtime: { goes: true, text: { en: 'A container fails, and the kubelet has nobody to start it again.', pt: 'Um container falha, e o kubelet não tem quem volte a arrancá-lo.' } } },
        text: { en: 'A container fails, and the kubelet starts it again. It already knows the Pods of its node.', pt: 'Um container falha, e o kubelet volta a arrancá-lo. Já conhece os Pods do seu nó.' } },
      { from: 'you', to: ['api'], scene: noEtcd, without: { api: { goes: true, text: NO_API } },
        text: { en: 'You run `kubectl scale deployment web --replicas=3`, and it fails. The API server can not save the change.', pt: 'Corres `kubectl scale deployment web --replicas=3`, e falha. O API server não consegue guardar a alteração.' } },
      { from: 'ctrl', to: ['api'], scene: noEtcd,
        text: { en: 'The rest of the control plane is stuck too. If a node fails now, nobody replaces its Pods.', pt: 'O resto do control plane também fica preso. Se um nó falhar agora, ninguém substitui os seus Pods.' } },
    ],
    end: { en: 'What was running still runs, and nothing can change. This is why you keep backups of etcd.', pt: 'O que estava a correr continua, e nada pode mudar. É por isto que se guardam cópias do etcd.' },
  },
];

/** What the map shows at a step, with one part stopped or none. Step 0 is before the path starts, and the one after the last is its end. */
export function look(path: Path, at: number, stopped: Part | null) {
  const step = path.steps[at - 1] as Step | undefined, stop = stopped ? step?.without?.[stopped] : undefined;
  const before = path.steps[at - 2]?.scene ?? path.start, last = path.steps.at(-1)!.scene;
  return { step, stop, blocked: !!stop && !stop.goes, scene: !at ? path.start : !step ? last : stop && !stop.goes ? before : step.scene };
}
/** True when a part changes nothing in a path, so the map can say so at the end. */
export const unused = (path: Path, part: Part) => !path.steps.some(step => step.without?.[part]);
