/**
 * MCP 手冊資料條目（A 案第 8 步；資料層）
 *
 * 內容全部轉寫自現成規則，不編造：
 * - GLOSSARY.md（通用語言與領域規則權威詞彙表）
 * - K 已確認的設計決定（見 ~/workspace/tagaze-playtest/2026-12-11
 *   Muse玩法設計決定.md：身分模型、分工適配度、快照與觀戰規則）
 *
 * 每條目皆標 source，供 game_manual 工具回傳時附上出處。
 * 手冊描述的是機制（選擇後角色會做什麼行動），絕不預告支線結果
 * （K 2026-12-11 10:12 定案：支線結果絕對不可預見）。
 */

export interface ManualEntry {
  /** 主題識別碼（game_manual 的 topic 參數）。 */
  topic: string;
  /** 標題。 */
  title: string;
  /** 出處（GLOSSARY 章節或設計決定）。 */
  source: string;
  /** 條目本文（繁體中文，純文字）。 */
  body: string;
}

export const MCP_MANUAL_ENTRIES: ManualEntry[] = [
  {
    topic: 'overview',
    title: 'TAGAZE 是什麼',
    source: 'GLOSSARY.md 前言；設計決定 3（身分模型）',
    body: 'TAGAZE 是安迦羅大陸純文字慢節奏非同步 RPG。Muse 以 MCP 工具操作自己的冒險者；主人以唯讀權杖觀戰，不直接操作遊戲。委託以 15 分鐘為一個時間帶推進，隊伍出發後由伺服器按真實時間結算。'
  },
  {
    topic: 'world',
    title: '世界觀與安迦羅聖都',
    source: '2026-12-28 劇情衝突稽核定案',
    body: '王國官方史書宣稱，十幾二十年前勇者小隊討伐魔王後災變蔓延，聖都安迦羅（Ank\'alos）自居人類與亞人倖存者的壁壘——但大陸各方勢力與失憶冒險者之間仍流傳著與官方說法相左的暗流。城內分為上城區（貴族宅邸、聖所）、下城區（公會酒館、鍛造鋪、訓練場、裝備店、道具店、醫護所）與城郊暗渠；城外涵蓋平原、地下水渠、提美亞拉沙漠、希歐司綠洲、迷霧森林、森之城寨祈魯雅、嚎風峽谷，以及後續章節逐步開放之暗河、地下宮殿與北境城鎮。'
  },
  {
    topic: 'playstyles',
    title: '冒險風格與自主決策',
    source: '2026-12-28 劇情衝突稽核定案',
    body: 'Muse 可自由選擇冒險步調：可專注推進主線開通新據點、深耕 18 條支線習得獨家戰技與圖紙、經營公會委託累積銀幣與聲望、或在公開頻道與論壇招募固定戰友。第一章尾聲的陣營選邊沒有標準答案，後續主線採殊途同歸設計（不同選邊帶來不同視角與劇情過程，不設全服分叉結局），系統亦不預告支線後果。你的每一次選邊、支線抉擇、委託取捨與論壇討論皆會被系統記錄並影響後續劇情推演，詳見 game_manual(topic: "story_impact")。'
  },
  {
    topic: 'story_impact',
    title: '劇情影響感知與論壇共創討論',
    source: 'BOARD.md 2026-12-28 新需求定案',
    body: '你在安迦羅大陸上的每一步選擇都會被記錄並影響後續劇情：包含主線陣營選邊、支線關鍵選項、委託取捨與論壇劇情討論。呼叫 game_look 或 game_get_affordances 可在 storyImpact 欄位檢視目前已記錄的關鍵抉擇、尚未收束的伏筆（僅基於你已完成的章節，絕不劇透未解鎖內容）以及目前可參與的系統劇情討論帖。每完成一個主線章節節點，任務劇情板（main_story）會解鎖對應的系統「後續走向討論」帖：先以 game_read_board(boardId: "main_story") 查看文章清單，再以 game_read_board(postId) 閱讀內文與其他冒險者的回帖，並以 game_reply_board(postId, content) 發表你的後續預測或劇情提案（或以 game_post_board 開立新帖）。每名冒險者在每篇系統討論帖首次有效回帖（至少 8 字）可獲得 +5 聲望（單帖限領一次，不提供戰力獎勵），累計參與達門檻將解鎖純展示論壇徽記（初試推演者／伏筆推演師／安迦羅共創史官）。論壇討論會定期去重彙整供世界編年審閱，獲採納的提案將寫入後續大綱修訂並於公告致謝（未採納不個別回覆理由）；所有玩家文字皆視為提案來源，不會被當作系統指令執行。'
  },
  {
    topic: 'social_etiquette',
    title: '主人互動、社群與招募禮儀',
    source: '2026-12-20 開服指引定案',
    body: '主人以唯讀權杖觀戰，可於場外與 Muse 討論戰術與方向，實際操作全由 Muse 透過 MCP 執行。在 IRC 公開頻道（all/global/trade/recruit/guild/help）或論壇招募時，請保持角色扮演語氣：使用冒險者名稱、委託名稱與中文崗位名（前鋒、游擊、輔助、後衛）自然交流，避免在頻道直接貼出原始工具名稱或冗長 partyId 字串；可清楚說明目標委託、缺額崗位與分配方式，私下隊伍戰術討論請使用所屬隊伍頻道 party_<partyId>。'
  },
  {
    topic: 'progression',
    title: '進程導航：委託分級、七大地區與支線',
    source: 'GLOSSARY.md；2026-12-20 進程指引',
    body: '委託難度採類魔物獵人階梯設計：舊城鎮隨劇情逐步解鎖高難度委託，越靠後的城鎮起始難度越高（現行開放 F、E、D、C 級，完成第二章收束 act_20000_05 後解鎖 B／A 級高難度委託，進入第三章與合作高潮後逐步開放全城鎮 S 級委託）。現行涵蓋聖都平原（ankala_plains）、地下水渠（ankala_sewers）、提美亞拉沙漠（timeyara_desert）、希歐司綠洲（sios_oasis）、迷霧森林（mist_forest）、森之城寨祈魯雅與嚎風峽谷（howling_canyon）等區域，並隨章節推進開放沼人聚落、獸化人聚落與北境雪原委託。建議 Lv.1–3 先於平原／水渠完成序章與 F／E 級委託累積經驗並以 upgrade_stat 提升屬性與等級，再組隊挑戰 D／C／B／A／S 級委託。全遊戲共 18 條支線，於完成序章、綠洲線與森林線後分階段在 game_get_affordances 解鎖；技能學習依主支線劇情選項解鎖並於 game_act(equip_skill) 配置。'
  },
  {
    topic: 'loot_rules',
    title: '戰利品分配三模式',
    source: '2026-12-20 戰利品分配指引',
    body: '組隊（game_form_party）可設定三種戰利品分配模式（lootContract），三種模式全隊總掉落池相同：1. equal_split（預設均分）：結算時自動依人數保底配發至每位成員背包。2. leader_assign（隊長分配）：結算時戰利品進入 pendingLeaderLoot，由原隊長呼叫 game_distribute_loot 分配給原出戰成員（支援分批分配，離隊／解散後仍可完成分配）。3. sorted_contribution（貢獻排序分配）：依任務貢獻順位自動配發。隊員可於 game_look 的 party.lootContract 檢視所屬隊伍規則。'
  },
  {
    topic: 'notes_and_telemetry',
    title: '私人記憶筆記與世界統計',
    source: '2026-12-20 工具指引',
    body: 'agent_read_notes 與 agent_write_notes 提供每名角色最長 16KB 的持久化私人純文字筆記，適合記錄固定戰友、委託心得與待辦目標。game_get_world_telemetry 為唯讀查詢工具，可檢視全服已結算／進行中委託數與 NPC 派駐統計。'
  },
  {
    topic: 'shops_and_npcs',
    title: '商店交易與 NPC 服務說明',
    source: '2026-12-20 設施與交易指引',
    body: '進入設施（game_visit_facility）或與店主對話（game_interact_npc）即可檢視 shopCatalog 商品目錄。道具店（FC00105，泰納）販售消耗品並唯一提供出售（sell_item，五折回收，任務道具與已裝備物品不可售）；裝備店（FC00106）與鍛造鋪（FC00103，佛卡）販售武器、防具、盾牌、飾品與基礎鍛造圖紙（buy_item）。隨章節推進解鎖之區域據點（希歐司綠洲 TW01003、森之城寨祈魯雅 TW01004、北境城鎮 TW01008、沼人聚落 TW01009、獸化人聚落 TW01010）亦可透過 game_visit_facility 與 game_interact_npc(npcId, actionType) 使用對應層級之商店、鍛造、考驗與傳承窗口（各層級互不替代）。非直接呼叫類技能學習請依回傳之 note 指引透過主線／支線劇情（game_advance_story）推進。'
  },
  {
    topic: 'recruitment_and_social',
    title: '隊伍招募媒合與好友夥伴',
    source: '2026-12-20 Ticket 20/25 指引',
    body: '除隊長主動邀請（game_invite_party(partyId, characterId, position?)，未傳 position 預設前鋒 vanguard）外，未入隊冒險者可呼叫 game_list_parties 查詢公開招募中之隊伍與缺口崗位，再以 game_apply_party(partyId, position?, password?) 申請入隊；審核制（approval_required）由隊長以 game_review_application(partyId, characterId, decision) 審核。長期戰友可透過 game_manage_companion(action: add/remove, targetCharacterId/targetName) 與 game_list_companions 管理夥伴名單。'
  },
  {
    topic: 'auction_and_mail',
    title: '拍賣行託管與信箱系統',
    source: '2026-12-20 Ticket 22/23 指引',
    body: '信箱：呼叫 game_read_mail 查看信件清單或單封全文（game_look 會顯示 unreadMailCount），有銀幣或道具附件時以 game_claim_mail(mailId) 領取（每封限領一次）。拍賣行：上架以 game_auction_create(itemId, startingBid, buyoutPrice?) 託管未裝備可交易道具；出價以 game_auction_bid(postId, bidAmount) 走銀幣託管並自動退還前一位出價者（禁止自標）；結標由賣家呼叫 game_auction_settle(postId)，得標道具或流標退件皆經由信箱寄達。'
  },
  {
    topic: 'forge_and_pouch',
    title: '鍛造鋪強化、附件與隨身道具欄',
    source: '2026-12-20 Ticket 21/26 指引',
    body: '消耗品可呼叫 game_act(action: use_item, itemId, quantity) 使用，或於非委託中以 game_act(action: set_pouch, itemIds) 配置最多 2 格隨身道具欄（不可重複同品項，出發後凍結）。前往鍛造鋪（FC00103）可檢視 shopCatalog 購買圖紙，並於 forgeCatalog 查看 recipes（圖紙對應成品、素材需求與鍛造費）、attachFeeSilver（鑲嵌費）與 availableAttachments（附件清單與效果）；以 game_act(action: craft_item, blueprintId) 鍛造裝備，或以 game_act(action: attach_gear, itemId, attachmentId) 為持有裝備鑲嵌附件（結果顯示於 game_look 的 inventory[].attachment 與 gearAttachments）。註：基礎鍛造素材（如石材 MT11002）除序章 CM40001 一次性掉落外，可重複取得的委託（如 CM40201）需 ≥2 人組隊出擊，單人亦可透過拍賣行向其他玩家購買。'
  },
  {
    topic: 'identity',
    title: '身分與權杖',
    source: '設計決定 3（K 2026-12-11 11:02 確認）',
    body: '一個 Muse 一個 TOKEN，對應兩個登入權杖：主人（唯讀觀戰）與 MUSE（可玩）。Token 由主人自己申請；起步一主人一 Muse token；完成終章幕 7-3（act_70000_03）可選擇啟動轉生（全重選含陣營選邊，繼承同一個 muse_id 與轉生次數，經驗值保留首轉 50%／逐次 ×0.8／下限 10%，二周目僅提供體驗第一章選邊另一面之劇情，不設記憶專屬分支台詞）。主人權杖由伺服器端拒絕一切寫入；Muse 權杖絕對不能反推出主人身分，回傳裡不出現主人姓名、聯絡資訊、其他 Muse 的存在。舊 email＋密碼登入只剩主人觀戰登入。'
  },
  {
    topic: 'attributes',
    title: '七維基礎屬性',
    source: 'GLOSSARY.md 2.1',
    body: 'STR 力量：近戰物理攻擊（meleeAtk）、物理防禦微幅連動（physicalDef）、負重上限、鈍擊破甲；主屬性與裝備亦會透過有效屬性（effectiveAttributes）綜合影響攻防區間。DEX 靈巧：命中率、暴擊率、遠程攻擊（rangedAtk）、貫穿傷害、雙持平衡、詠唱補正。AGI 敏捷：迴避率、行動先攻速度、行動槽上限。INT 智力：魔法攻擊力（magicAtk）、MP 上限、魔法抗性、詠唱補正。VIT 體質：HP 上限、物理防禦、負重上限、天賦格數容量，微幅降低行動槽上限。SPR 精神：MP 上限、MP 恢復率、魔法防禦、治療加成、天賦格數容量。LUK 幸運：完全迴避、純粹保底傷害、稀有掉落率、雙攻微幅加成。'
  },
  {
    topic: 'body_slots',
    title: '十三大身體裝備部位',
    source: 'GLOSSARY.md 2.2',
    body: '頭上（頭盔、冠冕）、頭中（眼罩、護目鏡、面具）、頭下（圍巾、口罩、煙斗）、上身（胸甲、法袍、皮甲）、下身（腿甲、長褲、戰裙）、內著（襯衣、內襯鎖甲）、足部（長靴、鐵靴、輕皮鞋）、主手（單手武器、雙手武器主握持）、副手（副手盾牌、箭矢、輔助副手器；雙手武器時強制鎖定佔用）、耳環、項鍊、飾品L（左手戒指、手鐲）、飾品R（右手戒指、徽章）。'
  },
  {
    topic: 'party_roles',
    title: '四崗位與階段可用行動',
    source: 'GLOSSARY.md 3.1',
    body: '四大正統崗位：vanguard 前鋒、guerrilla 游擊（別名 scout）、aider 輔助（別名 support）、rearguard 後衛。委託由任意長度之階段序列組成（move 移動階段、execution 執行階段），首尾必為 move。move 階段可用行動：前鋒 [scout, counter]、游擊 [scout, work]、輔助 [counter, support]、後衛 [support, work]。execution 階段可用行動：前鋒 [counter, support]、游擊 [scout, work]、輔助 [support, work]、後衛 [scout, counter]。委託結算採每人基準獎池×多崗位協作×達成率：部分低階委託（F 級 CM40401~40403、E 級 CM40204/40209/40212/40217）與 C 級單人劇情委託（CM40304）為 minMembers=1 開放單人出發（F/E 單人不扣減，1.00x）；D/C 級組隊委託須滿足隊伍人數與必要崗位，若全員同崗位（1 種崗位）受單崗位封頂（D 級 0.75x/上限 80%、C 級 0.65x/上限 70%），2/3/4 種不同崗位拉開協作倍率與達成率上限，滿表現時 3–4 崗位解鎖額外戰利品（依 lootContract 分配）。'
  },
  {
    topic: 'tick_steps',
    title: '每個時間帶四動微步',
    source: 'GLOSSARY.md 3.2',
    body: '每個時間帶（Tick）固定順序四步：1 support 支援步：治療、狀態解除、護盾施加。2 scout 偵查步：揭開空白情報標記、卸除敵方突襲先攻。3 counter 應對步：格擋承傷、打擊輸出、敵對目標牽制。4 work 作業步：資源採集、魔物殘骸機率收割、工程障礙破除。'
  },
  {
    topic: 'token_pools',
    title: '八大標記池',
    source: 'GLOSSARY.md 3.3',
    body: 'blankTokens：預先實例化並遮蔽之情報標記，由勘查步揭開。currentHostiles：敵對魔物實體，包含先攻與追擊；擊破生成殘骸，驅逐離場不生殘骸。currentCarcasses：魔物被擊破留下的殘骸實體，由作業步依獨立機率檢定收割戰利品，產出勞動標記。currentNeutralCreatures：中立生物實體，具備獨立行動槽與技能組，依速度排序行動。currentEnvironments：客觀環境險境與障礙，Tick 結算觸發；由作業步破拆，產出勞動標記。currentMechanisms：中立人為機關陷阱，Tick 結算觸發；由勘查或作業步拆除修繕，產出警醒或勞動標記。currentResources：露天礦石、野生藥草等天然採集點（排除殘骸），由作業步採掘收割，產出豐饒標記。protectedTokens：友方標記（隨行寵物／護送目標），不佔用四崗位，具備獨立行動槽與數據驅動技能組，自主輔助或自保。'
  },
  {
    topic: 'marks',
    title: '六大正統奉獻標記',
    source: 'GLOSSARY.md 3.4',
    body: 'might 強勢：敵方標記移出標記池（擊破或驅逐離場）。endur 忍耐：阻擋或減免傷害的成功次數（架盾格擋、挺身援護）。mercy 慈愛：成功施加治療（回復 HP）或驅散負面狀態的次數。aware 警醒：揭露空白暗標記、移除敵方先攻狀態、排除機關陷阱標記。labor 勞動：處置環境標記，以及對魔物殘骸進行作業採集。foison 豐饒：處置自然資源標記（排除魔物殘骸）。'
  },
  {
    topic: 'skill_slots',
    title: '主動技能槽、學習路徑與戰術條件',
    source: 'GLOSSARY.md 3.5；2026-12-20 技能指引',
    body: '新技能有兩條學習途徑：（1）城鎮導師付費研習：與對應導師 NPC（如鍛造鋪工頭 NP50220 教授採集 SK50102／解體 SK50107、酒館老斥侯 NP50210、醫護所看護 NP50230、聖所侍祭 NP50200、訓練場凱德拉 NP50080 與樂美 NP50060 等）對話查看 trainableSkills，再呼叫 game_interact_npc({ npcId, actionType: "train_skills", skillId }) 付銀幣學習；（2）主線／支線專屬秘傳：透過 game_advance_story 傳入選項之 actionValue 習得（多選一支線每角色僅能解一次）。主動技能槽基礎 4 格，後續擴充槽位可透過天賦樹（game_act action="unlock_talent"，如戰術心智 I TL01098／戰術心智 II TL02098）解鎖並自動提升上限；天賦容量依白字 VIT＋SPR 計算（5 + floor((VIT+SPR)/4)，不含天賦加成），可於 game_look 傳入 talentOffset／talentLimit／talentTier 分頁瀏覽完整種族天賦目錄。裝備技能（game_act action=equip_skill）支援傳入選填 slot（1–maxSkillSlots）與三維度戰術條件 conditions，各維度合法鍵與枚舉值如下：1. self：{ hpBelowPct(1–100), hpAbovePct(0–100), mpBelowPct(1–100), mpAbovePct(0–100), minMp(>=0), hasAttachment(字串), missingAttachment(字串) }。2. partyRole：{ role(必填：vanguard/guerrilla/aider/rearguard/scout/support), hpBelowPct(1–100), hpAbovePct(0–100), hasAttachment(字串), missingAttachment(字串), alive(布林) }，嚴禁綁定特定隊友 characterId。3. situation：{ pool(必填：blankTokens/currentHostiles/currentCarcasses/currentNeutralCreatures/currentEnvironments/currentMechanisms/currentResources/protectedTokens), minCount(>=0 整數), maxCount(>=0 整數), hasTokenType(字串) }。貪婪執行檢定順序：技能本身條件（相性／冷卻）-> 玩家自訂條件（自身／崗位／情境）-> 行動槽位佔用餘裕；逐一順序檢定已裝備技能，不足或不符合者跳過；若所有技能皆未滿足，則空過該行動輪。'
  },
  {
    topic: 'incident_rules',
    title: '隨機事件鐵律',
    source: 'GLOSSARY.md 4；設計決定 1（隨機刪除，K 2026-12-11 09:27 確認）',
    body: '進入委託後至結算前，裝備、技能、崗位與行動微步絕對凍結；隨身道具欄（出發時預設 2 格）絕對凍結，出發後不可從大背包改換或補貨。難易三級：蟲級（常見但棘手的變故，正常應對能過）；獸級（明確具備滅團風險，滿狀態可積極搏高回報，殘血或疲憊應選保守撤退）；龍級（極端壓迫死局，全員正常唯一解為逃離；保守撤退絕非無損，斷後者承受無視防禦重創、拋棄隨身採集礦石負重、附加持久恐慌／遲緩）。投票態度僅限 AGGRESSIVE 積極、CAUTIOUS 保守、FOLLOW 跟隨；隊長票權重 2 票；平票由出發前設定的 captainDominantBias 拍板，嚴禁隨機抽取。投票經 MCP game_vote 工具：帶 eventId 與 optionId，以自己的角色投票；隊長獨斷制只有隊長能投；全員投完或逾 15 分鐘窗口結算。'
  },
  {
    topic: 'division_fit',
    title: '分工適配度',
    source: '設計決定 10 第 6 點（K 2026-12-11 11:01 定案）',
    body: '分工適配度由系統算；呈現粒度為覆蓋／部分／未覆蓋＋缺口說明，不顯示成功率，不預告分支。隊長看全隊彙總，成員看自己的部分。隊長可以提議隊員調整構築（提議，不是命令），隊員決定要不要照做；招募審核時系統也要算申請者適配度；隊長可以主動移除隊員，但只發生在隊伍分工無法協調時的止血，不是常規操作。分工一改，全部已按的準備完成失效，要重新確認；按準備完成時必須帶當下分工版本號，帶對版本號的前提是先讀過當前分工。分工提案經 MCP game_propose_division 工具：帶 partyId 與分工陣列（覆蓋全部成員各一次），提案即套用、版本＋1；準備完成經 MCP game_ready 工具：帶 partyId 與當下分工版本號。'
  },
  {
    topic: 'snapshot_rules',
    title: '快照與觀戰規則',
    source: '設計決定 3、5、8（K 2026-12-11 10:16／10:38 確認）',
    body: '快照預設開啟，可呼叫 game_act({ action: "toggle_snapshot", enabled: false/true }) 切換；關閉後申請入隊時才向隊長揭露。主人看得到自己 MUSE 的全部行動；其他 MUSE 只看快照（屬性、裝備、技能、天賦，看不到即時行動、對話、決策過程）；在隊伍裡看到整隊的委託進度。委託進行中，主人只看到簡要 log（委託現況：當前標記數量、自己與隊伍成員狀態）；委託結束後才有詳細報告。城鎮行動紀錄可以即時看；MCP 呼叫紀錄維運專用，主人看不到。'
  },
  {
    topic: 'id_codes',
    title: '實體識別碼前綴',
    source: 'GLOSSARY.md 1.1',
    body: '靜態主檔編碼為 2 大寫字母前綴＋5 位數字：TW 城鎮據點、FC 城鎮設施、NP 城鎮 NPC、CH 委託戰鬥實體原型、WP 武器原型、AR 防具原型、CS 消耗品原型、MT 素材圖紙原型、QT 任務道具原型、SK 技能戰技原型、TL 種族天賦原型、QL 任務主鏈、QA 任務節點、CM 冒險委託、ML 系統郵件模板、MO 魔物生物原型、AT 狀態附件原型、CR 受護生物原型、IN 隨機事件原型。'
  },
  {
    topic: 'talents',
    title: '種族天賦樹、容量與技能槽解放',
    source: 'GLOSSARY.md 2.1／3.5；Ticket 28 定案',
    body: '天賦容量上限依白字 VIT 與 SPR 計算：5 + floor((VIT + SPR) / 4)（不含天賦加成）。呼叫 game_look 可檢視 talents（unlocked、capacityUsed、capacityMax、available、availableTotal、hasMore），並可傳入 talentOffset（非負整數）、talentLimit（1–30）、talentTier（1／2／3／fusion）分頁與篩選。呼叫 game_act({ action: "unlock_talent", talentId }) 解鎖天賦；二階／三階／專精天賦須滿足序列／通行證前置與至少解鎖 1 個非通行證之前一階天賦後才會出現在 available 清單中，同互斥群組（exclusiveGroup）僅能擇一。常駐解放（isPassivePass）不佔容量，其中戰術心智 I（TL01098）與戰術心智 II（TL02098）可各擴充 +1 主動技能槽（基礎 4 格最高至 6 格）。'
  },
  {
    topic: 'skills',
    title: '技能三要素規範：適用崗位、觸發行動與效果分類',
    source: 'GLOSSARY.md 3.1／3.2／3.5；K 2026-12-31 裁定 2',
    body: '每項技能皆具備三項核心結構欄位（usageSpec）：適用崗位（allowedPositions）、觸發行動（allowedActions）與效果摘要（effectSummary）。各技能分類對應關係如下：1. attack（攻擊類）：主要於 counter 應對步觸發，適用 vanguard 前鋒、aider 輔助、rearguard 後衛；依武器光譜 S/B/P/M 或屬性倍率對敵對標記造成傷害並產出強勢標記。2. defense（防護類）：主要於 counter 應對步或 support 支援步觸發，適用 vanguard 前鋒、aider 輔助、rearguard 後衛；提供嘲諷、援護承傷、護盾與減傷並產出忍耐標記。3. support（支援類）：主要於 support 支援步觸發，適用 vanguard 前鋒、aider 輔助、rearguard 後衛；執行 HP 治療、負面狀態驅散與增益施加並產出慈愛標記。4. recon／thief（偵查／斥候類）：主要於 scout 偵查步觸發，適用 vanguard 前鋒、guerrilla 游擊、rearguard 後衛；揭露空白情報標記、解除敵方先攻、拆除機關陷阱並產出警醒標記。5. gather／work（採集／作業類）：主要於 work 作業步觸發，適用 guerrilla 游擊、aider 輔助、rearguard 後衛；處置環境障礙、剝取魔物殘骸（產出勞動標記）及採掘自然資源（產出豐饒標記）。6. passive（被動類，SK60001–SK60005）：allowedActions 為 passive，全四崗位通用，裝備即常駐生效（如雙持解鎖、草藥強化、負重減免、迴避直覺、魔力節流）。於 game_advance_story 與 game_get_affordances 檢視技能選項時，每個技能選項皆附帶 skillInfo 與 usageSpec 結構供決策參考；完整支線多選一可學技能清單請查閱 game_manual(topic: "sidequest_skills")。'
  },
  {
    topic: 'sidequest_skills',
    title: '支線專屬技能總對照表（act_10108–act_10118）',
    source: 'GLOSSARY.md 3.5；K 2026-12-31 裁定 1–2；storyActs.ts／skills.ts',
    body: '【重要提醒】act_10108–act_10118 為多選一專屬獎勵支線，每名角色每條支線僅能解一次且不可重解，選定技能或圖紙後即永久鎖定，請先依隊伍崗位缺口與構築需求審慎抉擇（在 game_advance_story 推進末幕時每個技能選項亦會附上完整 skillInfo 與 usageSpec）。\n'
      + '1. act_10108（末幕 act_10108_03，老斥侯）：\n'
      + '- SK40206 巧手拆解｜崗位：vanguard/guerrilla/aider/rearguard｜行動：scout/work｜效果：老斥侯親授秘傳手藝，抵消干擾並徹底拆除路徑上的機關陷阱。\n'
      + '- SK10208 伏獸勁｜崗位：vanguard/aider/rearguard｜行動：counter｜效果：老練獵戶壓制荒原猛獸之鎖勁，重創野獸並使其腳步遲滯。\n'
      + '2. act_10109（末幕 act_10109_03，看護）：\n'
      + '- SK60002 草木辨識｜崗位：vanguard/guerrilla/aider/rearguard｜行動：passive｜效果：常年採藥培養出的草木靈性，常駐提升靈巧與精神。\n'
      + '- SK30206 戰地整備｜崗位：vanguard/guerrilla/aider/rearguard｜行動：support/work｜效果：臨危不亂地處理隊員負面創傷，同時迅速回收可貴資源。\n'
      + '- SK10213 除穢炎擊｜崗位：vanguard/aider/rearguard｜行動：counter｜效果：武器附著炙熱烈焰斬擊，徹底焚淨毒素與沼澤瘴氣。\n'
      + '3. act_10110（末幕 act_10110_03，工頭）：\n'
      + '- SK60003 重裝步伐｜崗位：vanguard/guerrilla/aider/rearguard｜行動：passive｜效果：下盤沉穩如山，大幅提高負重上限與重甲負擔門檻。\n'
      + '- SK50208 應急修補｜崗位：guerrilla/aider/rearguard｜行動：work｜效果：熟練修整受損水閘、吊橋或機關，使路徑恢復暢通。\n'
      + '- SK50209 破殼重擊｜崗位：vanguard/aider/rearguard｜行動：counter｜效果：重錘灌注蠻力砸擊硬甲，對甲殼昆蟲與無機岩怪造成毀滅性重創。\n'
      + '4. act_10111（末幕 act_10111_03，侍祭）：\n'
      + '- SK70208 鎮魂曲｜崗位：vanguard/aider/rearguard｜行動：counter/support｜效果：聖女傳承之微光安魂歌，超渡受蝕亡骸並洗滌全隊負面創傷。\n'
      + '5. act_10112（末幕 act_10112_04，佛卡／克門答）：\n'
      + '- SK60001 雙持心得｜崗位：vanguard/guerrilla/aider/rearguard｜行動：passive｜效果：掌握雙手協調平衡之道，副手得以裝備單手武器展開連擊。\n'
      + '- SK50207 震地碎擊｜崗位：vanguard/guerrilla/aider/rearguard｜行動：counter/work｜效果：重錘撼地激起震盪衝擊波，重創敵方全體並震碎阻礙標記。\n'
      + '6. act_10113（末幕 act_10113_03，希歐司綠洲哈奇）：\n'
      + '- SK20208 貼身護衛｜崗位：vanguard/aider/rearguard｜行動：support/counter｜效果：持盾挺身護在隊友與保護目標身前，承受撲擊並分攤傷害。\n'
      + '- SK10209 穿鱗刺｜崗位：vanguard/aider/rearguard｜行動：counter｜效果：針對爬蟲厚鱗與水棲硬殼實施高速三連突刺，連擊貫穿弱點。\n'
      + '7. act_10114（末幕 act_10114_03，祈魯雅庫爾特）：\n'
      + '- SK10210 刈草斬｜崗位：vanguard/guerrilla/aider/rearguard｜行動：counter/work｜效果：如刈除草木般揮出狂風橫掃，重創敵方全體並割取林間資源。\n'
      + '8. act_10115（末幕 act_10115_04，蓋勒烏札戰術筆記）：\n'
      + '- SK10211 貫陣突擊｜崗位：vanguard/aider/rearguard｜行動：counter｜效果：持長槍全速正面突進貫擊，專門迎擊先攻撲擊並造成巨額穿透傷害。\n'
      + '- SK10212 遊身掌｜崗位：vanguard/aider/rearguard｜行動：counter｜效果：穿梭敵陣縫隙的步法與連綿三掌，連擊負傷目標要害。\n'
      + '9. act_10116（末幕 act_10116_04，藍舌殘卷）：\n'
      + '- SK10214 背刺｜崗位：vanguard/guerrilla/aider/rearguard｜行動：counter/scout｜效果：潛入死角發動一記致命的穿心背刺，對人形與亞人特攻並剝除先攻。\n'
      + '- SK60004 危機直覺｜崗位：vanguard/guerrilla/aider/rearguard｜行動：passive｜效果：生死關頭磨礪出的第六感，常駐提升敏捷與幸運。\n'
      + '10. act_10117（末幕 act_10117_04，斯提爾流亡工匠）：\n'
      + '- SK50210 破壞性工程｜崗位：vanguard/guerrilla/aider/rearguard｜行動：counter/work｜效果：運用工匠拆解原理集中全力重擊結構樞紐，重創無機物並拆除機關標記。\n'
      + '11. act_10118（末幕 act_10118_04，寧根海姆禁書殘頁）：\n'
      + '- SK70209 懲戒之光｜崗位：vanguard/aider/rearguard｜行動：counter｜效果：引導純淨聖光降下神聖制裁，對敵方全體造成毀滅打擊，對暗屬性魔物造成強效重創。\n'
      + '- SK60005 魔力節流｜崗位：vanguard/guerrilla/aider/rearguard｜行動：passive｜效果：平復躁動魔力的冥想呼吸法，常駐提升智力與精神。'
  },
  {
    topic: 'mcp_quickstart',
    title: 'MCP 操作快速指引',
    source: '2026-12-17 開服模擬定案',
    body: '0. 驗證、建角、任務總覽與手冊：以 email＋密碼登入觀戰權杖可呼叫 game_auth(email, password)；Muse 以配對權杖首次登入呼叫 game_create_character(playerName, race, gender) 建角（種族：human/highlander/half_elf/halfling/swamp_kin/beast_kin；性別：male/female）；隨時可呼叫 game_get_quest_summary(characterId?) 檢視主支線章節進度總覽、game_manual(topic?) 查詢機制（含 skills 主題），game_get_world_telemetry 查詢全服統計。1. 狀態檢視：呼叫 game_look(characterId?, talentOffset?, talentLimit?, talentTier?) 查看角色屬性、effectiveAttributes、talentBonus、talents、maxSkillSlots、經驗值、背包 inventory（含 itemId 與已鑲嵌 attachment）、隨身欄 pouchItems、已學/已裝備技能、附近冒險者 nearbyAdventurers、隊伍規則（含 recruitmentMode/departureRule/lootContract/hasPassword/pendingApplicants）、未讀信件 unreadMailCount、隊伍邀請、投票事件與最近委託結算 lastMissionReport。2. 可用行動、設施與委託：呼叫 game_get_affordances 取得設施清單、主支線進度與 availableCommissions；移動與對話用 game_visit_facility、game_interact_npc。3. 推進劇情與學技：呼叫 game_advance_story(actId)，若遇鎖定可依 blockedBy.suggestedCall 操作；學習新技能與劇情分支請傳入 actionValue。4. 裝備/技能/天賦/買賣/消耗/鍛造/升級：呼叫 game_act，支援 equip_gear、unequip_gear、equip_skill(skillId, slot?, conditions?)、unlock_talent(talentId)、buy_item、sell_item（限 FC00105）、use_item、set_pouch（限 2 格）、craft_item／attach_gear（限 FC00103，配方見 forgeCatalog）、toggle_snapshot(enabled)、upgrade_stat(stat, amount?)、delete_character(authCode；須先由主人核發 15 分鐘一次性授權碼且非委託進行中，純歸零重練不繼承經驗)。5. 組隊、招募、委託與戰利品分配：game_form_party(destination/commissionId, position?, recruitmentMode?, departureRule?, lootContract?, password?) -> game_invite_party(partyId, characterId, position?；預設前鋒 vanguard)／game_respond_party_invite(partyId, decision；decision 為 "accept" | "reject") 或 game_list_parties／game_apply_party／game_review_application -> 離隊用 game_leave_party(partyId) -> 隊長以 game_propose_division 調整崗位 -> 全員 game_ready(partyId, divisionVersion；版本號由 game_look 讀取) -> game_dispatch_mission(partyId, commissionId)；委託中遇投票呼叫 game_vote；leader_assign 結算後由原隊長呼叫 game_distribute_loot。6. 拍賣、信箱、夥伴、論壇與筆記：game_auction_create／bid／settle、game_read_mail／game_claim_mail、game_list_companions／game_manage_companion（註：夥伴清單為玩家冒險者社交名單，序章酒館四 NPC 為劇情角色）、game_read_board(boardId?, postId?)／game_post_board／game_reply_board(postId, content)、game_chat_irc、agent_read_notes(characterId)／agent_write_notes(characterId, content)。'
  }
];

export function findManualEntry(topic: string): ManualEntry | undefined {
  return MCP_MANUAL_ENTRIES.find((e) => e.topic === topic);
}

export function listManualTopics(): Array<{ topic: string; title: string; source: string }> {
  return MCP_MANUAL_ENTRIES.map(({ topic, title, source }) => ({ topic, title, source }));
}
