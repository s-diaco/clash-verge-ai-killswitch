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

---

## update-clash-profiles

A cross-platform (**macOS + Linux**) Python CLI for listing and updating **Clash Verge Rev** profiles from their subscription sources.

It is designed for setups where several profiles live in Clash Verge's profile directory, including:

- **Remote profiles** stored by Clash Verge from subscription URLs
- **Local profiles** generated from raw V2Ray/URI subscriptions

Instead of hardcoding one profile path, the script reads Clash Verge's `profiles.yaml`, lists only real profiles, and lets you choose which ones to refresh.

### Features

- Lists all Clash Verge profiles with their type, UID, filename, and source host.
- Ignores enhancement templates (`Merge.yaml`, `Script.js`, rules/proxies/groups templates).
- Updates profiles selectively:
  - interactive multi-select
  - non-interactive by number, UID, profile name, filename, or `all`
- Refreshes:
  - **local profiles** generated from a V2Ray subscription (marked with `# Generated from: <URL>` in the YAML header)
  - **remote profiles** from their `url`/`home` entry in `profiles.yaml`
- Converts URI subscriptions to Mihomo/Clash YAML:
  - VLESS (TLS/Reality, WebSocket, gRPC, HTTP/2)
  - Shadowsocks (`ss://`, including Shadowsocks-2022 and common plugins)
  - WireGuard (`wireguard://`), preserving keys, PSK, address, MTU, keepalive, and DNS
  - DNS entries (`dns://`) mapped into `dns.nameserver`
- Keeps unsupported entries such as `ovpn://` as comments at the bottom of generated YAML.
- Preserves the group name `PROXY` so profiles work with global rules ending in `MATCH,PROXY`.
- Validates the new profile with `verge-mihomo -t` (or `mihomo -t`) before replacing the existing file.
- Replaces files atomically and keeps timestamped backups.
- Supports dry-run mode.

### Requirements

