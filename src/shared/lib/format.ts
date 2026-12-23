const euro = new Intl.NumberFormat("es-ES", {
  style: "currency",
  currency: "EUR",
});

const number = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 2 });

export const formatEuro = (n: number) => euro.format(n);

/** yyyy-mm-dd -> dd/mm/yyyy */
export const formatDate = (iso: string) => {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
};

const monthName = new Intl.DateTimeFormat("es-ES", { month: "long" });

/** yyyy-mm -> "Diciembre 2026" */
export const formatMonth = (ym: string) => {
  const [y, m] = ym.split("-");
  const name = monthName.format(new Date(Number(y), Number(m) - 1, 1));
  return `${name.charAt(0).toUpperCase()}${name.slice(1)} ${y}`;
};

export const formatPercent = (n: number) => `${number.format(n)} %`;
