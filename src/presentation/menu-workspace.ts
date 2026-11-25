import { bindMenuPagination } from './menu-pagination';

/** Applies the shared list pagination to legacy screens that still page their lists (Market, captured copies). */
export function formatMenuWorkspace(root: HTMLElement): void {
  root.querySelectorAll<HTMLElement>('.exchange-catalog [data-market-material]').forEach(item => { item.dataset.menuPageItem = ''; });
  bindMenuPagination(root);
}
