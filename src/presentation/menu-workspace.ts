import { bindMenuPagination } from './menu-pagination';

/** Applies the shared list pagination to legacy screens that still page their lists. */
export function formatMenuWorkspace(root: HTMLElement): void {
  bindMenuPagination(root);
}
