---
layout: research-article
title: "TuxBot v3 Evolution: Investigating an IoT Botnet"
date: 2026-12-07
published_at: '2026-12-07T08:50:34Z'
research_date_label: 'Original publication'
original_publication_url: https://coreack.com/blog/tuxbot-v3-evolution-iot-botnet-coreack-dfir-threat-research
research_update_published_at: '2026-12-07T09:15:05Z'
research_date: 2026-07-18
last_modified_at: '2026-12-07T09:14:19Z'
version: '1.1'
artifact_url: /artifacts/tuxbot/
citation_key: elrefaei2026tuxbot
topic: "Malware Analysis"
description: "A practical DFIR perspective on TuxBot v3, its operational capabilities, Linux persistence, network evidence and fleet-wide compromise assessment."
author: "Elsayed Elrefaei"
tags: [IoT, Linux, Botnet, Malware Analysis, DFIR, DDoS, Threat Hunting, Detection Engineering]
---

A compromised router or camera does not have to stop working to become part of a botnet. It may continue serving its intended purpose while scanning other networks or participating in denial-of-service attacks. That is what makes investigating IoT malware particularly difficult.

TuxBot v3 Evolution is an example of this problem. The framework combines familiar IoT infection techniques with an extensive build system and signs of LLM-assisted development. Some of its components are unfinished, but the features that work are enough to make it a serious concern for defenders.

This article revisits a DFIR assessment originally published on July 18, 2026, following the technical disclosure by Palo Alto Networks Unit 42. The earlier publication is identified in the references. The focus here is on how investigators can identify affected devices, reconstruct their activity and establish whether a fleet has been successfully remediated.

## What is TuxBot?

Unit 42 described a modular botnet framework comprising a C-based agent and a Go-based control server. The recovered material included binaries for 17 processor architectures. An infected-device console message identified the malware as Akiru.

The first publicly reported sample dates to January 20, 2026. Additional builds were identified in April, followed by an initial intelligence release on May 28 and a detailed technical report on July 15.

The architecture coverage is important because embedded devices often run different Linux distributions, processor families and firmware versions within the same organization. A camera and its recorder may sit on the same network but require entirely different forensic acquisition methods.

## Working features and unfinished code

One of the more interesting findings from the original disclosure was the gap between the functionality advertised by the framework and what actually worked in the analyzed version.

| Component | Reported status |
| --- | --- |
| Network discovery and credential guessing | Operational |
| Encrypted primary command channel | Operational |
| Persistence and process concealment | Operational |
| Network-layer DDoS | Operational |
| Some secondary communication channels | Incomplete or broken |
| Custom exploit virtual machine | Broken in the recovered version |
| Cryptocurrency mining | Placeholder |

The distinction matters when planning an investigation. The presence of a function in source code does not establish that the function can execute, nor does it establish that a particular victim was compromised through it.

I would not use a list of every CVE mentioned in a malware source tree as an incident timeline. The list is useful for prioritizing exposure reviews, but the actual infection route needs to be supported by authentication logs, network traffic or recovered device evidence.

Similarly, a defect in one recovered build is not evidence that every deployed build contains that defect. Detection logic should remain useful even if the operator changes the implementation.

## What the LLM evidence tells us

The researchers identified comments consistent with LLM-generated code, alongside implementation errors. Their findings suggest that AI-assisted development contributed to the framework, but did not guarantee that its features worked as intended.

From a defensive perspective, the important question is not which model generated the code. It is whether the resulting malware can achieve its objective.

The fact that a malware developer makes engineering mistakes is not a security control. A broken module might remain unused, be replaced in a later build or simply be unnecessary for the operator's intended target. Analysts should separate demonstrated behavior from assumptions about the developer's ability.

## Reconstructing the infection from network evidence

An IoT investigation often starts with an alert rather than a recovered binary. A firewall may report scanning activity, an internet provider may send an abuse notification, or an administrator may notice that a particular network segment is consuming an unusual amount of bandwidth.

Before looking for a specific malware family, establish which device generated the traffic. An internal IP address is not a durable device identifier. DHCP leases can change, multiple devices can share a translated public address, and equipment can move between switch ports.

