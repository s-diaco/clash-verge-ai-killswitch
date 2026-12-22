# Clash Verge Rev — AI Kill Switch & Iran Direct Routing

A cross-platform (**macOS + Ubuntu/Linux**) Global Extend Script (`Script.js`) for **Clash Verge Rev** (Mihomo Meta) that:

- Forces selected AI apps & CLI tools through a dedicated **`AI-Tunnel`** proxy group with **no `DIRECT` option** (preventing accidental direct connections).
- Routes custom direct sites (`chess.com`, `chesscomfiles.com`) **`DIRECT`**.
- Routes Iranian domains, IPs, and ASNs **`DIRECT`** using [`Chocolate4U/Iran-clash-rules`](https://github.com/Chocolate4U/Iran-clash-rules) (`text` format, auto-refreshed daily).
- Sends all other unmatched traffic to **`PROXY`** (`MATCH,PROXY` safety net).
- Hardens TUN mode (`find-process-mode: strict`, `auto-route`, `strict-route`, `dns-hijack`), configures leak-free `fake-ip` DNS when a profile does not already enable DNS, and ensures `direct-nameserver` is set so `DIRECT` traffic keeps resolving even if a `PROXY` node goes down.
- Filters out placeholder status/banner proxy entries (`127.0.0.1`, `1.1.1.1:50070`) from `AI-Tunnel` / `AI-Auto`.

## Target Apps Included

| App | macOS | Ubuntu / Linux |
|---|---|---|
| Claude Code CLI | `~/.local/share/claude/` & `claude` | `~/.local/share/claude/` & `claude` |
| Claude Desktop | `/Applications/Claude.app/`, `~/.local/share/claude-desktop/` | `/opt/`, `/usr/share/`, `/usr/lib/`, `~/.local/share/claude-desktop/`, AppImage `/tmp/.mount_*` |
| Grok Build / Cursor (`cursor-agent`) | `/Applications/Cursor.app/`, `~/.local/share/cursor(-agent)/`, `~/.local/bin/cursor-agent` & `cursor-agent` | `/opt/`, `/usr/share/`, `/usr/lib/`, `~/.local/share/cursor(-agent)/`, `~/.local/bin/cursor-agent` & `cursor-agent`, AppImage |
| Grok Bot | `/Applications/Grok Bot.app/`, `~/Applications/Grok*`, `~/.local/share/grok-bot/` | `/opt/`, `/usr/share/`, `/usr/lib/`, `~/.local/share/grok-bot/`, `~/Applications/Grok_Bot*`, AppImage |
| Antigravity (`agy` CLI) | `/Applications/Antigravity.app/`, `~/.local/share/antigravity/`, `~/.local/bin/{antigravity,agy}` & `agy` | `/opt/`, `/usr/share/`, `/usr/lib/`, `~/.local/share/antigravity/`, `~/.local/bin/{antigravity,agy}` & `agy`, AppImage |

## Routing Priority

Rules are evaluated strictly top-to-bottom:

1. **Loopback (`DIRECT`)** — `127.0.0.0/8` and `::1/128` (keeps local IPC, MCP servers, and Ollama working).
2. **AI Apps (`AI-Tunnel`)** — Evaluated **before** direct bypass rules (custom direct sites or Iranian CDN/IP ranges) so target apps can never fall through to `DIRECT`.
3. **Custom Direct Sites (`DIRECT`)** — `DOMAIN-SUFFIX` rules generated from `directDomains` in `Script.js` (currently `chess.com`, `chesscomfiles.com`), evaluated before IP/ASN rule sets so they short-circuit without extra DNS lookups.
4. **Iranian Traffic (`DIRECT`)** — `RULE-SET,ir`, `RULE-SET,ircidr`, and `RULE-SET,irasn` from `Chocolate4U/Iran-clash-rules`.
5. **Everything Else (`PROXY`)** — Remaining profile rules, ending with `MATCH,PROXY` if a `PROXY` group exists and no `MATCH` rule is present.

## Proxy Groups Explained

In **Clash Verge → Proxies** (with Mode set to **Rule**), you will see two independent selector groups (plus their automatic helper groups):

- **`AI-Tunnel`** *(select this for your AI apps)* — Pick any server, **`AI-Auto`** (automatic `fallback` across working servers every 2 minutes), or **`REJECT`** (blocks all network traffic for just those apps). **`DIRECT` is intentionally excluded.**
- **`AI-Auto`** *(automatic helper)* — Used only when `AI-Tunnel` is set to `AI-Auto`. Fails over to the next working proxy without falling back to `DIRECT`.
- **`PROXY`** *(select this for all other apps)* — From your subscription. Controls non-Iranian traffic outside the AI apps (typically paired with an auto-test group such as **`Fastest`**).

---

## Installation

### macOS

1. Install [Clash Verge Rev](https://github.com/clash-verge-rev/clash-verge-rev) and import your subscription/nodes under **Profiles**.
2. Disconnect any other active TUN VPN app (e.g., Happ, WireGuard) so two tunnels do not fight over `198.18.0.1/16` routes.
3. Apply `Script.js` using either method:
   - **UI:** Open **Profiles → Global Extend Script** (right-click → Edit File), paste the contents of `Script.js`, and save.
   - **File path:**
     ```bash
     cp Script.js "$HOME/Library/Application Support/io.github.clash-verge-rev.clash-verge-rev/profiles/Script.js"
     ```
4. In **Clash Verge Rev**:
   - Enable **Service Mode** (under **Settings**).
   - Enable **Tun Mode** (and optionally enable **Strict Route** via the gear icon next to Tun Mode).
   - Set Mode to **Rule** (not *Global* or *Direct*).
   - Recommended: enable **Auto Launch** and **Lightweight Mode** so closing the window leaves the Mihomo core running.
5. Restart Clash Verge Rev (or reload your active profile).

### Ubuntu / Linux

1. Install [Clash Verge Rev](https://github.com/clash-verge-rev/clash-verge-rev) (`.deb` / AppImage) and import your subscription/nodes under **Profiles**.
2. Apply `Script.js` using either method:
   - **UI:** Open **Profiles → Global Extend Script**, paste the contents of `Script.js`, and save.
   - **File path:**
     ```bash
     cp Script.js "$HOME/.local/share/io.github.clash-verge-rev.clash-verge-rev/profiles/Script.js"
     ```
3. In **Clash Verge Rev**:
   - Enable **Service Mode** (required for TUN without running the GUI as root).
   - Enable **Tun Mode**.
   - Set Mode to **Rule**.
4. Restart Clash Verge Rev (or reload your active profile).
5. **Check custom installs (Snap / Flatpak / custom binary paths):** Open each target app and check **Clash Verge → Connections** (or run `readlink -f /proc/<pid>/exe`) to confirm it matches `AI-Tunnel`. Add its path to `managedRules` in `Script.js` if it lives in a different directory.

---

## Verification

1. **Check rule providers:** Open **Rules → Rule Providers** and confirm `ir`, `ircidr`, and `irasn` loaded with non-zero rule counts.
2. **Test the AI kill switch:**
   - In **Proxies → `AI-Tunnel`**, temporarily select **`REJECT`**.
   - Confirm your AI apps cannot connect to the internet.
   - Switch `AI-Tunnel` back to **`AI-Auto`** or a working node.
   - Open an AI app and confirm its requests show **`AI-Tunnel`** in **Connections**.
3. **Test split routing:**
   - Open a custom direct site (e.g., `chess.com`) → confirm it shows **`DIRECT`** (`DomainSuffix chess.com`) in **Connections**.
   - Open an Iranian site (e.g., `digikala.com`) → confirm it shows **`DIRECT`** (`RuleSet ir` / `ircidr`) in **Connections**.
   - Open a non-Iranian IP check (`https://api.ipify.org`) → confirm it returns your proxy exit IP via **`PROXY`**.

## Adding or Removing Apps

Edit the `managedRules` array inside `Script.js`. Keep all `AI-Tunnel` rules **above** `directDomains` and `RULE-SET,ir,DIRECT`:

```js
// Add a macOS + Linux app path rule (do not put commas inside the regex)
"PROCESS-PATH-REGEX,(^/Applications/MyApp\\.app/|^/(opt|usr/share|usr/lib)/[Mm]y[Aa]pp/),AI-Tunnel",
```

Avoid commas inside `PROCESS-PATH-REGEX` patterns because Mihomo splits rule fields on `,`.

## Adding or Removing Direct Sites

Edit the `directDomains` array inside `Script.js`. Each entry generates a `DOMAIN-SUFFIX,<domain>,DIRECT` rule (matching the domain and all its subdomains) placed below `AI-Tunnel` rules and above the Iran rule sets:

```js
const directDomains = [
  "chess.com",
  "chesscomfiles.com",
  // "example.com",
];
```

---

## Important Note About TUN-Only Kill Switches

Because this setup relies on Clash Verge Rev's TUN interface alone:

- If a **proxy node** goes down while Clash Verge is running → **no leak** (`AI-Tunnel` never falls back to `DIRECT`; `AI-Auto` fails over or drops).
- If you **close the Clash Verge window** with Service Mode / Lightweight Mode active → **no leak** (`verge-mihomo` keeps running in the background).
- If you **fully quit Clash Verge** or **`verge-mihomo` crashes** → macOS/Linux destroys the `utun` interface and traffic reverts to your default network interface until Clash Verge restarts.

If you need protection that survives quitting or crashing Clash Verge, pair this with an OS firewall layer (e.g., static block rules in LuLu/Little Snitch on macOS, or `nftables`/`ufw` rules on Ubuntu).
