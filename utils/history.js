function isDailyResult(entry) {
  return Number.isFinite(entry?.total) && Number.isInteger(entry.count) && entry.count > 0
}

// Store the local calendar day of each result, even if the user later changes time zones.
export function addResult(daily, ms, date) {
  const pad = value => String(value).padStart(2, '0')
  const day = [date.getFullYear(), pad(date.getMonth() + 1), pad(date.getDate())].join('-')
  const { total, count } = isDailyResult(daily[day]) ? daily[day] : { total: 0, count: 0 }
  return { ...daily, [day]: { total: total + ms, count: count + 1 } }
}

function periodStart(day, period) {
  if (period === 'month') return day.slice(0, 7)
  if (period !== 'week') return day

  // Arithmetic on calendar dates should not be affected by daylight saving time.
  const date = new Date(day)
  date.setUTCDate(date.getUTCDate() - (date.getUTCDay() + 6) % 7)
  return date.toISOString().slice(0, 10)
}

export function groupResults(daily, period) {
  const groups = new Map()
  for (const day of Object.keys(daily).sort()) {
    const entry = daily[day]
    if (!isDailyResult(entry) || !/^\d{4}-\d{2}-\d{2}$/.test(day)) continue
    const date = new Date(day)
    if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== day) continue
    const label = periodStart(day, period)
    const group = groups.get(label) ?? { total: 0, count: 0 }
    group.total += entry.total
    group.count += entry.count
    groups.set(label, group)
  }

  return {
    labels: [...groups.keys()],
    values: [...groups.values()].map(({ total, count }) => Math.round(total / count)),
  }
}