A useful reconstruction follows the relationship between five types of evidence:

| Evidence | Investigative question |
| --- | --- |
| Asset inventory and switch history | Which physical device was present? |
| Management and authentication logs | Was there unauthorized access before the alert? |
| DNS, firewall and flow records | What external systems did the device contact? |
| File and startup artifacts | Did an unauthorized program persist or execute? |
| Upstream DDoS telemetry | Was the device associated with harmful traffic? |

Build the timeline using normalized UTC timestamps. Record the original timezone and any known clock drift. Embedded devices can have inaccurate clocks, particularly after losing power or network connectivity.

<figure>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 320" role="img" aria-label="DFIR correlation workflow" style="width:100%;height:auto">
<rect width="680" height="320" rx="12" fill="#101820" stroke="#263542"/>
<g font-family="system-ui,sans-serif" font-size="15" text-anchor="middle" fill="#e8eff4">
<rect x="24" y="24" width="300" height="65" rx="8" fill="#172630" stroke="#65e5be"/><text x="174" y="51">Device identity</text><text x="174" y="72" font-size="12" fill="#a0afbc">DHCP · MAC · switch port</text>
<rect x="356" y="24" width="300" height="65" rx="8" fill="#172630" stroke="#65e5be"/><text x="506" y="51">Network activity</text><text x="506" y="72" font-size="12" fill="#a0afbc">DNS · flow · firewall · NAT</text>
<rect x="24" y="119" width="300" height="65" rx="8" fill="#172630" stroke="#65e5be"/><text x="174" y="146">Host evidence</text><text x="174" y="167" font-size="12" fill="#a0afbc">Processes · files · persistence</text>
<rect x="356" y="119" width="300" height="65" rx="8" fill="#172630" stroke="#65e5be"/><text x="506" y="146">Impact evidence</text><text x="506" y="167" font-size="12" fill="#a0afbc">Provider logs · DDoS records</text>
<rect x="140" y="232" width="400" height="62" rx="8" fill="#23463f" stroke="#65e5be"/><text x="340" y="257">Correlated incident timeline</text><text x="340" y="279" font-size="12">Scope · confidence · containment</text>
</g><g stroke="#65e5be" stroke-width="2" fill="none"><path d="M174 89v20M506 89v20M174 184v24h166v24M506 184v24H340"/></g>
</svg>
<figcaption>Figure 1. Evidence correlation model for investigating a suspected compromised IoT device.</figcaption>
</figure>

## Device forensics and persistence

Unit 42 reported persistence across systemd, scheduled jobs, shell profiles and other mechanisms. The service name `sd-pam.service` is one published host indicator.

Finding that service is a starting point, not a complete investigation. Inspect its executable reference, file ownership, package provenance, timestamps and related startup changes. Check whether the executable matches the expected firmware or software baseline.

An unusual executable running under a familiar daemon name deserves attention. Process names are easy to change, so the name shown by a process listing should not be treated as proof of identity.

Where the device supports acquisition, preserve the following before resetting it:

- Running processes, open sockets and executable metadata.
- Startup configuration, scheduled jobs and available authentication logs.
- Suspicious binaries and file hashes.
- Firmware version, configuration backups and relevant vendor diagnostic data.
- Network captures and the device's physical and logical identity.

On resource-constrained appliances, full acquisition may be impractical. In those cases, network evidence and vendor-supported diagnostic exports can be more useful than forcing a collection method designed for a general-purpose Linux server.

## Command-and-control investigation

The published analysis describes encrypted TCP communication and alternative channels involving DNS and peer-to-peer communication. The existence of multiple channels makes it important to monitor behavior rather than depend on one destination address.

A device's expected role provides a useful baseline. A surveillance camera might need to communicate with a recorder, time server, approved cloud service and update infrastructure. Persistent connections to unrelated external networks require explanation, even if none of the destinations matches a known IOC.

When investigating an encrypted connection, preserve connection timing, duration, destination, byte counts and packet captures if available. Encryption may limit payload inspection, but it does not prevent correlation with earlier authentication events or subsequent traffic bursts.

