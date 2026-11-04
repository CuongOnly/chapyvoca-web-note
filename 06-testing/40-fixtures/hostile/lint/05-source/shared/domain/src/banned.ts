// @purpose HOSTILE FIXTURE: banned APIs inside shared/domain. ESLint must flag every line below.
export function bad(el: { innerHTML: string }): number {
  el.innerHTML = "<b>x</b>";
  eval("1");
  return Math.random() + Date.now();
}
