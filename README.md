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

## clash-profiles

A cross-platform (**macOS + Linux**) Python CLI for **listing, updating, and creating** **Clash Verge Rev** (Mihomo) profiles from subscription URLs.

It unifies:

- **`list`** — discovers real profiles from Clash Verge's `profiles.yaml` (ignoring enhancement templates such as `Merge.yaml` and `Script.js`).
- **`update`** — refreshes static V2Ray profiles (`# Generated from:`), remote profiles, and **static WireGuard nodes inside hybrid `proxy-providers` profiles** (with validation, backups, and atomic replace).
- **`create`** — generates a new local YAML profile from a raw/base64 URI subscription, either in **hybrid `proxy-providers` mode** (default, auto-updating Shadowsocks/V2Ray nodes + embedded static WireGuard) or **`--mode static`** (full URI-to-YAML conversion).

### Compatibility With `Script.js`

- Generated profiles use uppercase **`PROXY`** as the main selector group (matching `MATCH,PROXY`).
- Both `proxy-providers` and static `proxies:` are automatically combined by `Script.js` into **`AI-Tunnel`** and **`AI-Auto`**.
- `proxy-providers` / hybrid profiles intentionally omit `# Generated from:` so `clash-profiles update` preserves the provider block instead of overwriting it with a static conversion.

### Requirements