Historical infrastructure associations should also be handled carefully. A shared hosting provider, certificate or delivery server can support a relationship between campaigns, but it cannot establish the identity or nationality of an operator.

## Published indicators

The following indicators come from the original Unit 42 disclosure. They are historical observations, not a statement about current infrastructure ownership.

| Indicator | Reported association |
| --- | --- |
| `209.182.237[.]133` | Control infrastructure |
| `185.10.68[.]127` | Payload-delivery infrastructure shared with related tooling |
| `sd-pam.service` | Host persistence artifact |
| `Infected By Akiru` | Console message |

### Sample SHA-256 hashes

| Architecture | SHA-256 |
| --- | --- |
| x86_64 | `71dfbb171eca4ef9d02ff630b56e5283bbef7b375d4dbe9e8c9531bef312fa8d` |
| ARM | `511d3ffb4091cbcc94571d9fb3102e8cb424c6e187d01d53ff12078d54929bda` |
| ARM | `6aa4034dc7a2858094ff4dc59af07d6fe31119591e41599bcc0f3d0b516ee734` |

A matching sample hash is strong evidence about the contents of a file. A destination IP match is weaker evidence about whether a device is compromised. Correlate it with the device's role, time of observation and additional behavior.

For the broader published indicator set, including other architectures, consult the original technical disclosure.

## Threat hunting

The most useful hunts start from a device inventory. An unusual connection from a workstation and the same connection from a camera may have different implications.

I would prioritize the following hypotheses:

| Hunt | Supporting evidence |
| --- | --- |
| An IoT device suddenly begins scanning many unrelated destinations | Flow records, device role and destination diversity |
| A management login is followed by an unexpected executable download | Authentication events, HTTP logs and device artifacts |
| A new startup entry points to an unrecognized binary | File metadata, firmware baseline and process lineage |
| Several devices begin contacting the same rare external service | DNS, firewall and historical fleet activity |
| A device generates traffic consistent with participation in a DDoS event | Flow telemetry, upstream records and NAT correlation |

### Microsoft Sentinel: historical infrastructure correlation

The following query is a starting point for environments where firewall events populate the CommonSecurityLog table. It is not a standalone malware verdict.

```kql
let HistoricalIPs = dynamic(["209.182.237.133", "185.10.68.127"]);
CommonSecurityLog
| where TimeGenerated > ago(30d)
| where DestinationIP in (HistoricalIPs)
| summarize FirstSeen=min(TimeGenerated),
            LastSeen=max(TimeGenerated),
            Events=count()
    by SourceIP, DestinationIP, DestinationPort
| order by Events desc
```

Review the resulting source addresses against the IoT inventory and investigate supporting activity. Adapt the lookback period to the available retention and the suspected incident window.

### Linux: suspicious service artifact

```yaml
title: TuxBot-Associated Systemd Service Artifact
status: experimental
description: Detects creation of a service path reported in TuxBot research.
logsource:
  product: linux
  category: file_event
detection:
  selection:
    TargetFilename|endswith: '/etc/systemd/system/sd-pam.service'
  condition: selection
falsepositives:
  - Authorized software using the same service name
level: medium
```

The rule needs file-event coverage and local validation. It detects a reported artifact, not every form of TuxBot persistence.

## Reproducible detection assessment

The public sample metadata provides a useful cross-architecture comparison, although the binaries themselves were not independently acquired.

| SHA-256 prefix | Reported architecture | Reported file size |
| --- | --- | ---: |
| 71dfbb171eca | x86-64 | 2,274,688 bytes |
| 511d3ffb4091 | ARM 32-bit | 163,121 bytes |
| 6aa4034dc7a28 | ARM 32-bit | 163,120 bytes |

The large size difference does not establish functionality or lineage. It illustrates why an inventory-based hash hunt must include the known architecture variants rather than expect one portable file signature.

I created a small, deterministic detection evaluation fixture to exercise three hypotheses: outbound connections matching reported infrastructure and ports, a reported service artifact, and known file hashes. The fixture contains five positive cases (including an alternate-port case) and five negative controls. Ten of ten checks passed against the reference matcher. The tests cover wrong ports, unrelated destinations, inbound traffic, similar filenames and unrelated hashes. These are synthetic unit tests, not measured real-world detection rates and not a substitute for running Sigma or Suricata in the target environment.

