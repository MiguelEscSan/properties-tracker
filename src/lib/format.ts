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

export const formatPercent = (n: number) => `${number.format(n)} %`;
