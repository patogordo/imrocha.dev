/** Link of a button in a post. Other sites open in a new tab; what is not a page, an e-mail or a phone is dropped */
export function linkTo(to = "", sponsored = false) {
  if (!/^(https?:\/\/|mailto:|tel:|\/(?!\/)|#)/i.test(to)) return {};
  if (!/^https?:/i.test(to)) return { to };
  return { to, target: "_blank", rel: sponsored ? "sponsored noopener" : "noopener" };
}
