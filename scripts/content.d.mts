// Types for content.mjs, which also runs in plain Node.js.
import type { Plugin } from 'vite';

export const CONTENT: string;
export const ORDER: string[];
export function build(root?: string, out?: string): number;
export function content(): Plugin;
