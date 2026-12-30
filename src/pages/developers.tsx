// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { Fragment } from "react";
import { Drawn } from "../site/drawn.tsx";
import { fill } from "../site/fill.ts";
import { BOT, PATHS } from "../site/links.ts";
import { marked } from "../site/marked.ts";
import type { Context, Page } from "../site/page.ts";

type Text = Context["text"]["developers"];
type Address = { path: string; query?: string; open?: false };
type Row = { label: keyof Text["rows"]; addresses: Address[] };

const ROWS: Row[] = [
  { label: "state", addresses: [{ path: "/api" }, { path: "/api/service" }] },
  { label: "images", addresses: [{ path: "/api/images", query: "?system=debian&arch=aarch64" }] },
  { label: "hash", addresses: [{ path: "/api/hash/<sha256>", open: false }] },
  { label: "changes", addresses: [{ path: "/api/changes" }] },
  { label: "incidents", addresses: [{ path: "/api/incidents" }] },
  { label: "ping", addresses: [{ path: "/ping", open: false }] },
  { label: "reference", addresses: [{ path: "/api/cli" }, { path: "/api/examples" }] },
  { label: "feeds", addresses: [{ path: "/catalog.atom" }, { path: "/incidents.atom" }] },
  {
    label: "badges",
    addresses: [
      { path: "/badge.svg" },
      { path: "/badge/commands.svg" },
      { path: "/badge/servers.svg" },
    ],
  },
];

function Shown({ path, query = "", open }: Address) {
  if (open === false) return <code>{path}</code>;
  return (
    <a href={`${BOT}${path}${query}`} rel="nofollow">
      <code>{path}</code>
    </a>
  );
}

const Addresses = ({ text }: { text: Text }) => (
  <table className="addresses">
    <thead>
      <tr>
        <th>{text.address}</th>
        <th>{text.content}</th>
      </tr>
    </thead>
    <tbody>
      {ROWS.map(({ label, addresses }) => (
        <tr key={label}>
          <td>
            {addresses.map((address, at) => (
              <Fragment key={address.path}>
                {at > 0 && ", "}
                <Shown {...address} />
              </Fragment>
            ))}
          </td>
          <td>
            <Drawn of={marked(text.rows[label])} />
          </td>
        </tr>
      ))}
    </tbody>
  </table>
);

export function developersPages({ snapshot, text: { developers } }: Context): Page[] {
  const { burst, per_minute: perMinute } = snapshot.service.limits;
  const body = (
    <>
      <p className="note">
        <Drawn of={marked(fill(developers.base, { base: BOT }))} />
      </p>
      <Addresses text={developers} />
    </>
  );
  const summary = fill(developers.summary, { burst, perMinute });
  return [{ path: PATHS.developers, title: developers.title, summary, listed: true, body }];
}
