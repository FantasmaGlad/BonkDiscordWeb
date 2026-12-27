// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

use std::fmt::Write as _;

use axum::extract::{Path, Query, State};
use axum::response::{IntoResponse, Response};
use bot_knowledge::{Example, Page as Reference};
use bot_simulation::{COMMANDS, Script};

use crate::missing::missing;
use crate::page::{Page, escape};
use crate::pager::{Pager, Turn};
use crate::{Shared, Site};

const SIZE: usize = 18;
const REFERENCE: &str = "https://bonk-os.app/commands/";

pub(crate) fn slug(command: &str) -> String {
    command.replace(' ', "-")
}

fn is_a_group(site: &Site, command: &str) -> bool {
    let start = format!("{command} ");
    let mut pages = site.bot.knowledge.reference.pages.iter();
    pages.any(|page| page.command.starts_with(&start))
}

pub(crate) fn has_example(site: &Site, command: &str) -> bool {
    site.bot.knowledge.examples.of(command).is_some()
}

pub(crate) async fn index(State(site): Shared, Query(turn): Query<Turn>) -> Response {
    let pages = site.bot.knowledge.reference.pages.iter();
    let pages: Vec<&Reference> = pages
        .filter(|page| !is_a_group(&site, &page.command))
        .collect();
    let Some(pager) = Pager::new("/cli", &turn, pages.len(), SIZE) else {
        return missing(&site);
    };
    let links: String = pager
        .cut(&pages)
        .iter()
        .map(|page| {
            format!(
                "<li><a href=\"/cli/{}\" title=\"{}\"><code>{}</code></a></li>",
                slug(&page.command),
                escape(&page.summary),
                escape(&page.command)
            )
        })
        .collect();
    let refused: Vec<&str> = COMMANDS
        .iter()
        .filter(|rule| rule.refused.is_some())
        .map(|rule| rule.name)
        .collect();
    let body = format!(
        "<ul class=\"tiles\">{links}</ul>{}<p class=\"note\">Not simulated: {}.</p>",
        pager.links(),
        refused.join(", ")
    );
    let summary = format!(
        "Each command of Bonk {}, with its real output and exit code on a simulated machine.",
        site.bot.knowledge.version
    );
    let title = format!("Commands of Bonk{}", pager.suffix());
    Page::new(pager.path(), &title, &summary, body)
        .render(&site)
        .into_response()
}

pub(crate) async fn play(site: &Site, machine: &str, run: &str) -> String {
    let script = match Script::parse(run) {
        Ok(script) => script,
        Err(refusal) => return format!("<p>{}</p>", escape(&refusal.to_string())),
    };
    match site.bot.simulator.run(Some(machine), &script).await {
        Ok(outcome) => {
            let mut shown = String::new();
            let mut code = None;
            for (line, step) in &outcome.steps {
                let _ = writeln!(shown, "$ {line}\n{}", step.output.trim_end());
                code = step.code;
            }
            let end = code.map_or_else(String::new, |code| format!("Exit code {code}. "));
            format!(
                "<pre tabindex=\"0\">{}</pre><p class=\"note\">{end}Played on the simulated machine <a href=\"/machines/{machine}\">{machine}</a>.</p>",
                escape(shown.trim_end())
            )
        }
        Err(error) => {
            tracing::error!(%error, machine, run, "an example does not play");
            "<p>The simulation does not answer. Try again in a moment.</p>".to_owned()
        }
    }
}

fn usage(help: &str) -> &str {
    let mut lines = help.lines();
    lines
        .find_map(|line| line.strip_prefix("Usage: "))
        .unwrap_or_default()
}

pub(crate) async fn one(State(site): Shared, Path(name): Path<String>) -> Response {
    let mut pages = site.bot.knowledge.reference.pages.iter();
    let found = pages.find(|page| slug(&page.command) == name && !is_a_group(&site, &page.command));
    let Some(page) = found else {
        return missing(&site);
    };
    let example = site.bot.knowledge.examples.of(&page.command);
    let played = match example {
        Some(Example { machine, run, .. }) => play(&site, machine, run).await,
        None => {
            "<p>Not played here: it reads or writes a real disk, or prints a file.</p>".to_owned()
        }
    };
    let body = format!(
        "<p><code>{}</code></p>{played}<p class=\"note\">Every option: <a href=\"{REFERENCE}\">commands of Bonk</a>. On Discord: <code>/run</code>.</p>",
        escape(usage(&page.help))
    );
    let title = format!("bonk {}", page.command);
    let shown = Page::new(format!("/cli/{name}"), &title, &page.summary, body)
        .under("/cli", "Commands of Bonk");
    let shown = if example.is_some() {
        shown
    } else {
        shown.unlisted()
    };
    shown.render(&site).into_response()
}