- macOS or Linux (with Clash Verge Rev installed)
- Python 3 (3.9+)
- PyYAML:
  - **macOS:** If [`uv`](https://docs.astral.sh/uv/) is installed, `update-clash-profiles` automatically bootstraps PyYAML via `uv run --script` (no global install needed); otherwise install with `python3 -m pip install --user pyyaml` or inside a virtualenv (if Homebrew Python enforces PEP 668 `externally-managed-environment`)
  - **Debian / Ubuntu:** `sudo apt install python3-yaml` (or `python3 -m pip install --user pyyaml`)
- Clash Verge Rev installed with a `verge-mihomo` (or `mihomo`) core available (auto-detected from `/Applications/Clash Verge.app` on macOS, `/usr/bin/verge-mihomo` on Linux, or `PATH` / Homebrew)
- `verge-mihomo` validation uses Clash Verge's app data directory for GeoIP/GeoSite data

### Installation

```bash
mkdir -p ~/.local/bin
cp update-clash-profiles ~/.local/bin/
chmod +x ~/.local/bin/update-clash-profiles
```

Make sure `~/.local/bin` is in your `PATH`. On macOS (`zsh`), it is not included by default:

```bash
echo 'export PATH="$HOME/.local/bin:$PATH"' >> ~/.zshrc && source ~/.zshrc
```

If you have [`uv`](https://docs.astral.sh/uv/) installed, running `update-clash-profiles` directly automatically uses `uv run --quiet --script` when PyYAML is not installed in `python3`. You can also invoke `uv run --script ./update-clash-profiles` directly (`--script` is required by `uv` because the file has no `.py` extension).

### Usage

#### Interactive mode

```bash
update-clash-profiles
```

The script lists profiles and prompts for one or more profile numbers:

```text
Clash Verge profiles:
   1) hi52523686  [remote]
      uid=RbGRFCltsImz  file=RbGRFCltsImz.yaml  source=example.com
      refreshable (remote URL)
   2) Open Star  [local]
      uid=Lfq4vZi4G5z1  file=Lfq4vZi4G5z1.yaml  source=example.com
      refreshable (v2ray subscription)

Select profile number(s) to update (e.g. 1,3 or all; 0 to cancel):
```

#### List profiles only

```bash
update-clash-profiles --list
```

#### Update selected profiles

```bash
# By name
update-clash-profiles --update "Open Star"

# Multiple profiles
update-clash-profiles --update 1 4

# Update all refreshable profiles
update-clash-profiles --update all
```

#### Dry run

Download, convert, and validate without replacing files:

```bash
update-clash-profiles --dry-run --update "Open Star"
```

#### After updating

Reload the profile in Clash Verge (or switch to another profile and back) so the core picks up the new file.

### Profile Discovery

The script reads `profiles.yaml` from the platform default Clash Verge Rev app data directory:

- **macOS:** `~/Library/Application Support/io.github.clash-verge-rev.clash-verge-rev/profiles.yaml`
- **Linux:** `~/.local/share/io.github.clash-verge-rev.clash-verge-rev/profiles.yaml` (or `$XDG_DATA_HOME/io.github.clash-verge-rev.clash-verge-rev/profiles.yaml` if `XDG_DATA_HOME` is set)

Only items with `type: local` or `type: remote` are listed. Items backed by the same profile directory — including `merge`, `script`, `rules`, `proxies`, and `groups` entries — are ignored.

Profile statuses:

| Status | Meaning |
|---|---|
| `refreshable (v2ray subscription)` | Local profile has `# Generated from: <URL>` in its header |
| `refreshable (remote URL)` | Remote profile has a subscription URL in `profiles.yaml` |
| `skipped (proxy-providers auto-update)` | Local profile uses `proxy-providers`; Mihomo refreshes those itself |
| `skipped (no source URL found)` | No way to determine a refresh source |

### How Local Profiles Are Updated

For a local profile with a header like:

```yaml
# Generated from: https://example.com/api/sub/xxxxx
```

the script:

1. Fetches the subscription URL.
2. Decodes plain URI lists or base64-encoded V2Ray subscriptions.
3. Converts supported proxies and DNS entries into Mihomo YAML.
4. Validates the result using `verge-mihomo -t`.
5. Backs up the old profile.
6. Atomically replaces the local profile file.

The generated profile uses groups:

- `PROXY` — main selector (includes `Auto`, `WireGuard`, `DIRECT`, and all nodes)
- `Auto` — URL-test group for working nodes
- `WireGuard` — selector for WireGuard nodes

`PROXY` is uppercase by convention and compatibility with Clash Verge setups that append a global `MATCH,PROXY` rule.

### Validation and Backups

Before replacing any profile, the script runs:

```bash
verge-mihomo -t -d <clash-verge-app-dir> -f <temporary-profile.yaml>
```

On macOS, the script auto-detects the bundled core inside `/Applications/Clash Verge.app/Contents/MacOS/` (or `~/Applications/Clash Verge.app/Contents/MacOS/`, falling back to `PATH` and Homebrew) and respects `clash_core` from `verge.yaml` (`verge-mihomo` / `verge-mihomo-alpha`).

If validation fails, the original file is left untouched.

Backups are stored in:

```text
~/.config/clash-verge-profile-updater/backups/
```

Each backup is named like:

```text
Lfq4vZi4G5z1.yaml.20261228-131500.bak
```

### Configuration

Environment variables:

| Variable | Default | Purpose |
|---|---|---|
| `CLASH_VERGE_DIR` | **macOS:** `~/Library/Application Support/io.github.clash-verge-rev.clash-verge-rev`<br>**Linux:** `~/.local/share/io.github.clash-verge-rev.clash-verge-rev` (or `$XDG_DATA_HOME/...`) | Clash Verge app data directory |
| `CLASH_PROFILE_BACKUP_DIR` | `~/.config/clash-verge-profile-updater/backups` | Backup output directory |
| `CLASH_VERGE_CORE` | auto-detected | Explicit path to `verge-mihomo` / `mihomo` core (overrides auto-detection across macOS app bundle, Linux `/usr/bin`, `PATH`, and Homebrew) |

CLI option:

```bash
update-clash-profiles --backup-dir /path/to/backups --update "Open Star"
```

### Limitations

- **Remote profiles** are also updated automatically by Clash Verge itself; this script provides a manual refresh option.
- **Proxy-provider profiles** (for example, a minimal local YAML that only declares `proxy-providers`) are listed but skipped because Mihomo updates those providers internally.
- **OpenVPN URIs** are not supported by Mihomo outbound configs; they are preserved as comments in generated profiles.
- **Manual local YAML profiles without a `# Generated from:` header** are skipped.
- Clash Verge's `profiles.yaml` is not modified; only the selected profile file is replaced.
- Reload the selected profile in Clash Verge after updating.

### Exit Codes

- `0` — success
- `1` — one or more updates failed, or no profiles were available/updated
- `2` — invalid selection or configuration error
