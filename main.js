const birth = { year: 2013, month: 0, day: 10 };
const today = new Date();
const currentYear = today.getFullYear();
const birthday = new Date(currentYear, birth.month, birth.day);
const age = currentYear - birth.year - Number(today < birthday);

for (const counter of document.querySelectorAll('[data-age-since]')) {
  const since = Number(counter.dataset.ageSince);
  counter.textContent = Math.abs(age - since);
}
