export function toDate(dateString: string) {
  return new Date(`${dateString}T00:00:00.000Z`);
}

export function toDateString(date: Date) {
  return date.toISOString().slice(0, 10);
}
