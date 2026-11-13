/** 1500000 → "1.500.000đ". */
export const formatMoney = (amount: number) =>
  `${Math.round(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.')}đ`;
