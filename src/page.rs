// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

use axum::response::Html;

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

pub(crate) fn render(title: &str, summary: &str, body: &str) -> Html<String> {
    let (title, summary) = (escape(title), escape(summary));
    Html(format!(
        r#"<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{summary}">
<link rel="stylesheet" href="/style.css">
</head>
<body>
<header><nav aria-label="Pages"><a href="/">Status</a> <a href="/cli">Commands</a> <a href="https://bonk-os.app">bonk-os.app</a></nav></header>
<main>
<h1>{title}</h1>
<p>{summary}</p>
{body}
</main>
<footer><a href="/terms">Terms</a> <a href="/privacy">Privacy</a> <a href="/api">API</a></footer>
</body>
</html>
"#
    ))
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
}
