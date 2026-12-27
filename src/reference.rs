// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

use std::fmt::Write as _;
use std::sync::Arc;

use axum::Json;
use axum::extract::State;
use axum::response::{Html, IntoResponse};
use bot_chat::{ChatCommand, listing};
use bot_simulation::COMMANDS;
use serde_json::json;

use crate::Site;
use crate::page::{escape, render};

fn chat(site: &Site) -> Vec<ChatCommand> {
    listing(site.bot.simulator.machines(), &site.bot.knowledge.install)
}

pub(crate) async fn api(State(site): State<Arc<Site>>) -> impl IntoResponse {
    let refused: Vec<_> = COMMANDS
        .iter()
        .filter_map(|rule| {
            rule.refused
                .map(|why| json!({"command": rule.name, "reason": why}))
        })
        .collect();
    let machines: Vec<_> = site
        .bot
        .simulator
        .machines()
        .all()
        .iter()
        .map(|m| json!({"id": m.id, "title": m.title, "summary": m.summary, "system": m.system}))
        .collect();
    Json(json!({
        "schema_version": 1,
        "bonk": site.bot.knowledge.version,
        "discord": chat(&site),
        "machines": machines,
        "commands": site.bot.knowledge.reference.pages,
        "refused": refused,
        "errors": site.bot.knowledge.codes.all(),
    }))
}

pub(crate) async fn page(State(site): State<Arc<Site>>) -> Html<String> {
    let mut body = String::new();
    discord(&mut body, &chat(&site));
    machines(&mut body, &site);
    commands(&mut body, &site);
    errors(&mut body, &site);
    render(
        "Commands",
        "The commands of the Discord bot, and those of Bonk that run on its simulated machines.",
        &body,
    )
}

fn discord(body: &mut String, commands: &[ChatCommand]) {
    body.push_str("<h2 id=\"discord\">Discord</h2>\n<dl>\n");
    for command in commands {
        let options: Vec<String> = command
            .options
            .iter()
            .map(|(name, summary)| format!("<code>{}</code> {}", escape(name), escape(summary)))
            .collect();
        let _ = writeln!(
            body,
            "<dt><code>/{}</code></dt><dd>{}.<br>{}</dd>",
            escape(&command.name),
            escape(&command.summary),
            options.join("<br>")
        );
    }
    body.push_str("</dl>\n");
}

fn machines(body: &mut String, site: &Site) {
    body.push_str("<h2 id=\"machines\">Simulated machines</h2>\n<dl>\n");
    for machine in site.bot.simulator.machines().all() {
        let _ = writeln!(
            body,
            "<dt><code>{}</code></dt><dd>{}: {}.</dd>",
            escape(&machine.id),
            escape(&machine.title),
            escape(&machine.summary)
        );
    }
    body.push_str("</dl>\n");
}

fn commands(body: &mut String, site: &Site) {
    let _ = writeln!(
        body,
        "<h2 id=\"bonk\">Bonk {}</h2>\n<p>The whole reference of Bonk is on <a href=\"https://bonk-os.app/commands/\">bonk-os.app</a>.</p>",
        escape(&site.bot.knowledge.version)
    );
    for page in &site.bot.knowledge.reference.pages {
        let _ = writeln!(
            body,
            "<details id=\"{}\"><summary><code>bonk {}</code> {}</summary><pre>{}</pre></details>",
            escape(&page.command.replace(' ', "-")),
            escape(&page.command),
            escape(&page.summary),
            escape(&page.help)
        );
    }
    body.push_str("<h3>Not simulated</h3>\n<dl>\n");
    for rule in COMMANDS {
        if let Some(reason) = rule.refused {
            let reason = escape(reason).replace('`', "");
            let _ = writeln!(
                body,
                "<dt><code>bonk {}</code></dt><dd>{reason}.</dd>",
                rule.name
            );
        }
    }
    body.push_str("</dl>\n");
}

fn errors(body: &mut String, site: &Site) {
    body.push_str("<h2 id=\"errors\">Error codes</h2>\n");
    for code in site.bot.knowledge.codes.all() {
        let causes: Vec<String> = code.causes.iter().map(|cause| escape(cause)).collect();
        let _ = writeln!(
            body,
            "<details id=\"{0}\"><summary><code>{0}</code> {1}</summary><p>Exit code {2}.</p><p>{3}.</p><p>{4}</p></details>",
            escape(&code.code),
            escape(&code.title),
            code.exit_code,
            causes.join("; "),
            escape(&code.remedy)
        );
    }
}
