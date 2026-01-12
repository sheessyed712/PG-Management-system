
export const formatDate = (date) => {
    // returns date in MMM DD, YYYY format
    if (!date) return "N/A";
   
    const options = { year: 'numeric', month: 'short', day: '2-digit' };
    return new Date(date).toLocaleDateString(undefined, options);
}