// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

use std::fmt::Write as _;

use bot_core::moment;

const HOUR: u64 = 3600;
const DAY: u64 = 24;
const MOST_TICKS: u64 = 5;
const FULL: u64 = 10_000;

#[derive(Clone, Copy)]
pub(crate) struct Period {
    pub(crate) id: &'static str,
    pub(crate) title: &'static str,
    pub(crate) slots: usize,
    pub(crate) hours: u64,
    major: u64,
}

pub(crate) const PERIODS: [Period; 3] = [
    Period {
        id: "24h",
        title: "24 hours",
        slots: 24,
        hours: 1,
        major: 6,
    },
    Period {
        id: "7d",
        title: "7 days",
        slots: 28,
        hours: 6,
        major: DAY,
    },
    Period {
        id: "30d",
        title: "30 days",
        slots: 30,
        hours: DAY,
        major: 7 * DAY,
    },
];

fn percent(part: u64, whole: u64) -> String {
    let hundredths = (part * FULL).checked_div(whole).unwrap_or(0);
    format!("{}.{:02}%", hundredths / 100, hundredths % 100)
}

fn step(highest: u64) -> u64 {
    let mut power = 1;
    loop {
        for factor in [1, 2, 5] {
            if highest <= factor * power * MOST_TICKS {
                return factor * power;
            }
        }
        power *= 10;
    }
}

struct Scale {
    top: u64,
    step: u64,
    last: u64,
}

impl Scale {
    fn y(&self, runs: u64) -> String {
        percent(self.top - runs, self.top)
    }

    fn x(&self, slot: u64) -> String {
        percent(slot, self.last)
    }
}

fn label(start: u64, period: Period) -> String {
    if period.hours == 1 {
        moment::clock(start)
    } else {
        moment::day(start)[5..].to_owned()
    }
}

fn moments(hour: u64, period: Period) -> Vec<u64> {
    let slots = period.slots as u64;
    let last = hour / period.hours;
    let first = last.saturating_sub(slots - 1);
    (first..=last).map(|slot| slot * period.hours).collect()
}

pub(crate) fn draw(series: &[u64], hour: u64, period: Period) -> String {
    let highest = series.iter().copied().max().unwrap_or(0);
    let step = step(highest.max(1));
    let scale = Scale {
        top: highest.max(1).div_ceil(step) * step,
        step,
        last: series.len().saturating_sub(1).max(1) as u64,
    };
    let hours = moments(hour, period);
    let total: u64 = series.iter().sum();
    format!(
        r#"<figure class="chart" aria-label="Commands in the last {title}">
<figcaption>Commands per {unit}, {total} in {title}</figcaption>
<svg class="left" aria-hidden="true">{left}</svg>
<svg class="plot" aria-hidden="true">{grid}{line}{slots}</svg>
<svg class="below" aria-hidden="true">{below}</svg>
<p class="axis">Time, UTC</p>
{table}</figure>"#,
        title = period.title,
        unit = unit(period),
        left = left(&scale),
        grid = grid(&scale, &hours, period),
        line = line(series, &scale),
        slots = slots(series, &hours, &scale, period),
        below = below(&hours, &scale, period),
        table = table(series, &hours),
    )
}

fn unit(period: Period) -> String {
    match period.hours {
        1 => "hour".to_owned(),
        DAY => "day".to_owned(),
        hours => format!("{hours} hours"),
    }
}

