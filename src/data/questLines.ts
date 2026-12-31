/**
 * Canonical Quest Lines Master Data
 * Groups atomic acts into cohesive, continuous storylines.
 */

export interface MasterQuestLine {
  id: string;
  title: string;
  category: 'MAIN' | 'SIDE';
  isRepeatable?: boolean;
  summary: string;
  actIds: string[];
  unlockConditionText?: string;
  completionRewardText?: string;
}

export const SEEDED_QUEST_LINES: MasterQuestLine[] = [
  {
    id: 'QL10000',
    title: '序章：甦醒與冒險者初誓',
    category: 'MAIN',
    summary: '在微光搖曳的聖都下城醫務所醒來，失去記憶的冒險者逐步熟悉城鎮、領回備用裝備、研習技能並參與首次組隊委託。',
    actIds: ['act_10000_00', 'act_10000_01', 'act_10000_02', 'act_10000_03', 'act_10000_04', 'act_10000_05', 'act_10000_06'],
    completionRewardText: '銀幣 +500、經驗值 +100 EXP、聲望 +5、解鎖第一章雙主線'
  },
  {
    id: 'QL10010',
    title: '第一章：綠洲據點推進',
    category: 'MAIN',
    summary: '前往南方希歐司綠洲前哨，調查水文水位偏移與魔物異動。',
    actIds: ['act_10010_01', 'act_10010_02', 'act_10010_03', 'act_10010_04', 'act_10010_05', 'act_10010_06'],
    unlockConditionText: '完成序章酒館殘席（act_10000_06）',
    completionRewardText: '銀幣 +1,200、經驗值 +500 EXP'
  },
  {
    id: 'QL10020',
    title: '第一章：森之城寨調查',
    category: 'MAIN',
    summary: '深入北方森林與森之城寨，尋求古老盟友的魔能印記與林地指引。',
    actIds: ['act_10020_01', 'act_10020_02', 'act_10020_03', 'act_10020_04', 'act_10020_05', 'act_10020_06', 'act_10020_07'],
    unlockConditionText: '完成第一章綠洲據點推進（act_10010_06）',
    completionRewardText: '銀幣 +1,500、經驗值 +600 EXP'
  },
  {
    id: 'QL10030',
    title: '第一章尾聲：墓園悼念與匿名密信',
    category: 'MAIN',
    summary: '雙據點開通後前往墓園悼念，醒來後發現一封匿名密信，面臨第一章的立場抉擇。',
    actIds: ['act_10030_01', 'act_10030_02', 'act_10030_03a', 'act_10030_03b'],
    unlockConditionText: '完成希歐司綠洲與森之城寨祈魯雅雙據點開通，且目前未處於組隊狀態',
    completionRewardText: '依選邊解鎖斯提爾地下線或公會反間諜調查線（通報線含銀幣 50,000、聲望 +10）'
  },
  {
    id: 'QL20000',
    title: '第二章：支援藥水與雙線拼圖',
    category: 'MAIN',
    summary: '選邊後追查支援藥水流向異常、泰納驗藥與老斥侯手法比對、二王子召見與大公主試煉，最終確認藥水出自王國自身並開啟區域擴充。',
    actIds: ['act_20000_01', 'act_20000_02', 'act_20000_03', 'act_20000_04', 'act_20000_05'],
    unlockConditionText: '完成第一章尾聲陣營選邊（act_10030_03a 或 act_10030_03b）',
    completionRewardText: '銀幣 +3,000、經驗值 +1,200 EXP、聲望 +20、解鎖區域擴充與進階委託'
  },
  {
    id: 'QL30000',
    title: '區域擴充（上）：綠洲、森林與獸化人',
    category: 'MAIN',
    summary: '追查希歐司綠洲水稅帳本與上游改道證據促成兩路首次同桌，並深入祈魯雅古祭壇汙染與獸化人聚落降靈術傳承。',
    actIds: ['act_30000_01', 'act_30000_02', 'act_30000_03', 'act_30000_04'],
    unlockConditionText: '完成第二章收束（act_20000_05）',
    completionRewardText: '銀幣 +4,000、經驗值 +1,800 EXP、聲望 +25、開啟地下宮殿與暗河篇前置'
  },
  {
    id: 'QL30010',
    title: '區域擴充（下）：地下宮殿與地下暗河',
    category: 'MAIN',
    summary: '深入沙漠地下宮殿見證至高爐毀損與矮人自動人偶，向沼人聚落討公道並穿越暗河尋獲女巫遺骸，於後殿瓦解假斯提爾公開勢力。',
    actIds: ['act_30000_05', 'act_30000_06', 'act_30000_07', 'act_30000_08'],
    unlockConditionText: '完成區域擴充上篇（act_30000_04）',
    completionRewardText: '銀幣 +5,000、經驗值 +2,400 EXP、聲望 +30、沼人聚落成新據點並開啟北境篇'
  },
  {
    id: 'QL40000',
    title: '北境城鎮：高階魔法學堂與假襲擊高峰',
    category: 'MAIN',
    summary: '踏入高原人北境邊城通過赫爾加考驗，追查匿名汙染清理委託中的女巫痕跡，並於商道假襲擊高峰揭開第三方操弄的端倪。',
    actIds: ['act_40000_01', 'act_40000_02', 'act_40000_03'],
    unlockConditionText: '完成區域擴充下篇（act_30000_08）',
    completionRewardText: '銀幣 +5,500、經驗值 +2,800 EXP、聲望 +35、開啟第三章第三方操弄篇'
  },
  {
    id: 'QL50000',
    title: '第三章：第三方操弄與穆姆的酒',
    category: 'MAIN',
    summary: '自波波米勒小隊斷盾起頭揭穿奪捨二王子殘黨怕和解的滅口行動，由未飲藥的穆姆與佛卡、克門答聯手開啟雙線合作高潮。',
    actIds: ['act_50000_01', 'act_50000_02', 'act_50000_03'],
    unlockConditionText: '完成北境篇（act_40000_03）',
    completionRewardText: '銀幣 +6,000、經驗值 +3,200 EXP、聲望 +40、逐步解鎖 S 級委託池'
  },
  {
    id: 'QL60000',
    title: '合作高潮：決戰之地與新契約秩序',
    category: 'MAIN',
    summary: '瑟琳作證、二王子雙證據合流、真大王子藍舌現身揭開背叛真相，雙方聯手清除殘黨並立下新契約秩序雛形。',
    actIds: ['act_60000_01', 'act_60000_02', 'act_60000_03'],
    unlockConditionText: '完成第三章（act_50000_03）',
    completionRewardText: '銀幣 +8,000、經驗值 +4,000 EXP、聲望 +50、全城鎮 S 級委託池開放'
  },
  {
    id: 'QL70000',
    title: '終章：女巫首領、魔神與女神轉生',
    category: 'MAIN',
    summary: '深入北境接觸女巫一族，直面次元裂縫與平行時空魔神真相，於留守本世或藉女神之力轉生之間做出抉擇。',
    actIds: ['act_70000_01', 'act_70000_02', 'act_70000_03'],
    unlockConditionText: '完成合作高潮（act_60000_03）',
    completionRewardText: '解鎖女神之力轉生系統（保留 50%/×0.8/下限 10% 經驗，二周目可重選陣營另一面）'
  },
  {
    id: 'QL20101',
    title: '常設支線：巴巴利家的項鍊',
    category: 'SIDE',
    summary: '昆比偷竊事件引發的信物追查，向佛卡交付押金借出異國短刀，於暗巷抉擇皮皮幫或騎士團。',
    actIds: ['act_10101_01', 'act_10101_02', 'act_10101_03', 'act_10101_04', 'act_10101_05', 'act_10101_06', 'act_10101_07', 'act_10101_08a', 'act_10101_09a', 'act_10101_10a', 'act_10101_11a', 'act_10101_12a', 'act_10101_13a', 'act_10101_08b', 'act_10101_09b', 'act_10101_10b', 'act_10101_11b', 'act_10101_12b', 'act_10101_13b'],
    unlockConditionText: '完成序章酒館殘席（act_10000_06），下城區公會酒館探索',
    completionRewardText: '退還 2,000 銀幣押金、解鎖盜賊/騎士進階訓練'
  },
  {
    id: 'QL20102',
    title: '常設支線：神聖的煩惱',
    category: 'SIDE',
    summary: '聖所修女穆姆醉倒之謎，向醫護所貝加求取特製解酒藥劑，解鎖神聖支援技能教學。',
    actIds: ['act_10102_01', 'act_10102_02', 'act_10102_03', 'act_10102_04'],
    unlockConditionText: '完成序章酒館殘席（act_10000_06）且聲望達 5',
    completionRewardText: '解鎖穆姆神聖支援技能教學（治療、庇護、恩典、淨化、加速）'
  },
  {
    id: 'QL20103',
    title: '常設支線：日常的風景',
    category: 'SIDE',
    summary: '調解防具店加加萊與佐咪的夫妻冷戰，搜集素材秘密籌備四週年驚喜，獲得防具鑄造圖紙。',
    actIds: ['act_10103_01', 'act_10103_02', 'act_10103_03', 'act_10103_04'],
    unlockConditionText: '完成序章酒館殘席（act_10000_06），拜訪裝備鋪加加萊與佐咪',
    completionRewardText: '獲得 [野戰肩帶設計圖紙]，解鎖防具鑄造'
  },
  {
    id: 'QL20104',
    title: '常設支線：肌肉百鍛成鋼！',
    category: 'SIDE',
    summary: '協助鍛造大師佛卡突破七十層折疊鍛造，以蜂皇幼漿換取神祕白粉並搭配大量精肉製成巨大漢堡排。',
    actIds: ['act_10104_01', 'act_10104_02', 'act_10104_03', 'act_10104_04'],
    unlockConditionText: '完成序章酒館殘席（act_10000_06），拜訪鍛造鋪佛卡',
    completionRewardText: '銀幣 +1,500、經驗值 +800 EXP'
  },
  {
    id: 'QL20105',
    title: '常設支線：凝視深處',
    category: 'SIDE',
    summary: '盲眼魔法師凱德拉的秘密委託，護送藥草師抵達沙漠深處，並前往祈魯雅古祭壇共鳴四大禁咒。',
    actIds: ['act_10105_01', 'act_10105_02', 'act_10105_03', 'act_10105_04', 'act_10105_05'],
    unlockConditionText: '完成序章酒館殘席（act_10000_06），拜訪訓練場盲眼魔法師凱德拉',
    completionRewardText: '銀幣 +1,000、經驗值 +600 EXP、解鎖二階四大元素法術與古祭壇禁咒試煉'
  },
  {
    id: 'QL20106',
    title: '常設支線：泰納婆婆的草藥蒐集',
    category: 'SIDE',
    isRepeatable: true,
    summary: '泰納婆婆收購100朵晨星淚的花以調配秘藥，可重複繳交。',
    actIds: ['act_10106_01'],
    unlockConditionText: '完成序章酒館殘席（act_10000_06），拜訪道具店泰納婆婆',
    completionRewardText: '初次完成：銀幣 +1,200、經驗值 +300 EXP、聲望 +20、[泰納蜂蜜餡餅]；後續完成：銀幣 +300、經驗值 +80 EXP、隨機藥水'
  },
  {
    id: 'QL20107',
    title: '常設支線：城衛兵裝備補給',
    category: 'SIDE',
    summary: '佐咪接獲城衛兵裝備加固訂單，向佛卡張羅打造材料並護衛軍械車隊運往平原哨所。',
    actIds: ['act_10107_01', 'act_10107_02', 'act_10107_03', 'act_10107_04'],
    unlockConditionText: '完成序章酒館殘席（act_10000_06），拜訪裝備鋪佐咪',
    completionRewardText: '銀幣 +1,500、經驗值 +600 EXP、聲望 +30、解鎖裝備店進階衛兵防具'
  },
  {
    id: 'QL20108',
    title: '常設支線：耳聽八方！荒原的暗影狩獵',
    category: 'SIDE',
    summary: '公會酒館老斥侯立誓洗刷斥侯污名，引領調查荒原狼群與拆解陷阱，提供技法傳承或護目鏡圖紙雙軌獎勵。',
    actIds: ['act_10108_01', 'act_10108_02', 'act_10108_03'],
    unlockConditionText: '完成綠洲線（act_10010_06），拜訪公會酒館老斥侯',
    completionRewardText: '技法線：[巧手拆解] / [伏獸勁]；器物線：[荒原護目鏡圖紙]'
  },
  {
    id: 'QL20109',
    title: '常設支線：十萬火急！前哨站繃帶荒',
    category: 'SIDE',
    summary: '醫護所看護急需草藥救治前哨傷患，串聯泰納婆婆處方採集藥草，提供醫護技法或急救腰包圖紙雙軌獎勵。',
    actIds: ['act_10109_01', 'act_10109_02', 'act_10109_03'],
    unlockConditionText: '完成綠洲線（act_10010_06），拜訪醫護所看護',
    completionRewardText: '技法線：[草木辨識] / [戰地整備] / [除穢炎擊]；器物線：[急救腰包圖紙]'
  },
  {
    id: 'QL20110',
    title: '常設支線：揮汗如雨！打通坍塌的舊礦坑',
    category: 'SIDE',
    summary: '鍛造鋪工頭徵集冒險者深入舊礦坑敲碎暴動岩怪並修復承重樑，提供步法技藝或厚皮護腰圖紙雙軌獎勵。',
    actIds: ['act_10110_01', 'act_10110_02', 'act_10110_03'],
    unlockConditionText: '完成綠洲線（act_10010_06），拜訪鍛造鋪工頭',
    completionRewardText: '技法線：[重裝步伐] / [應急修補] / [破殼重擊]；器物線：[鉚釘護腰圖紙]'
  },
  {
    id: 'QL20111',
    title: '常設支線：微光不滅！獻給迷途者的安魂曲',
    category: 'SIDE',
    summary: '聖所侍祭與穆姆修女悼念受蝕將士亡骸，長明燈下撫慰迷途亡靈，提供聖女安魂曲或微光聖鈴圖紙雙軌獎勵。',
    actIds: ['act_10111_01', 'act_10111_02', 'act_10111_03'],
    unlockConditionText: '完成綠洲線（act_10010_06），拜訪聖所侍祭',
    completionRewardText: '技法線：[鎮魂曲]；器物線：[微光鈴鐺圖紙]'
  },
  {
    id: 'QL20112',
    title: '常設支線：鍛藝突破！旱煙與鐵鎚的鳴響',
    category: 'SIDE',
    summary: '集齊肌肉覺醒與昔日攻略組雙重旗標後，克門答指點溫油慢淬，佛卡鍛藝突破試刃荒野，提供雙持重錘技法或名器圖紙雙軌獎勵。',
    actIds: ['act_10112_01', 'act_10112_02', 'act_10112_03', 'act_10112_04'],
    unlockConditionText: '完成綠洲線（act_10010_06），拜訪鍛造鋪佛卡與暗渠克門答',
    completionRewardText: '技法線：[雙持心得] / [震地碎擊]；器物線：[殞鐵超重錘圖紙] / [雙子獵刃圖紙]'
  },
  {
    id: 'QL20113',
    title: '常設支線：沙海暴食！奪回甘泉大作戰',
    category: 'SIDE',
    summary: '希歐司綠洲水源遭沙蟲與毒蠍侵擾，哈奇引領護衛水車泉眼，提供守護穿鱗武藝或防砂斗篷圖紙雙軌獎勵。',
    actIds: ['act_10113_01', 'act_10113_02', 'act_10113_03'],
    unlockConditionText: '完成森林線（act_10020_07），前往希歐司綠洲',
    completionRewardText: '技法線：[貼身護衛] / [穿鱗刺]；器物線：[綠洲防砂斗篷圖紙]'
  },
  {
    id: 'QL20114',
    title: '常設支線：林間鬼影！樹冠哨塔的狩狼令',
    category: 'SIDE',
    summary: '森之城寨祈魯雅樹冠哨塔遭狂暴魔植與狼群圍攻，庫爾特徵集巡林勇士劈開荊棘奪回視野，提供刈草劍斧技或射手護腕圖紙雙軌獎勵。',
    actIds: ['act_10114_01', 'act_10114_02', 'act_10114_03'],
    unlockConditionText: '完成森林線（act_10020_07），前往森之城寨祈魯雅',
    completionRewardText: '技法線：[刈草斬]；器物線：[巡林護腕圖紙]'
  },
  {
    id: 'QL20115',
    title: '常設支線：酒館殘席：蓋勒烏札的斷盾',
    category: 'SIDE',
    summary: '公會酒館角落發現昔日前鋒蓋勒烏札斷後遺留的破盾殘片，四人小隊協同委託荒原峽谷奪回戰術皮卷，提供槍拳武藝或重盾圖紙雙軌獎勵。',
    actIds: ['act_10115_01', 'act_10115_02', 'act_10115_03', 'act_10115_04'],
    unlockConditionText: '完成森林線（act_10020_07），拜訪公會酒館同伴小隊',
    completionRewardText: '技法線：[貫陣突擊] / [遊身掌]；器物線：[騎士重盾圖紙]'
  },
  {
    id: 'QL20116',
    title: '常設支線：藍舌的殘影：斥侯的信條',
    category: 'SIDE',
    summary: '廢棄暗渠發現斥侯藍舌留下的暗號與毒霧機關，深入搜查死士密函，經歷對稱陣營調查並表態立場，提供人形特攻身法或刺客眼罩圖紙雙軌獎勵。',
    actIds: ['act_10116_01', 'act_10116_02', 'act_10116_03', 'act_10116_04'],
    unlockConditionText: '完成森林線（act_10020_07），拜訪公會酒館老斥侯',
    completionRewardText: '技法線：[背刺] / [危機直覺]；器物線：[刺客眼罩圖紙]'
  },
  {
    id: 'QL20117',
    title: '常設支線：灰燼中的魔導齒輪：斯提爾流亡工匠',
    category: 'SIDE',
    summary: '暗渠深處斯提爾流亡工匠建造的魔導水閘咬死失控，協同搶修擊碎齒輪傀儡，面臨核心火種處置立場表態，提供拆機重技或齒輪戒指圖紙雙軌獎勵。',
    actIds: ['act_10117_01', 'act_10117_02', 'act_10117_03', 'act_10117_04'],
    unlockConditionText: '完成森林線（act_10020_07），拜訪鍛造鋪工頭',
    completionRewardText: '技法線：[破壞性工程]；器物線：[斯提爾齒輪戒圖紙]'
  },
  {
    id: 'QL20118',
    title: '常設支線：魔女的餘燼：寧根海姆的禁書殘頁',
    category: 'SIDE',
    summary: '賢者海寧根手稿殘頁因沾染汙染引發魔物狂暴，各方受託調查封存回收手稿，提供逆轉暗能法術或灰燼長袍圖紙雙軌獎勵。',
    actIds: ['act_10118_01', 'act_10118_02', 'act_10118_03', 'act_10118_04'],
    unlockConditionText: '完成森林線（act_10020_07），拜訪訓練場凱德拉',
    completionRewardText: '技法線：[懲戒之光] / [魔力節流]；器物線：[怯魔法袍圖紙]'
  }
];
