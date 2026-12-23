// The titles that the CNCF gives, and the exams that each one asks for: https://www.cncf.io/training/kubestronaut/

/** The exams of the Kubestronaut. The Golden Kubestronaut asks for them too. */
export const REQUIRED = ['kcna', 'kcsa', 'cka', 'ckad', 'cks', 'ckne'];
/** This one only counts from 15 February 2027. */
export const LATER = 'ckne';

// Prices in dollars, read on 23 December 2026 on the page of the bundles and on https://training.linuxfoundation.org/cyber-week-2026/
export const BUNDLES = 'https://training.linuxfoundation.org/resources/kubestronaut-program/';
/** The six exams of the Kubestronaut, bought together. */
export const BUNDLE = 1995;
/** The same bundle on Black Friday 2026. */
export const BUNDLE_SALE = 998;

// What the Golden Kubestronaut adds, and the subject of each one. The CNCF adds new ones over time.
const cncf = 'https://www.cncf.io/training/certification/#';
export const golden = [
  ['PCA', 'Prometheus', cncf + 'pca'], ['ICA', 'Istio', cncf + 'ica'], ['CCA', 'Cilium', cncf + 'cca'], ['CAPA', 'Argo', cncf + 'capa'],
  ['CGOA', 'GitOps', cncf + 'CGOA'], ['CBA', 'Backstage', cncf + 'cba'], ['OTCA', 'OpenTelemetry', cncf + 'otca'], ['KCA', 'Kyverno', cncf + 'kca'],
  ['CNPA', 'Platform', cncf + 'cnpa'], ['CNPE', 'Platform', cncf + 'cnpe'], ['LFCS', 'Linux', 'https://training.linuxfoundation.org/certification/linux-foundation-certified-sysadmin-lfcs/'],
];
