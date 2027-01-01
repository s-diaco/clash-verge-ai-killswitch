// Define main function (script entry)
// Global Clash Verge Rev Extend Script (cross-platform: macOS + Linux/Ubuntu)
// Features: Per-app AI kill switch (TUN mode) + direct routing for custom sites & Iranian domains/IPs/ASNs
// Target apps: Claude Code CLI, Claude Desktop, Grok Build / Cursor (+ cursor-agent), Grok Bot, Antigravity (+ agy CLI)

function main(config, profileName) {
  if (!config || typeof config !== "object") {
    return config;
  }

  // 1. Force strict process path matching so Mihomo reliably identifies CLI & Electron helpers
  config["find-process-mode"] = "strict";

  // 2. Harden TUN defaults while preserving the `enable` flag controlled by the Clash Verge UI
  const existingTun = (config.tun && typeof config.tun === "object") ? config.tun : {};
  config.tun = Object.assign({}, existingTun, {
    stack: existingTun.stack || "gvisor",
    "auto-route": true,
    "strict-route": true,
    "auto-detect-interface": true,
    "dns-hijack": ["any:53", "tcp://any:53"],
  });

  // 3. Ensure leak-free fake-ip DNS for TUN mode (and direct-nameserver for DIRECT traffic resilience)
  if (!config.dns || typeof config.dns !== "object" || config.dns.enable !== true) {
    config.dns = {
      enable: true,
      "enhanced-mode": "fake-ip",
      "fake-ip-range": "198.18.0.1/16",
      "default-nameserver": ["1.1.1.1", "8.8.8.8"],
      nameserver: [
        "https://1.1.1.1/dns-query",
        "https://8.8.8.8/dns-query",
      ],
      "proxy-server-nameserver": ["1.1.1.1", "8.8.8.8"],
      "direct-nameserver": ["1.1.1.1", "8.8.8.8"],
    };
  } else {
    if (!config.dns["enhanced-mode"]) {
      config.dns["enhanced-mode"] = "fake-ip";
    }
    if (
      !Array.isArray(config.dns["direct-nameserver"]) ||
      config.dns["direct-nameserver"].length === 0
    ) {
      config.dns["direct-nameserver"] = ["1.1.1.1", "8.8.8.8"];
    }
  }

  // 4. Collect all valid outbound proxy names and proxy-provider names (never include DIRECT/REJECT)
  const rawProxies = Array.isArray(config.proxies) ? config.proxies : [];
  // Sanitize dummy banner proxies whose `server` is a date (e.g. '1405-10-12'),
  // which Clash Verge re-serializes unquoted and Mihomo rejects as time.Time.
  const dateLikeServerRe = /^\d{4}-\d{1,2}-\d{1,2}(?:[T\s].*)?$/;
  for (const p of rawProxies) {
    if (p && typeof p.server === "string" && dateLikeServerRe.test(p.server.trim())) {
      p.server = "127.0.0.1";
    }
  }
  const seenProxies = new Set();
  const proxyNames = [];
  for (const p of rawProxies) {
    if (
      p &&
      typeof p.name === "string" &&
      p.name.length > 0 &&
      p.name !== "DIRECT" &&
      p.name !== "REJECT" &&
      typeof p.server === "string" &&
      p.server.length > 0 &&
      p.server !== "127.0.0.1" &&
      !(p.server === "1.1.1.1" && Number(p.port) === 50070) &&
      !seenProxies.has(p.name)
    ) {
      seenProxies.add(p.name);
      proxyNames.push(p.name);
    }
  }

  const rawProviders =
    config["proxy-providers"] && typeof config["proxy-providers"] === "object"
      ? config["proxy-providers"]
      : {};
  const providerNames = Object.keys(rawProviders);

  // 5. Prepend leak-proof AI-Auto & AI-Tunnel proxy groups (idempotent)
  const existingGroups = Array.isArray(config["proxy-groups"])
    ? config["proxy-groups"].filter((g) => g && g.name !== "AI-Tunnel" && g.name !== "AI-Auto")
    : [];

  const aiGroups = [];
  if (proxyNames.length > 0 || providerNames.length > 0) {
    const aiAuto = {
      name: "AI-Auto",
      type: "fallback",
      url: "https://www.gstatic.com/generate_204",
      interval: 120,
    };
    if (proxyNames.length > 0) {
      aiAuto.proxies = proxyNames.slice();
    }
    if (providerNames.length > 0) {
      aiAuto.use = providerNames.slice();
    }

    const aiTunnel = {
      name: "AI-Tunnel",
      type: "select",
      proxies: ["AI-Auto", ...proxyNames, "REJECT"],
    };
    if (providerNames.length > 0) {
      aiTunnel.use = providerNames.slice();
    }

    aiGroups.push(aiTunnel, aiAuto);
  } else {
    // Fail closed when no proxies or providers exist
    aiGroups.push({
      name: "AI-Tunnel",
      type: "select",
      proxies: ["REJECT"],
    });
  }

  config["proxy-groups"] = [...aiGroups, ...existingGroups];

  // 6. Register Iranian text-format rule providers (Chocolate4U/Iran-clash-rules)
  const existingRuleProviders =
    config["rule-providers"] && typeof config["rule-providers"] === "object"
      ? config["rule-providers"]
      : {};

  config["rule-providers"] = Object.assign({}, existingRuleProviders, {
    ir: {
      type: "http",
      format: "text",
      behavior: "domain",
      url: "https://raw.githubusercontent.com/Chocolate4U/Iran-clash-rules/release/ir.txt",
      path: "./ruleset/ir.txt",
      interval: 86400,
    },
    ircidr: {
      type: "http",
      format: "text",
      behavior: "ipcidr",
      url: "https://raw.githubusercontent.com/Chocolate4U/Iran-clash-rules/release/ircidr.txt",
      path: "./ruleset/ircidr.txt",
      interval: 86400,
    },
    irasn: {
      type: "http",
      format: "text",
      behavior: "classical",
      url: "https://raw.githubusercontent.com/Chocolate4U/Iran-clash-rules/release/irasn.txt",
      path: "./ruleset/irasn.txt",
      interval: 86400,
    },
  });

  // 7. Prepend managed rules in strict priority order (idempotent)
  // Custom sites routed DIRECT (each entry matches the domain and all subdomains)
  const directDomains = [
    "chess.com",
    "chesscomfiles.com",
  ];

  const managedRules = [
    // Keep loopback working for local IPC / MCP / Ollama
    "IP-CIDR,127.0.0.0/8,DIRECT,no-resolve",
    "IP-CIDR6,::1/128,DIRECT,no-resolve",
    // Force target AI apps & helpers exclusively through AI-Tunnel (macOS + Ubuntu/Linux, always BEFORE DIRECT rules)
    "PROCESS-PATH-REGEX,^/(Users|home)/[^/]+/\\.local/share/claude/,AI-Tunnel",
    "PROCESS-NAME,claude,AI-Tunnel",
    "PROCESS-PATH-REGEX,(^/Applications/Claude\\.app/|^/(opt|usr/share|usr/lib)/[Cc]laude(-desktop)?/|^/(Users|home)/[^/]+/\\.local/share/[Cc]laude-desktop/|^/tmp/\\.mount_[Cc]laude[^/]*/),AI-Tunnel",
    "PROCESS-PATH-REGEX,(^/Applications/Cursor\\.app/|^/(opt|usr/share|usr/lib)/[Cc]ursor/|^/(Users|home)/[^/]+/\\.local/(share/[Cc]ursor(-agent)?/|bin/cursor-agent$)|^/tmp/\\.mount_[Cc]ursor[^/]*/),AI-Tunnel",
    "PROCESS-NAME,cursor-agent,AI-Tunnel",
    "PROCESS-PATH-REGEX,(^/Applications/Grok Bot\\.app/|^/(opt|usr/share|usr/lib)/[Gg]rok[-_ ]?[Bb]ot/|^/(Users|home)/[^/]+/(\\.local/share/[Gg]rok[-_ ]?[Bb]ot/|Applications/[Gg]rok[-_ ]?[Bb]ot)|^/tmp/\\.mount_[Gg]rok[^/]*/|^/tmp/\\.mount_[^/]+/.*[Gg]rok),AI-Tunnel",
    "PROCESS-PATH-REGEX,(^/Applications/Antigravity\\.app/|^/(opt|usr/share|usr/lib)/[Aa]ntigravity/|^/(Users|home)/[^/]+/\\.local/(share/[Aa]ntigravity/|bin/([Aa]ntigravity|agy)$)|^/tmp/\\.mount_[Aa]ntigravity[^/]*/),AI-Tunnel",
    "PROCESS-NAME,agy,AI-Tunnel",
    // Direct routing for custom sites (before IP/ASN rule sets to avoid extra DNS lookups)
    ...directDomains.map((domain) => `DOMAIN-SUFFIX,${domain},DIRECT`),
    // Direct routing for Iranian domains, IPs, and ASNs
    "RULE-SET,ir,DIRECT",
    "RULE-SET,ircidr,DIRECT",
    "RULE-SET,irasn,DIRECT",
  ];
  const managedSet = new Set(managedRules);

  const existingRules = Array.isArray(config.rules)
    ? config.rules.filter((r) => !managedSet.has(r))
    : [];

  config.rules = [...managedRules, ...existingRules];

  // Safety net: ensure unmatched traffic goes to PROXY if no MATCH rule exists
  const hasMatchRule = config.rules.some(
    (r) => typeof r === "string" && r.startsWith("MATCH,")
  );
  const hasProxyGroup = config["proxy-groups"].some(
    (g) => g && g.name === "PROXY"
  );
  if (!hasMatchRule && hasProxyGroup) {
    config.rules.push("MATCH,PROXY");
  }

  return config;
}