- macOS or Linux (with Clash Verge Rev installed for `list`/`update` and validation)
- Python 3 (3.9+)
- PyYAML:
  - **macOS:** If [`uv`](https://docs.astral.sh/uv/) is installed, `clash-profiles` automatically bootstraps PyYAML via `uv run --script` (no global install needed); otherwise install with `python3 -m pip install --user pyyaml` or inside a virtualenv (if Homebrew Python enforces PEP 668 `externally-managed-environment`)
  - **Debian / Ubuntu:** `sudo apt install python3-yaml` (or `python3 -m pip install --user pyyaml`)
- Optional for `create`, required for `update`: `verge-mihomo` or `mihomo` core (auto-detected from `/Applications/Clash Verge.app` on macOS, `/usr/bin/verge-mihomo` on Linux, or `PATH` / Homebrew)

### Installation

```bash
mkdir -p ~/.local/bin
cp clash-profiles ~/.local/bin/
chmod +x ~/.local/bin/clash-profiles
```

Make sure `~/.local/bin` is in your `PATH`. On macOS (`zsh`), it is not included by default:

```bash
echo 'export PATH="$HOME/.local/bin:$PATH"' >> ~/.zshrc && source ~/.zshrc
```

If [`uv`](https://docs.astral.sh/uv/) is installed, running `clash-profiles` directly automatically uses `uv run --quiet --script` when PyYAML is not installed in `python3`. You can also invoke `uv run --script ./clash-profiles` directly (`--script` is required by `uv` because the file has no `.py` extension).

### Usage

#### Interactive update (default)

Running `clash-profiles` with no subcommand lists discovered profiles and prompts for which ones to refresh:

```bash
clash-profiles
```

```text
Clash Verge profiles:
   1) hi52523686  [remote]
      uid=RbGRFCltsImz  file=RbGRFCltsImz.yaml  source=example.com
      refreshable (remote URL)
   2) Open Star  [local]
      uid=Lfq4vZi4G5z1  file=Lfq4vZi4G5z1.yaml  source=example.com
      refreshable (hybrid proxy-provider WireGuard)

Select profile number(s) to update (e.g. 1,3 or all; 0 to cancel):
```

#### List profiles

```bash
clash-profiles list
```

#### Update profiles

```bash
# By name
clash-profiles update "Open Star"

# Multiple profiles (by number, UID, name, or filename)
clash-profiles update 1 4

# Update all refreshable profiles (v2ray, remote, and hybrid WireGuard)
clash-profiles update all

# Validate without modifying files
clash-profiles update --dry-run "Open Star"

# Custom backup directory
clash-profiles update --backup-dir /path/to/backups "Open Star"
```

After updating, reload the profile in Clash Verge Rev (or switch to another profile and back) so the core picks up the new file.

#### Create a new profile

All status, inspection, and validation messages in `create` are written to `stderr`, so `-o -` outputs clean YAML suitable for piping.

```bash
# Default hybrid mode: auto-updating proxy-providers + static WireGuard (if present)
clash-profiles create "https://example.com/api/sub/xxxxx"

# Specify provider name/output and verify live node parsing with Mihomo
clash-profiles create "https://example.com/api/sub/xxxxx" \
  --name my-sub \
  -o ~/Downloads/my-sub.yaml \
  --verify-live

# Pure proxy-providers profile (skip embedding wireguard:// entries)
clash-profiles create "https://example.com/api/sub/xxxxx" \
  --no-wireguard

# Full static YAML conversion (adds # Generated from: header)
clash-profiles create "https://example.com/api/sub/xxxxx" \
  --mode static \
  -o my-sub.yaml

# Pipe clean YAML to stdout
clash-profiles create "https://example.com/api/sub/xxxxx" \
  --name my-sub \
  -o - > my-sub.yaml

# Offline generation (no pre-fetch) or custom refresh interval / filter
clash-profiles create "https://example.com/api/sub/xxxxx" \
  --name my-sub \
  --no-inspect \
  --interval 21600 \
  --exclude-filter "(?i)(expire|remaining|باقی)"
```

Import the generated file via **Clash Verge Rev → Profiles → New → Local**.

- In **`provider` / hybrid mode**, `proxy-providers` nodes auto-refresh inside Mihomo every `interval` seconds (or manually via **Proxies → Proxy Providers → Update**; the **Profiles** card refresh button does not refresh a Local wrapper). If WireGuard nodes are embedded, refresh them anytime with `clash-profiles update`.
- In **`--mode static`**, all nodes (VLESS, Shadowsocks, WireGuard, DNS) are written statically and refreshed with `clash-profiles update`.

### Supported Protocols

| Protocol | `create --mode provider` (default) | `create --mode static` |
|---|---|---|
| `ss://` (incl. Shadowsocks-2022) | Auto-updated via `proxy-providers` | Converted to `proxies:` |
| `vless://`, `vmess://`, `trojan://`, `hysteria2://`, `tuic://` | Auto-updated via `proxy-providers` | `vless://` converted (`vmess`/`trojan` kept as comments) |
| `wireguard://` / `wg://` | Embedded as static `proxies:` *(opt out with `--no-wireguard`; refreshed by `clash-profiles update`)* | Converted to `proxies:` (keys, PSK, IP/IPv6, MTU, keepalive, reserved, DNS) |
| `dns://` | Ignored (uses default `fake-ip` DNS block) | Mapped into `dns.nameserver` |
| `ovpn://` | Ignored | Kept as comments at bottom |

### Profile Discovery & Statuses

`list` and `update` read `profiles.yaml` from the platform default Clash Verge Rev app data directory:

- **macOS:** `~/Library/Application Support/io.github.clash-verge-rev.clash-verge-rev/profiles.yaml`
- **Linux:** `~/.local/share/io.github.clash-verge-rev.clash-verge-rev/profiles.yaml` (or `$XDG_DATA_HOME/io.github.clash-verge-rev.clash-verge-rev/profiles.yaml` if `XDG_DATA_HOME` is set)

Only items with `type: local` or `type: remote` are listed. Enhancement items (`merge`, `script`, `rules`, `proxies`, `groups`) are ignored.

| Status | Meaning |
|---|---|
| `refreshable (v2ray subscription)` | Local profile has `# Generated from: <URL>` in its header |
| `refreshable (remote URL)` | Remote profile has a subscription URL in `profiles.yaml` |
| `refreshable (hybrid proxy-provider WireGuard)` | Local profile has an HTTP `proxy-providers` entry **and** static `type: wireguard` proxies; `update` refreshes only the WireGuard entries while preserving `proxy-providers` |
| `skipped (proxy-providers auto-update)` | Pure `proxy-providers` profile with no embedded WireGuard nodes; Mihomo refreshes it internally |
| `skipped (no source URL found)` | Manual local profile with no refresh source |

### Validation and Backups

Before replacing any profile, `update` runs:

```bash
verge-mihomo -t -d <clash-verge-app-dir> -f <temporary-profile.yaml>
```

On macOS, the script auto-detects the bundled core inside `/Applications/Clash Verge.app/Contents/MacOS/` (or `~/Applications/Clash Verge.app/Contents/MacOS/`, falling back to `PATH` and Homebrew) and respects `clash_core` from `verge.yaml` (`verge-mihomo` / `verge-mihomo-alpha`).

If validation fails, the original file is left untouched. Backups are stored in:

```text
~/.config/clash-verge-profile-updater/backups/<uid>.yaml.<timestamp>.bak
```

### `create` Options & Environment Variables

| Option | Default | Description |
|---|---|---|
| `url` | prompted if TTY | Subscription URL (`http://` or `https://`) |
| `-n`, `--name` | from `profile-title` or host | Provider key and default filename slug |
| `-o`, `--output` | `./<name>.yaml` | Output path, or `-` for stdout |
| `-f`, `--force` | off | Overwrite an existing output file |
| `--mode` | `provider` | `provider` (hybrid `proxy-providers` + optional WireGuard) or `static` (full conversion) |
| `--interval` | server header or `43200` | Provider refresh interval in seconds |
| `--health-check-url` | `https://www.gstatic.com/generate_204` | Health-check and `Auto` url-test URL |
| `--health-check-interval` | `300` | Health-check interval in seconds |
| `--filter` | unset | Mihomo regex to keep only matching node names |
| `--exclude-filter` | `(?i)(باقی\|حجم\|انقضا\|remaining\|expire\|traffic)` | Mihomo regex to hide banner/quota entries |
| `--no-exclude-filter` | off | Omit `exclude-filter` from generated provider YAML |
| `--no-udp` | off | Omit `override.udp: true` |
| `--no-wireguard` | off | Skip embedding `wireguard://` / `wg://` entries in provider mode |
| `--user-agent` | unset | Custom `User-Agent` header for fetching and for Mihomo's provider |
| `--no-inspect` | off | Skip pre-fetching URL (offline generation; `provider` mode only) |
| `--no-validate` | off | Skip `verge-mihomo -t` syntax validation |
| `--verify-live` | off | Boot a temporary Mihomo core to verify live provider & WireGuard node parsing |

| Variable | Default | Purpose |
|---|---|---|
| `CLASH_VERGE_DIR` | **macOS:** `~/Library/Application Support/io.github.clash-verge-rev.clash-verge-rev`<br>**Linux:** `~/.local/share/io.github.clash-verge-rev.clash-verge-rev` (or `$XDG_DATA_HOME/...`) | Clash Verge app data directory |
| `CLASH_PROFILE_BACKUP_DIR` | `~/.config/clash-verge-profile-updater/backups` | Backup output directory |
| `CLASH_VERGE_CORE` | auto-detected | Explicit path to `verge-mihomo` / `mihomo` core |

### Exit Codes

- `0` — success
- `1` — one or more updates failed, or no refreshable profiles were selected
- `2` — invalid arguments, selection, or configuration error

---

## clash-ai-bench

A cross-platform (**macOS + Linux**) Python CLI for benchmarking **cold-start TLS handshake latency**, **warm keep-alive TTFB**, and **reachability** against **Antigravity** (Google Cloud Code) and **Claude Desktop / Claude Code** endpoints across one or more local proxy ports.

It complements `Script.js`: `AI-Auto` and generated profiles health-check against `https://www.gstatic.com/generate_204`, which can pass even when an AI endpoint experiences high handshake latency, broken keep-alive, or region/IP blocks.

Each probe passes the target URL twice to a single `curl` process so the first request opens a fresh TCP/TLS connection (cold) and the second reuses it over HTTP keep-alive (warm). No OAuth token or API key is required; HTTP `401`/`403`/`404`/`405` confirms the route reached the endpoint.

### Requirements

- Python 3 (3.9+, standard library only — no pip packages required)
- `curl` available on `PATH`

### Installation

```bash
mkdir -p ~/.local/bin
cp clash-ai-bench ~/.local/bin/
chmod +x ~/.local/bin/clash-ai-bench
```

### Usage

```bash
# Auto-detect listening local proxy ports (Clash Verge mixed-port, 7897, 7890, 1080, 10808, 10809)
# and probe default presets (antigravity + core claude)
clash-ai-bench

# Test only Claude Desktop / Claude Code core endpoints (5 runs per route)
clash-ai-bench -t claude --runs 5

# Test the extended Claude Desktop endpoint set
clash-ai-bench -t claude-full -p "Clash=http://127.0.0.1:7897"

# Test only Antigravity endpoints across explicit proxy routes
clash-ai-bench -t antigravity \
  -p "SOCKS 1080=socks5h://127.0.0.1:1080" \
  -p "SOCKS 10808=socks5h://127.0.0.1:10808"

# Probe custom URL(s) and include the unproxied system/TUN route
clash-ai-bench -u https://api.anthropic.com/v1/messages --include-system

# Save or append aggregated medians to CSV (e.g., via cron)
clash-ai-bench --runs 5 --csv results.csv
clash-ai-bench --runs 5 --csv results.csv --append

# Emit machine-readable JSON to stdout
clash-ai-bench -t claude --json

# List built-in target presets and URLs
clash-ai-bench --list-targets
```

### Target Presets

| Preset | Endpoints |
|---|---|
| `antigravity` | `daily-cloudcode-pa.googleapis.com/v1internal:fetchAvailableModels`, `cloudcode-pa.googleapis.com/v1internal:fetchAvailableModels` |
| `claude` | `api.anthropic.com/v1/models`, `claude.ai/`, `platform.claude.com/` |
| `claude-full` | All `claude` endpoints plus `downloads.claude.ai/`, `assets-proxy.anthropic.com/`, `mcp-proxy.anthropic.com/`, `bridge.claudeusercontent.com/` |
| `all` *(default)* | `antigravity` + `claude` |

### Notes & Caveats

- **Cloudflare challenges (`403 (CF)`):** `claude.ai` sits behind Cloudflare, so plain `curl` often receives HTTP `403` with `cf-mitigated: challenge` even on working proxies. `clash-ai-bench` annotates those responses as `403 (CF)` (`status_note: cf_challenge` in CSV/JSON) to distinguish them from network errors or non-Cloudflare rejections. On `api.anthropic.com`, `401`/`405` confirms clean reachability, while `403` often signals a region/IP block.
- **SOCKS5 DNS leaks:** Always prefer `socks5h://` over `socks5://` so DNS resolves on the proxy side instead of leaking locally. `clash-ai-bench` warns on `stderr` if `socks5://` is passed.
- **Unproxied route (`--include-system` / `--include-direct`):** Disabled by default. When Clash Verge TUN mode is active, an unproxied `curl` is not truly direct—because it does not match the AI process rules in `Script.js`, it routes through `MATCH,PROXY`. When TUN mode is off, unproxied probes contact the AI hosts directly from your local interface.
- **Proxy credentials:** Passwords in proxy URLs (`scheme://user:pass@host:port`) are masked as `***` in console notes, CSV, and JSON output.

### Output Columns

| Column | Meaning |
|---|---|
| `Route` | Friendly route label (auto-detected or from `--proxy`) |
| `Service` | Preset service (`antigravity`, `claude`, or `custom`) |
| `Host` | Target hostname (and port, for non-default custom URLs) |
| `HTTP` | Modal cold HTTP status code, annotated with `(CF)` for Cloudflare challenges, `(ok/total)` on partial failures, or `ERR(<code>)` when all runs fail |
| `ColdTLS` | Median cumulative ms for DNS + proxy tunnel + TCP + TLS handshake (`-` for plain `http://` URLs) |
| `ColdTTFB` | Median cumulative ms from request start to first byte (cold) |
| `WarmTTFB` | Median ms to first byte on the second keep-alive request |
| `Reused` | `yes` if all warm requests reused the connection (`num_connects == 0`), `no` if none did, `ok/total` if mixed, or `-` if no warm request succeeded |

### Options & Environment Variables

| Option | Default | Description |
|---|---|---|
| `-t`, `--target` | `all` *(unless `--url` is set)* | Target preset(s): `all`, `antigravity`, `claude`, `claude-full` (repeatable or comma-separated) |
| `-u`, `--url` | unset | Custom `http://` or `https://` URL to probe (repeatable) |
| `-p`, `--proxy` | auto-detected | Proxy route `[LABEL=]URL`, `system`, or `direct` (repeatable) |
| `--include-system`, `--include-direct` | off | Also probe without explicit proxy flags (`--noproxy '*'`) |
| `-r`, `--runs` | `3` | Cold+warm probe pairs per route/target |
| `--timeout` | `15` | Per-`curl`-invocation max duration in seconds |
| `--csv` | unset | Write aggregated rows to a CSV file |
| `--append` | off | Append to `--csv` (writes header only when the file is new or empty) |
| `--json` | off | Print aggregated results as JSON to `stdout` |
| `--list-targets` | off | Print built-in presets and exit |
| `-q`, `--quiet` | off | Suppress progress output on `stderr` |

| Variable | Default | Purpose |
|---|---|---|
| `CLASH_AI_BENCH_PROXIES` | unset | Comma-separated default proxy route specs when `-p`/`--proxy` is not passed |
| `CLASH_VERGE_DIR` | platform default | Clash Verge app data directory used to detect `mixed-port` (`clash-verge.yaml` / `config.yaml` / `verge.yaml`) |

### Exit Codes

- `0` — every route/target pair received at least one HTTP response
- `1` — one or more route/target pairs failed all runs
- `2` — invalid arguments, missing `curl`, or no proxy route detected
