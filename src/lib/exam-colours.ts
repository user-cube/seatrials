// A stable identity for each certification. These are not the colours of curriculum domains.
const COLOURS: Record<string, string> = {
  kcna: '#ff7064', kcsa: '#ffbd2e', cka: '#429fff', ckad: '#20cbb0', cks: '#ae8aff', ckne: '#f277b6',
  ica: '#7895e8', pca: '#ff9346', cca: '#b5d94c', cgoa: '#48cbe5', capa: '#f6a586', kca: '#ded353',
  otca: '#eab867', cba: '#d99ce3', cnpa: '#89c895', cnpe: '#c3b6f2', lfcs: '#a8bdce',
};
export const examColour = (id: string) => COLOURS[id] ?? '#8fd3ff';
