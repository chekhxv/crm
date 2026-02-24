
export const normalizeDate = (date: Date | string | null): Date | null => {
    if (date === null) return date;
    if (typeof(date) === 'string') date = new Date(date);
    const timeZoneDifference = (date.getTimezoneOffset() / 60) * -1;
    const hoursDifference = date.getHours();
    if (timeZoneDifference !== hoursDifference) {
        date.setTime(date.getTime() + ((timeZoneDifference - hoursDifference) * 60) * 60 * 1000);
    }
    return date;
}