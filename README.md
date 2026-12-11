# rikkova.fi — Väinö Rikkonen, Infrastructure & Network Architect

Source for [rikkova.fi](https://rikkova.fi), the professional portfolio of Väinö Rikkonen: infrastructure and network architect in Helsinki, Finland. 8+ years across hyperscale operations (Google), enterprise datacenter transformation (CGI), and cyber defense (Accenture).

## What the site covers

- **Network architecture** — BGP, OSPF, VXLAN-EVPN, MPLS, DWDM inter-DC transport, IPv4/IPv6 dual-stack, hybrid cloud connectivity (AWS Direct Connect, Azure ExpressRoute)
- **Platform & compute** — Nutanix HCI design and migration, datacenter decommissioning and consolidation, capacity planning
- **Automation & Zero Trust** — Ansible/Python infrastructure as code, SASE/Zero Trust access architecture
- **Emergency access** — [Emergency remote access for network operations](https://rikkova.fi/work/emergency-remote-access.html): PA-415-5G firewalls, dual-provider 5G, FortiAuthenticator MFA, client certificates, and traceable emergency use
- **Observability** — TIG-stack telemetry, BGP monitoring via BMP (RFC 7854), NetFlow at the internet edge
- **AI & infrastructure** — hyperscale AI compute operations (Google), LLM-assisted network engineering with RAG over SOPs (in development)
- **Case studies** — [Datacenter decommissioning & consolidation (20+ racks)](https://rikkova.fi/work/datacenter-migration.html), [VXLAN-EVPN fabric migration](https://rikkova.fi/work/vxlan-evpn-migration.html), [SASE/Zero Trust migration for ~4,000 users](https://rikkova.fi/work/sase-zero-trust-migration.html), [Network automation framework (100+ devices)](https://rikkova.fi/work/network-automation-framework.html), [Nutanix HCI migration planning (1,000+ VMs in scope)](https://rikkova.fi/work/nutanix-hci-migration.html)

## Stack

Static site: HTML, CSS (custom design tokens, fluid type), and vanilla JS with native dialog navigation and optional IntersectionObserver entrance motion. Deployed on Cloudflare (Wrangler). No framework, no build step.

## Local preview

Run `python3 -m http.server 8765 --bind 127.0.0.1` from the repository root, then open `http://localhost:8765`. No build step is required.

The site opens in dark mode on a first visit and remembers an explicit theme choice. Content and navigation remain available without JavaScript. Cloudflare is configured to serve `404.html` for unmatched paths; the basic Python server uses its own fallback.

## Structure

```
index.html          Single-page portfolio
404.html            Branded not-found page
work/               Case study pages (6)
css/style.css       Design tokens + all styles
js/main.js          Theme toggle, mobile nav, scroll reveal
robots.txt          Crawl config
sitemap.xml         Index of pages
.well-known/        security.txt (RFC 9116)
.assetsignore       Excludes non-site files from the deployed asset set
wrangler.jsonc      Cloudflare Workers deploy config
```

## Contact

- [rikkova.fi](https://rikkova.fi)
- [linkedin.com/in/rikkova](https://www.linkedin.com/in/rikkova)
- [vaino.rikkonen@gmail.com](mailto:vaino.rikkonen@gmail.com)
