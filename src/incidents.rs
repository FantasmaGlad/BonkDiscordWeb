// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

use axum::extract::{Query, State};
use axum::response::{IntoResponse, Response};
use bot_chat::Bot;
use bot_core::{Component, moment};
use bot_store::Incident;

use crate::missing::missing;
use crate::page::{Page, escape};
use crate::pager::{Pager, Turn};
use crate::{Shared, Site};

const PATH: &str = "/incidents";
const SIZE: usize = 8;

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

fn anchor(incident: &Incident) -> String {
    format!("{}-{}", incident.component, incident.started)
}

pub(crate) fn identity(incident: &Incident) -> String {
    format!("{PATH}#{}", anchor(incident))
}

pub(crate) fn address(at: usize, incident: &Incident) -> String {
    format!("{}#{}", Pager::address_of(PATH, at, SIZE), anchor(incident))
}

pub(crate) async fn page(State(site): Shared, Query(turn): Query<Turn>) -> Response {
    let incidents = latest_first(&site);
    let Some(pager) = Pager::new(PATH, &turn, incidents.len(), SIZE) else {
        return missing(&site);
    };
    let rows: String = pager
        .cut(&incidents)
        .iter()
        .map(|incident| {
            format!(
                "<tr id=\"{}\"><td>{}</td><td>{}</td><td>{}</td></tr>",
                escape(&anchor(incident)),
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
    let summary = format!(
        "Outages of {} minutes or more, recorded by the service, latest first. Times are in UTC.",
        Bot::TOLERATED_MINUTES
    );
    let page = Page::new(pager.path(), &title, &pager.summary(&summary), body);
    let page = if incidents.is_empty() {
        page.unlisted()
    } else {
        page
    };
    page.render(&site).into_response()
}
