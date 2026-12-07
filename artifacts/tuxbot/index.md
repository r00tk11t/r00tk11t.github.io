---
layout: research-site
title: TuxBot DFIR Artifacts
permalink: /artifacts/tuxbot/
---
<div class="article-page prose" markdown="1">
# TuxBot DFIR artifacts

[Research article](/research/tuxbot-v3-evolution/)

- [Reference matcher](matcher.mjs), [synthetic fixtures](fixtures.json), [test results](results.json)
- [Sigma service rule](tuxbot-service.yml)
- [Suricata historical IOC rules](tuxbot.rules)
- [KQL network hunt](tuxbot.kql)

Save the matcher and fixtures together and run `node matcher.mjs`. All ten synthetic tests passed. Native detection-engine execution and real-world false-positive rates have not been validated. The rules are experimental. Historical network indicators and sample metadata are sourced from [Unit 42](https://unit42.paloaltonetworks.com/tuxbot-v3-evolution-iot-botnet/). No malware binaries are distributed.

</div>