fn left(scale: &Scale) -> String {
    let ticks = (0..=scale.top / scale.step).map(|tick| tick * scale.step);
    ticks
        .map(|runs| {
            let y = scale.y(runs);
            format!(r#"<text x="100%" dx="-10" y="{y}" dy="4">{runs}</text>"#)
        })
        .collect()
}

fn grid(scale: &Scale, hours: &[u64], period: Period) -> String {
    let mut lines = String::new();
    for runs in (0..=scale.top / scale.step).map(|tick| tick * scale.step) {
        let y = scale.y(runs);
        let _ = write!(
            lines,
            r#"<line class="grid" x1="0" x2="100%" y1="{y}" y2="{y}"/>"#
        );
    }
    for (slot, hour) in (0..).zip(hours) {
        let x = scale.x(slot);
        let class = if is_major(*hour, period) {
            "grid"
        } else {
            "minor"
        };
        let from = if class == "grid" { "0" } else { "98%" };
        let _ = write!(
            lines,
            r#"<line class="{class}" x1="{x}" x2="{x}" y1="{from}" y2="100%"/>"#
        );
    }
    lines
}

fn is_major(hour: u64, period: Period) -> bool {
    hour.is_multiple_of(period.major)
}

fn below(hours: &[u64], scale: &Scale, period: Period) -> String {
    let labelled = (0..)
        .zip(hours)
        .filter(|(_, hour)| is_major(**hour, period));
    labelled
        .map(|(slot, hour)| {
            let anchor = match slot {
                0 => "start",
                slot if slot == scale.last => "end",
                _ => "middle",
            };
            format!(
                r#"<text x="{}" y="15" text-anchor="{anchor}">{}</text>"#,
                scale.x(slot),
                label(hour * HOUR, period)
            )
        })
        .collect()
}

fn line(series: &[u64], scale: &Scale) -> String {
    let points: Vec<String> = (0_u64..)
        .zip(series)
        .map(|(slot, runs)| {
            let x = slot * FULL / scale.last;
            format!("{x},{}", (scale.top - runs) * FULL / scale.top)
        })
        .collect();
    format!(
        r#"<svg viewBox="0 0 {FULL} {FULL}" preserveAspectRatio="none" width="100%" height="100%"><polyline class="line" points="{}"/></svg>"#,
        points.join(" ")
    )
}

fn slots(series: &[u64], hours: &[u64], scale: &Scale, period: Period) -> String {
    let width = percent(1, scale.last);
    let mut shown = String::new();
    for ((slot, runs), hour) in (0..).zip(series).zip(hours) {
        let (x, y) = (scale.x(slot), scale.y(*runs));
        let (anchor, shift) = if slot * 2 > scale.last {
            ("end", "-10")
        } else {
            ("start", "10")
        };
        let when = if period.hours == DAY {
            moment::day(hour * HOUR)
        } else {
            format!(
                "{} {}",
                &moment::day(hour * HOUR)[5..],
                moment::clock(hour * HOUR)
            )
        };
        let _ = write!(
            shown,
            r#"<g class="slot"><svg x="{x}" width="{width}" height="100%" overflow="visible"><rect x="-50%" width="100%" height="100%"/></svg><line class="cross" x1="{x}" x2="{x}" y1="0" y2="100%"/><circle cx="{x}" cy="{y}" r="4"/><text x="{x}" dx="{shift}" y="14" text-anchor="{anchor}">{when}: {runs}</text></g>"#
        );
    }
    shown
}

fn table(series: &[u64], hours: &[u64]) -> String {
    let rows: String = hours
        .iter()
        .zip(series)
        .map(|(hour, runs)| {
            let from = moment::stamp(hour * HOUR);
            format!("<tr><th scope=\"row\">{from}</th><td>{runs}</td></tr>")
        })
        .collect();
    format!(
        "<div class=\"hidden\"><table><thead><tr><th>From</th><th>Commands</th></tr></thead><tbody>{rows}</tbody></table></div>"
    )
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn graduations_are_round_numbers() {
        for (highest, expected) in [(1, 1), (5, 1), (6, 2), (11, 5), (26, 10), (480, 100)] {
            assert_eq!(step(highest), expected, "{highest}");
        }
    }

    #[test]
    fn the_line_starts_at_zero_and_reaches_the_highest_count() {
        let mut series = vec![0; 24];
        series[23] = 5;
        let chart = draw(&series, 1000, PERIODS[0]);
        assert!(chart.contains("points=\"0,10000 "));
        assert!(chart.contains(" 10000,0\"/>"));
        assert!(chart.contains("Commands per hour, 5 in 24 hours"));
        assert!(chart.contains(">12:00</text>") && chart.contains(">5</text>"));
    }

    #[test]
    fn silence_is_a_flat_line() {
        let chart = draw(&[0; 30], 1000, PERIODS[2]);
        assert!(chart.contains("0,10000 ") && !chart.contains(",0 "));
    }
}
