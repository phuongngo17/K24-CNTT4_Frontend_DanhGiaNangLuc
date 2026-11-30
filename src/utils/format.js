/**
 * @param {number|string} price 
 * @returns {string} C
 */
export function formatPrice(price) {
    const num = Number(price);
    if (isNaN(num)) return '0 ₫';
    return new Intl.NumberFormat('vi-VN').format(num) + ' ₫';
}
