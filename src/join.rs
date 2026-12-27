// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

use axum::extract::State;
use axum::http::header::REFRESH;
use axum::response::{IntoResponse, Response};

use crate::Shared;
use crate::page::{Page, escape};

const SUMMARY: &str = "The Discord server of Bonk: help with a drive that does not boot, news of the signed catalog, releases, and a bot that runs the commands for you.";

pub(crate) async fn page(State(site): Shared) -> Response {
    let title = "Join the Bonk server";
    let Some(invite) = &site.bot.settings.invite else {
        let body = "<p>The server is not open yet.</p>".to_owned();
        let page = Page::new("/join", title, SUMMARY, body).unlisted();
        return page.render(&site).into_response();
    };
    let body = format!(
        "<p><a class=\"button\" href=\"{0}\">Open Discord</a></p><p class=\"note\">Discord opens by itself in a moment. The invitation: <code>{0}</code></p>",
        escape(invite)
    );
    let page = Page::new("/join", title, SUMMARY, body).render(&site);
    ([(REFRESH, format!("2; url={invite}"))], page).into_response()
}