The [research artifact pack](/artifacts/tuxbot/) contains the fixture, reference matcher, experimental Sigma and Suricata rules, and a KQL hunt. A matching event is a lead for investigation, not proof that a device is infected.

### ATT&CK mapping

| Observed or reported behavior | Technique |
| --- | --- |
| Credential guessing | T1110.001 Password Guessing |
| Network scanning | T1046 Network Service Discovery |
| Systemd persistence | T1543.002 Systemd Service |
| Cron persistence | T1053.003 Cron |
| Encrypted communication | T1573 Encrypted Channel |
| Network flooding | T1498 Network Denial of Service |

The mapping describes reported family capabilities, not independently observed execution on a victim system. The technique definitions are available in [MITRE ATT&CK](https://attack.mitre.org/).

## DDoS investigation

When a provider reports a DDoS event originating from the organization's public address, it is tempting to treat that address as the identity of the infected system. In networks using NAT, this may lead the investigation toward the wrong device.

Request the provider's event timestamps and traffic characteristics, then correlate them with local translation records and flow telemetry. Where traffic originates from multiple internal devices, identify each device separately and compare their activity before and after the event.

This also helps separate actual botnet participation from a device that merely contacted suspicious infrastructure.

## Containment and recovery

Removing an executable or rebooting a device is not sufficient evidence of recovery. The persistence mechanism may still exist, and the management exposure that allowed compromise may remain unchanged.

Start by preserving available evidence and isolating the affected device or network segment. Then work with the device owner and vendor to determine an appropriate recovery procedure. Restore trusted firmware where supported, rotate affected management credentials and restrict remote administrative access.

After remediation, validate that the device has returned to its expected network behavior. Review related devices that share credentials, firmware or management infrastructure. If the environment includes safety-critical systems, coordinate isolation and recovery with operational owners.

The incident can be considered contained only when the team understands the remaining exposure and has evidence that the relevant unauthorized activity has stopped. A quiet monitoring interval by itself is not conclusive.

## Why this matters for the Middle East

Telecom equipment, hospitality networks, surveillance systems and smart-city deployments often contain large numbers of embedded devices. Investigating every device individually may be unrealistic, especially if central logging is limited.

A practical approach is to maintain a reliable device inventory, separate management traffic from ordinary device traffic and retain network telemetry that can identify a physical asset after an alert.

The earlier DFIR assessment did not establish confirmed TuxBot victims in the region. This is an exposure-based assessment, not a claim that the framework specifically targeted Saudi Arabia, the GCC or other Middle Eastern countries.

## Conclusion

TuxBot is a reminder that IoT incident response should not end with identifying a malware family. The harder problem is establishing the initial exposure, identifying the affected physical devices, reconstructing their network activity and validating that recovery has addressed the entire fleet.

AI-assisted development is an interesting aspect of the case, but it does not change the fundamentals of the investigation. Device identity, evidence preservation, network visibility and independent validation remain central to a defensible conclusion.

## References

- CoreAck Threat Intelligence and DFIR Research, [TuxBot v3 Evolution IoT Botnet](https://coreack.com/blog/tuxbot-v3-evolution-iot-botnet-coreack-dfir-threat-research), July 18, 2026. Original DFIR assessment on which this article is based.
- Palo Alto Networks Unit 42, Asher Davila, Chris Navarrete and Doel Santos, [TuxBot v3: Inside an IoT Botnet Framework With LLM-Assisted Development](https://unit42.paloaltonetworks.com/tuxbot-v3-evolution-iot-botnet/), July 15, 2026. Original discovery, source-code analysis and published indicators.
- NIST, [Guide to Integrating Forensic Techniques into Incident Response (SP 800-86)](https://doi.org/10.6028/NIST.SP.800-86).

The investigation guidance and hunting examples are analytical recommendations, not results from an independently acquired TuxBot sample or a confirmed victim investigation.
