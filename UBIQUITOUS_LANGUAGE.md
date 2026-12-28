# Ubiquitous Language

Domain terminology glossary for the **TAGAZE (塔珈澤)** project.

## Core World & Narrative

| Term | Definition | Aliases to avoid |
| --- | --- | --- |
| **TAGAZE** | Project and continent name derived from Tavern + Gazette + Target | Tagaze Continent, 塔珈澤 |
| **Ank'alos (安迦羅)** | The Holy City acting as the primary starter hub and guild tavern location | 聖都, Holy City |
| **Stir (斯提爾)** | Former Allied Kingdom whose royal survivors are covertly controlled; protagonist's amnesia stems from memory potions, not bloodline | 斯提爾聯合王國, Resistance |
| **Awakening (甦醒)** | Chapter 1 epilogue faction choice (converging narrative, differing in perspective only) unlocking the Stir underground forum or Guild counter-intel path | Unbrainwashing, 覺醒 |
| **Stir Token (斯提爾密碼)** | Account-bound permission token granting access to the underground forum section | Secret code, 密碼 |

## Party & Mission Engine

| Term | Definition | Aliases to avoid |
| --- | --- | --- |
| **Party Leader (隊長)** | Adventurer initiating a mission, allocating job roles, with 2 voting credits | Host, Room owner |
| **Party Member (隊員)** | Adventurer joining a party mission, with 1 voting credit | Participant, Teammate |
| **Job Role (崗位)** | Specialized mission position (Vanguard, Guerrilla, Center, Support, Rearguard) with distinct action scopes | Duty, Position, 職責 |
| **Tick** | 15-minute server simulation interval executing the 5-step Pool token resolution pipeline | Turn, Cycle, 時間點 |
| **Mission Log (任務日誌)** | Generated template-based text history describing events and tag calculations during a mission | Battle log, Combat log |
| **Snapshot (角色快照)** | Frozen state of a character exported upon mission departure, allowing concurrent solo play | Duplicate, Clone |
| **Token Pool (階段動態池)** | The card/token manipulation space holding Environment, Entity, and Settlement tokens | Battle grid, Card deck |
| **Settlement Tokens (七大結算標記)** | Contribution markers: Vigilance (警醒), Greed (貪婪), Endurance (忍耐), Might (強勢), Diligence (勤勞), Harvest (豐收), Mercy (慈愛) | Scores, Points |

## Build & Progression

| Term | Definition | Aliases to avoid |
| --- | --- | --- |
| **Gambit (戰術配置)** | Rule-based AI condition-action list (if/then) automating skill usage and token interactions during ticks | AI script, Auto-battle config |
| **7 Attributes (7大屬性)** | Character stat suite: STR, AGI, VIT, INT, DEX, LUK, SPR | Stats, 數值 |
| **Attribute Investment Leveling (經驗值灌注屬性升級)** | Spending EXP directly to purchase attribute points, where character level equals total attribute points gained | Level up, 升級 |
| **Proficiency (熟練度)** | Pandora-style skill usage accumulation: increments upon successful skill execution during ticks | Mastery, Exp |
| **Pureblood Human (純血人類)** | Base race variant specialized in SPR with +1% all-skill proficiency bonus | Human, 普通人 |

## Economy & Social

| Term | Definition | Aliases to avoid |
| --- | --- | --- |
| **Ank'alos Silver (安迦羅銀幣)** | Primary closed in-game currency used for NPC trades and mechanisms (daily mail limit 1000) | Gold, Coins, 銀幣 |
| **Reputation (聲望 / 論壇幣)** | Non-tradable community point earned via missions, used for forum activities and clan pools | Forum points, 貢獻值 |
| **Ancient Ank'alos Gold (古安迦羅金幣)** | Premium currency bought with fiat for cosmetics and utility items | Diamonds, Gems, 課金幣 |
| **Tavern Hub (冒險者酒館)** | Social space transitioning from text channels (Phase 1) to 2D graphical space (Phase 2) | Chatroom, Town |
| **Guild Board / Forum (公會告示板 / 冒險者論壇)** | Asynchronous community board for recruitment, trade posts, guides, and UGC task voting | BBS, Message board |

## Relationships

- A **Party Leader** manages a party of up to 8 **Party Members** assigned to specific **Job Roles**.
- Each **Tick** evaluates **Job Role** checks, updates the **Mission Log**, and may trigger an async voting event.
- Accrued EXP is directly spent on **7 Attributes**, where each stat point increases the character level by 1 under **Attribute Investment Leveling**.
- **Ank'alos Silver** can be traded between players up to 1000/day via mail, while **Reputation** is non-tradable and earned only via missions.

## Example Dialogue

> **Dev:** "If a **Party Member** triggers a **QTE** while offline, does the mission pause?"
> **Domain Expert:** "No. The **Tick** proceeds automatically every 15 minutes. The **QTE** is purely optional and non-synchronous — completing it only awards +15-30% **Proficiency** to that specific player's **Gambit** skill."
> **Dev:** "And how does the **Snapshot** work when they want to play solo main story?"
> **Domain Expert:** "When a party departs, a **Snapshot** of the character is frozen for the mission. The player can freely use their live character to advance solo story without waiting."

## Flagged Ambiguities

- "Level" was originally referenced as a traditional character level — clarified to **Attribute Investment Leveling** (升等機制為以經驗值灌注屬性換取屬性提升，等級為屬性提升總數).
- "Code" in Chapter 2 was clarified from a shared text password to an account-bound **Stir Token** for automatic secret forum access.
