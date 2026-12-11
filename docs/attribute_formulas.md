# TAGAZE 屬性與衍生戰鬥數值計算公式 (Attribute Formulas Specification)

本文件紀錄 TAGAZE 7 大基礎屬性（STR, AGI, VIT, INT, DEX, LUK, SPR）轉換為衍生戰鬥數值的精確算式。

## 設計哲學
1. **高相依性 (High Inter-dependency)**：任何衍生數值均由 2 至 3 個基礎屬性共同驅動，避免單一屬性邊際效應過高。
2. **拮抗與邊際效應 (Antagonism & Balancing)**：全平均型 Build 雖總等級高，但因指數級經驗值成本與跨屬性係數互相平抑，使其戰力與專精型 Build（如完迴坦、快詠法師）維持動態平衡。

---

## 衍生屬性算式一覽

| 衍生數值 | 符號 | 算式與參數說明 | 驅動屬性 |
|---|---|---|---|
| **最大生命值** | Max HP | `100 + (VIT * 14) + (STR * 4) + (SPR * 2)` | VIT, STR, SPR |
| **最大魔力值** | Max MP | `50 + (INT * 12) + (SPR * 8) + (DEX * 2)` | INT, SPR, DEX |
| **物理攻擊力** | Physical ATK | `(STR * 2.2) + (DEX * 0.8) + (AGI * 0.3)` | STR, DEX, AGI |
| **魔法攻擊力** | Magic ATK | `(INT * 2.8) + (SPR * 0.6) + (DEX * 0.3)` | INT, SPR, DEX |
| **物理防禦力** | Physical DEF | `(VIT * 1.6) + (STR * 0.5) + (SPR * 0.3)` | VIT, STR, SPR |
| **魔法防禦力** | Magic DEF | `(SPR * 1.8) + (INT * 0.6) + (VIT * 0.3)` | SPR, INT, VIT |
| **命中率** | Hit Rate | `(DEX * 1.8) + (LUK * 0.6) + (AGI * 0.3)` | DEX, LUK, AGI |
| **普通迴避率** | Evasion Rate | `(AGI * 1.6) + (DEX * 0.4) + (LUK * 0.3)` | AGI, DEX, LUK |
| **完全迴避率** | Perfect Evasion | `(LUK * 0.4) + (AGI * 0.2) + (DEX * 0.1)` | LUK, AGI, DEX |
| **暴擊率** | Crit Rate | `(LUK * 0.5) + (DEX * 0.3) + (AGI * 0.2)` | LUK, DEX, AGI |
| **暴擊傷害加成** | Crit DMG Bonus | `(LUK * 0.4) + (STR * 0.2)` | LUK, STR |
| **技能/詠唱速度** | Cast/Action Speed | `(DEX * 1.4) + (AGI * 0.9) + (INT * 0.3)` | DEX, AGI, INT |
| **負重上限** | Weight Capacity | `500 + (STR * 45) + (VIT * 15)` | STR, VIT |

---

## 經驗值灌注屬性成本算式 (EXP Investment Cost)

屬性從等級 $N$ 提升至 $N+1$ 所需的經驗值算式：

$$\text{EXP Cost}(N) = \lfloor 100 \times 1.15^{(N - 5)} \rfloor$$

- 人物總等級 $\text{Level} = 1 + \sum (\text{當前屬性} - \text{初始屬性})$
