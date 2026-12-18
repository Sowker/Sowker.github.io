const MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Échappe les caractères spéciaux HTML avant insertion dans un gabarit. */
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => MAP[c]);
