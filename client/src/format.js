// Number formatting in one place.
//
// 'en-PK' groups digits the Pakistani way: 4,55,400 (lakh style), which is how
// people there read big numbers. When Urdu is added, 'ur-PK' is used instead.

const LOCALES = { en: 'en-PK', ur: 'ur-PK' };

function locale(lang) {
  return LOCALES[lang] || 'en-PK';
}

/** 455400 -> "4,55,400" */
export function formatNumber(value, lang = 'en', maxDecimals = 0) {
  return new Intl.NumberFormat(locale(lang), { maximumFractionDigits: maxDecimals }).format(value);
}

/** 1500000 -> "1.5M"  (short form for the chart's axis) */
export function formatCompact(value, lang = 'en') {
  return new Intl.NumberFormat(locale(lang), { notation: 'compact', maximumFractionDigits: 1 }).format(value);
}
