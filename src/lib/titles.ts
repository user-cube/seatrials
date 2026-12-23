// The titles that the CNCF gives, and the exams that each one asks for: https://www.cncf.io/training/kubestronaut/

/** The exams of the Kubestronaut. The Golden Kubestronaut asks for them too. */
export const REQUIRED = ['kcna', 'kcsa', 'cka', 'ckad', 'cks', 'ckne'];
/** This one only counts from 15 February 2027. */
export const LATER = 'ckne';

// Prices in dollars, read on 23 December 2026 on the page of the bundles, on the page of each exam and on https://training.linuxfoundation.org/cyber-week-2026/
export const BUNDLES = 'https://training.linuxfoundation.org/resources/kubestronaut-program/';
/** Every exam of a title, bought together: the usual price, and the one of Black Friday 2026. The golden one has the exams of the Kubestronaut too. */
export const BUNDLE = { kubestronaut: [1995, 998], golden: [4595, 2298] };

// What the Golden Kubestronaut adds. The CNCF adds new ones over time.
const cncf = 'https://www.cncf.io/training/certification/#';
export const golden: { name: string; subject: string; link: string; minutes: number; price: number; handsOn?: boolean }[] = [
  { name: 'PCA', subject: 'Prometheus', link: cncf + 'pca', minutes: 90, price: 250 },
  { name: 'ICA', subject: 'Istio', link: cncf + 'ica', minutes: 120, price: 250, handsOn: true },
  { name: 'CCA', subject: 'Cilium', link: cncf + 'cca', minutes: 90, price: 250 },
  { name: 'CAPA', subject: 'Argo', link: cncf + 'capa', minutes: 90, price: 250 },
  { name: 'CGOA', subject: 'GitOps', link: cncf + 'CGOA', minutes: 90, price: 250 },
  { name: 'CBA', subject: 'Backstage', link: cncf + 'cba', minutes: 90, price: 250 },
  { name: 'OTCA', subject: 'OpenTelemetry', link: cncf + 'otca', minutes: 90, price: 250 },
  { name: 'KCA', subject: 'Kyverno', link: cncf + 'kca', minutes: 90, price: 250 },
  { name: 'CNPA', subject: 'Platform', link: cncf + 'cnpa', minutes: 120, price: 250 },
  { name: 'CNPE', subject: 'Platform', link: cncf + 'cnpe', minutes: 120, price: 445, handsOn: true },
  { name: 'LFCS', subject: 'Linux', link: 'https://training.linuxfoundation.org/certification/linux-foundation-certified-sysadmin-lfcs/', minutes: 120, price: 445, handsOn: true },
];
