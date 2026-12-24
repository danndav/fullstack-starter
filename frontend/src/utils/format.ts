const dateFormatter = new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' });

export const formatDate = (date: string | number | Date) => dateFormatter.format(new Date(date));
