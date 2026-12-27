// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

use std::fmt::Write as _;

use bot_store::HOURS;

const HEIGHT: u64 = 120;
const STEP: usize = 25;
const BAR: usize = 21;
const WIDTH: usize = STEP * HOURS;

pub(crate) fn last_day(day: &[u64; HOURS]) -> String {
    let highest = day.iter().copied().max().unwrap_or(0);
    let total: u64 = day.iter().sum();
    let mut svg = format!(
        r#"<figure><svg viewBox="0 0 {WIDTH} 150" role="img" aria-label="{total} commands in the last 24 hours, {highest} at most in one hour">"#
    );
    for (slot, runs) in day.iter().enumerate() {
        let height = (runs * HEIGHT)
            .checked_div(highest)
            .map_or(0, |height| height.max(u64::from(*runs > 0) * 2));
        let hours = HOURS - 1 - slot;
        let _ = write!(
            svg,
            r#"<rect x="{}" y="{}" width="{BAR}" height="{height}"><title>{runs} commands, {hours} h ago</title></rect>"#,
            slot * STEP + 2,
            HEIGHT - height,
        );
    }
    let _ = write!(
        svg,
        r#"<line x1="0" y1="{HEIGHT}" x2="{WIDTH}" y2="{HEIGHT}"/><text x="0" y="142">24 h ago</text><text x="{WIDTH}" y="142" text-anchor="end">now</text></svg><figcaption>{total} commands in the last 24 hours, {highest} at most in one hour.</figcaption></figure>"#
    );
    svg
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_highest_hour_fills_the_chart_and_silence_draws_nothing() {
        let mut day = [0; HOURS];
        assert!(!last_day(&day).contains("height=\"120\""));
        day[23] = 500;
        day[0] = 1;
        let svg = last_day(&day);
        assert!(svg.contains("y=\"0\" width=\"21\" height=\"120\""));
        assert!(svg.contains("height=\"2\"><title>1 commands, 23 h ago"));
        assert!(svg.contains("501 commands in the last 24 hours, 500 at most"));
    }
}
