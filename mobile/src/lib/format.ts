/** 12345.6 -> "12 345,60" */
export function money(value: number) {
  const [whole, cents] = Math.abs(value).toFixed(2).split('.');
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0');
  return `${value < 0 ? '-' : ''}${grouped},${cents}`;
}
