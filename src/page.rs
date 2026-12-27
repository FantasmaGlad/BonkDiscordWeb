// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

use axum::response::Html;
use serde_json::{Value, json};

use crate::Site;
use crate::links::{MAIN, SECTIONS, SHORT, items};

const NAME: &str = "Bonk on Discord";

pub(crate) struct Page {
    path: String,
    title: String,
    summary: String,
    body: String,
    parent: Option<(&'static str, &'static str)>,
    listed: bool,
}

pub(crate) fn escape(text: &str) -> String {
    let mut safe = String::with_capacity(text.len());
    for c in text.chars() {
        match c {
            '&' => safe.push_str("&amp;"),
            '<' => safe.push_str("&lt;"),
            '>' => safe.push_str("&gt;"),
            '"' => safe.push_str("&quot;"),
            '\'' => safe.push_str("&#39;"),
            c => safe.push(c),
        }
    }
    safe
}

pub(crate) fn marked(text: &str) -> String {
    let parts: Vec<&str> = text.split('`').collect();
    if parts.len().is_multiple_of(2) {
        return escape(text);
    }
    let shown = parts.iter().enumerate().map(|(at, part)| {
        if at % 2 == 1 {
            format!("<code>{}</code>", escape(part))
        } else {
            escape(part)
        }
    });
    shown.collect()
}

pub(crate) fn unmarked(text: &str) -> String {
    text.replace('`', "")
}

impl Page {
    pub(crate) fn new(path: impl Into<String>, title: &str, summary: &str, body: String) -> Self {
        Self {
            path: path.into(),
            title: title.to_owned(),
            summary: summary.to_owned(),
            body,
            parent: None,
            listed: true,
        }
    }

    pub(crate) fn under(mut self, address: &'static str, title: &'static str) -> Self {
        self.parent = Some((address, title));
        self
    }

    pub(crate) fn unlisted(mut self) -> Self {
        self.listed = false;
        self
    }

    fn heading(&self) -> String {
        if self.path == "/" {
            NAME.to_owned()
        } else {
            format!("{} | {NAME}", unmarked(&self.title))
        }
    }

    fn data(&self, root: &str) -> Value {
        let address = format!("{root}{}", self.path);
        let mut trail = vec![(root.to_owned() + "/", NAME.to_owned())];
        trail.extend(
            self.parent
                .map(|(at, name)| (format!("{root}{at}"), name.to_owned())),
        );
        if self.path != "/" {
            trail.push((address.clone(), unmarked(&self.title)));
        }
        let trail: Vec<Value> = trail
            .into_iter()
            .zip(1..)
            .map(|((at, name), position)| {
                json!({"@type": "ListItem", "position": position, "name": name, "item": at})
            })
            .collect();
        json!({"@context": "https://schema.org", "@graph": [
            {"@type": "WebPage", "@id": address, "url": address, "name": unmarked(&self.title),
             "description": unmarked(&self.summary), "inLanguage": "en",
             "isPartOf": {"@type": "WebSite", "@id": format!("{root}/#site"), "name": NAME, "url": format!("{root}/"),
                "publisher": {"@type": "Organization", "name": "Bonk", "url": "https://bonk-os.app/", "logo": "https://bonk-os.app/logo.png"}},
             "about": {"@type": "SoftwareApplication", "name": "Bonk", "url": "https://bonk-os.app/",
                "applicationCategory": "UtilitiesApplication", "operatingSystem": "Linux, FreeBSD, Windows, macOS, Android"}},
            {"@type": "BreadcrumbList", "itemListElement": trail}
        ]})
    }

    fn head(&self, site: &Site) -> String {
        let root = &site.bot.settings.site;
        let (title, summary) = (escape(&self.heading()), escape(&unmarked(&self.summary)));
        let address = escape(&format!("{root}{}", self.path));
        let robots = if self.listed && site.indexed {
            "index, follow, max-snippet:-1, max-image-preview:large"
        } else {
            "noindex, follow"
        };
        let data = self.data(root).to_string().replace('<', "\\u003c");
        format!(
            r##"<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<meta name="theme-color" content="#faf7f2" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#17151b" media="(prefers-color-scheme: dark)">
<title>{title}</title>
<meta name="description" content="{summary}">
<meta name="robots" content="{robots}">
<link rel="canonical" href="{address}">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/logo.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="alternate" type="application/atom+xml" title="Catalog changes" href="/catalog.atom">
<link rel="alternate" type="application/atom+xml" title="Incidents" href="/incidents.atom">
<link rel="stylesheet" href="/style.css?{version}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="{NAME}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{summary}">
<meta property="og:url" content="{address}">
<meta property="og:locale" content="en_US">
<meta property="og:image" content="{root}/share.png">
<meta property="og:image:width" content="1280">
<meta property="og:image:height" content="640">
<meta property="og:image:alt" content="{NAME}">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">{data}</script>"##,
            root = escape(root),
            version = site.version,
        )
    }

    pub(crate) fn render(&self, site: &Site) -> Html<String> {
        let current = self
            .parent
            .map_or(self.path.as_str(), |(address, _)| address);
        let trail = self.parent.map_or_else(String::new, |(address, title)| {
            format!(r#"<p class="trail"><a href="{address}">{title}</a></p>"#)
        });
        let columns: String = SECTIONS
            .iter()
            .map(|(title, links)| {
                format!("<div><h2>{title}</h2><ul>{}</ul></div>", items(links, ""))
            })
            .collect();
        Html(format!(
            r#"<!doctype html>
<html lang="en">
<head>
{head}
</head>
<body>
<header><a class="brand" href="/"><img src="/logo.svg" alt="" width="28" height="28"><strong>Bonk</strong> on Discord</a>
<nav aria-label="Main"><ul>{main}</ul></nav></header>
<main>
<div class="title">{trail}<h1>{title}</h1><p>{summary}</p></div>
{body}
</main>
<footer><nav class="columns" aria-label="All sections">{columns}</nav>
<nav class="short" aria-label="More pages"><ul>{short}</ul></nav></footer>
</body>
</html>
"#,
            head = self.head(site),
            main = items(&MAIN, current),
            title = marked(&self.title),
            summary = marked(&self.summary),
            body = self.body,
            short = items(&SHORT, current),
        ))
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn markup_is_escaped() {
        assert_eq!(
            escape(r#"<a b="c">'&"#),
            "&lt;a b=&quot;c&quot;&gt;&#39;&amp;"
        );
    }

    #[test]
    fn a_command_in_a_text_is_shown_as_code() {
        assert_eq!(
            marked("run `a <b>` now"),
            "run <code>a &lt;b&gt;</code> now"
        );
        assert_eq!(marked("one ` alone"), "one ` alone");
    }

    #[test]
    fn a_page_tells_its_place_in_the_site() {
        let page = Page::new("/errors/E1003", "E1003", "Disk not found", String::new());
        let data = page
            .under("/errors", "Error codes")
            .data("https://example.org");
        let trail = &data["@graph"][1]["itemListElement"];
        assert_eq!(trail[1]["item"], "https://example.org/errors");
        assert_eq!(trail[2]["position"], 3);
    }
}
