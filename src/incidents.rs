// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

use axum::extract::{Query, State};
use axum::response::{IntoResponse, Response};
use bot_core::{Component, moment};
use bot_store::Incident;

use crate::missing::missing;
use crate::page::Page;
use crate::pager::{Pager, Turn};
use crate::{Shared, Site};

const SIZE: usize = 8;
const SUMMARY: &str =
    "Outages of two minutes or more, recorded by the service, latest first. Times are in UTC.";

pub(crate) fn latest_first(site: &Site) -> Vec<Incident> {
    let mut incidents = site.bot.store.health().incidents().to_vec();
    incidents.sort_by_key(|incident| std::cmp::Reverse(incident.started));
    incidents
}

pub(crate) fn lasted(incident: &Incident) -> String {
    match incident.ended {
        Some(ended) => {
            let minutes = ended.saturating_sub(incident.started);
            match (minutes / 60, minutes % 60) {
                (0, minutes) => format!("{minutes} min"),
                (hours, minutes) => format!("{hours} h {minutes} min"),
            }
        }
        None => "still open".to_owned(),
    }
}

pub(crate) async fn page(State(site): Shared, Query(turn): Query<Turn>) -> Response {
    let incidents = latest_first(&site);
    let Some(pager) = Pager::new("/incidents", &turn, incidents.len(), SIZE) else {
        return missing(&site);
    };
    let rows: String = pager
        .cut(&incidents)
        .iter()
        .map(|incident| {
            format!(
                "<tr><td>{}</td><td>{}</td><td>{}</td></tr>",
                moment::stamp(incident.started * 60),
                Component::title(&incident.component),
                lasted(incident)
            )
        })
        .collect();
    let body = if rows.is_empty() {
        "<p>No outage is recorded.</p>".to_owned()
    } else {
        format!(
            "<table><thead><tr><th>Start</th><th>Part</th><th>Duration</th></tr></thead><tbody>{rows}</tbody></table>{}",
            pager.links()
        )
    };
    let title = format!("Incidents{}", pager.suffix());
    let page = Page::new(pager.path(), &title, &pager.summary(SUMMARY), body);
    let page = if incidents.is_empty() {
        page.unlisted()
    } else {
        page
    };
    page.render(&site).into_response()
}
