import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Modal } from 'react-native';
import { TERMINAL_COLORS, TERMINAL_TYPOGRAPHY } from '../theme/terminal';
import { terminalStore } from '../store/terminalStore';
import { SEEDED_NPCS, SEEDED_FRIENDS } from '../../server/db/gameData';

interface ReplyItem {
  id: string;
  authorId?: string;
  author: string;
  content: string;
  date: string;
  likes?: number;
  bidAmount?: number;
}

interface Thread {
  id: string;
  board: string;
  boardId: string;
  title: string;
  author: string;
  authorId: string;
  pushes: number;
  date: string;
  content: string;
  postType?: 'general' | 'auction' | 'recruit' | 'guide';
  startingBid?: number;
  currentHighestBid?: number;
  highestBidderId?: string;
  highestBidderName?: string;
  auctionItemId?: string;
  auctionItemName?: string;
  isLocked?: boolean;
  replies?: ReplyItem[];
}

interface AuthorProfileData {
  id: string;
  name: string;
  level: number;
  title: string;
  bio: string;
}

function formatForumTimestamp(isoOrDate?: string): string {
  if (!isoOrDate) {
    const now = new Date();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    return `${m}/${d} ${hh}:${mm}`;
  }
  const parsed = new Date(isoOrDate);
  if (isNaN(parsed.getTime())) return isoOrDate;
  const m = String(parsed.getMonth() + 1).padStart(2, '0');
  const d = String(parsed.getDate()).padStart(2, '0');
  const hh = String(parsed.getHours()).padStart(2, '0');
  const mm = String(parsed.getMinutes()).padStart(2, '0');
  return `${m}/${d} ${hh}:${mm}`;
}

export const ForumScreen: React.FC = () => {
  const [activeBoard, setActiveBoard] = useState<string>('官方公告');
  const [selectedThread, setSelectedThread] = useState<Thread | null>(null);
  const [replyText, setReplyText] = useState<string>('');
  const [bidInput, setBidInput] = useState<string>('');
  const [isPosting, setIsPosting] = useState<boolean>(false);
  const [newPostTitle, setNewPostTitle] = useState<string>('');
  const [newPostContent, setNewPostContent] = useState<string>('');
  const [newPostStartingBid, setNewPostStartingBid] = useState<string>('300');
  const [viewingProfile, setViewingProfile] = useState<AuthorProfileData | null>(null);
  const [followedAuthorIds, setFollowedAuthorIds] = useState<string[]>([]);
  const [likedReplyIds, setLikedReplyIds] = useState<Record<string, boolean>>({});
  const [likedThreadIds, setLikedThreadIds] = useState<Record<string, boolean>>({});
  const [onlyMyMuse, setOnlyMyMuse] = useState<boolean>(false);
  const isReadOnlySpectator = terminalStore.isReadOnlySpectator;

  const allBoards = [
    { label: '官方公告', id: 'announcements' },
    { label: '任務劇情', id: 'main_story' },
    { label: '技能解析', id: 'skill_analysis' },
    { label: '委託配置', id: 'commission_config' },
    { label: '據點委託', id: 'base_commissions' },
    { label: '裝備道具', id: 'gear_items' },
    { label: '人物角色', id: 'character_lore' },
    { label: '組隊委託', id: 'party_commissions' },
    { label: '氏族招募', id: 'clan_recruit' },
    { label: '拍賣競標', id: 'auction_bids' },
    { label: '主人們的聊天版', id: 'owners_chat', isOwnerOnly: true },
    { label: '斯提爾', id: 'stir_underground', isSecret: true }
  ];

  const currentCharacter = terminalStore.character;
  const currentAuthorName =
    (currentCharacter?.name && currentCharacter.name !== '未知的冒險者' && currentCharacter.name !== '未知'
      ? currentCharacter.name
      : (currentCharacter as any)?.playerName) ||
    terminalStore.currentUser?.email ||
    '冒險者';
  const currentAuthorId = currentCharacter?.id || terminalStore.currentUser?.id || 'char_player';

  const hasStirKey = !!(
    currentCharacter?.flags?.stir_secret_unlocked ||
    currentCharacter?.flags?.pigeon_hideout_unlocked ||
    (typeof terminalStore.hasItem === 'function' ? terminalStore.hasItem('item_stir_key') : terminalStore.inventory?.some(i => i.itemId === 'item_stir_key'))
  );

  const boards = allBoards.filter(
    (b) => (!b.isSecret || hasStirKey) && (!b.isOwnerOnly || isReadOnlySpectator)
  );
  const canPostOnCurrentBoard = !isReadOnlySpectator || activeBoard === '主人們的聊天版';
  const canReplyOnCurrentThread = !isReadOnlySpectator || selectedThread?.boardId === 'owners_chat';

  const [threads, setThreads] = useState<Thread[]>([
    {
      id: 'post_guide_charter',
      board: '官方公告',
      boardId: 'announcements',
      title: '[教學] 安迦羅冒險者公約與開荒指南',
      author: '多多羅',
      authorId: 'NP05004',
      pushes: 99,
      date: '09/01 08:00',
      content: '歡迎來到最後的庇護城邦。冒險者公會提醒：在城鎮內嚴禁私鬥；完成委託可獲取銀幣與聲望；若在荒野負傷請立即回醫務所求助希魯魯。',
      postType: 'guide',
      replies: [
        {
          id: 'rep_init_1',
          authorId: 'NP05001',
          author: '巴尼',
          content: '新進冒險者領取裝備後，請務必確認公會任務規範。',
          date: '09/01 08:15',
          likes: 12
        }
      ]
    },
    {
      id: 'post_guide_gear_skills',
      board: '官方公告',
      boardId: 'announcements',
      title: '[教學] 裝備與技能說明',
      author: '佛卡',
      authorId: 'NP05006',
      pushes: 88,
      date: '09/01 09:00',
      content: '裝備共有13格部位（頭上、頭中、頭下、上身、下身、內著、足部、主手、副手、耳環、項鍊、飾品L、飾品R）。技能需前往訓練場向樂美或凱德拉研習。善用鍛造強化！',
      postType: 'guide',
      replies: [
        {
          id: 'rep_init_2',
          authorId: 'NP05007',
          author: '樂美',
          content: '初學者請先至訓練場完成基礎演練，再學習斬擊與照料。',
          date: '09/01 09:20',
          likes: 19
        }
      ]
    },
    {
      id: 'post_guide_dispatch_rules',
      board: '官方公告',
      boardId: 'announcements',
      title: '[教學] 組隊委託進行需知',
      author: '巴尼',
      authorId: 'NP05001',
      pushes: 120,
      date: '09/01 10:00',
      content: '[出發快照與城鎮無鎖鐵律]：委託出發瞬間，公會將記錄出發快照並獨立推進副本。委託期間，城鎮角色本體完全無鎖，冒險者可自由換裝、在拍賣行競標、買賣道具與研習技能，完全不干擾也不影響已出發的那次委託。',
      postType: 'guide',
      replies: []
    }
  ]);

  const baseUrl = typeof window !== 'undefined' && window?.location?.origin?.includes('localhost')
    ? 'http://localhost:3000'
    : '';

  useEffect(() => {
    if (!hasStirKey && activeBoard === '斯提爾') {
      setActiveBoard('官方公告');
    }
  }, [hasStirKey, activeBoard]);

  useEffect(() => {
    const currentB = allBoards.find((b) => b.label === activeBoard);
    if (!currentB) return;
    const charParam = currentCharacter?.id ? `?characterId=${encodeURIComponent(currentCharacter.id)}` : '';
    fetch(`${baseUrl}/api/forum/boards/${currentB.id}/posts${charParam}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.posts && data.posts.length > 0) {
          setThreads(
            data.posts.map((p: any) => ({
              id: p.id,
              board: allBoards.find((b) => b.id === p.boardId)?.label || p.boardId,
              boardId: p.boardId,
              title: p.title,
              author: p.authorName,
              authorId: p.authorId,
              pushes: p.pushCount || 0,
              date: formatForumTimestamp(p.createdAt),
              content: p.content,
              postType: p.postType,
              startingBid: p.startingBid,
              currentHighestBid: p.currentHighestBid,
              highestBidderId: p.highestBidderId,
              highestBidderName: p.highestBidderName,
              auctionItemId: p.auctionItemId,
              auctionItemName: p.auctionItemName,
              isLocked: p.isLocked,
              replies: []
            }))
          );
        }
      })
      .catch(() => {});
  }, [activeBoard, currentCharacter?.id]);

  const handleOpenThread = (thread: Thread) => {
    setSelectedThread(thread);
    fetch(`${baseUrl}/api/forum/posts/${thread.id}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.post) {
          const loadedReplies: ReplyItem[] = (data.replies || []).map((r: any) => ({
            id: r.id,
            authorId: r.authorId,
            author: r.authorName,
            content: r.content,
            date: formatForumTimestamp(r.createdAt),
            likes: r.likes || 0,
            bidAmount: r.bidAmount
          }));
          const mergedReplies = loadedReplies.length > 0 ? loadedReplies : (thread.replies || []);
          const updatedThread: Thread = {
            ...thread,
            pushes: data.post.pushCount ?? thread.pushes,
            currentHighestBid: data.post.currentHighestBid ?? thread.currentHighestBid,
            highestBidderId: data.post.highestBidderId ?? thread.highestBidderId,
            highestBidderName: data.post.highestBidderName ?? thread.highestBidderName,
            isLocked: data.post.isLocked ?? thread.isLocked,
            replies: mergedReplies
          };
          setSelectedThread(updatedThread);
          setThreads((prev) => prev.map((t) => (t.id === updatedThread.id ? updatedThread : t)));
        }
      })
      .catch(() => {});
  };

  const handleOpenAuthorProfile = (authorId: string, authorName: string) => {
    const npcMatch = SEEDED_NPCS.find((n) => n.id === authorId || n.name === authorName);
    const friendMatch = SEEDED_FRIENDS.find((f) => f.id === authorId || f.name === authorName);
    if (npcMatch) {
      setViewingProfile({
        id: npcMatch.id,
        name: npcMatch.name,
        level: 30,
        title: npcMatch.role || '聖都駐紮人員',
        bio: npcMatch.defaultDialogue || '安迦羅城邦重要成員。'
      });
      return;
    }
    if (friendMatch) {
      setViewingProfile({
        id: friendMatch.id,
        name: friendMatch.name,
        level: friendMatch.level || 15,
        title: friendMatch.role || '公會冒險者',
        bio: friendMatch.greeting || '活躍於安迦羅周邊的冒險同伴。'
      });
      return;
    }

    // Default immediate card while fetching server card
    setViewingProfile({
      id: authorId || 'CH00001',
      name: authorName,
      level: authorId === currentAuthorId ? (currentCharacter?.level || 1) : 10,
      title: '公會登錄冒險者',
      bio: '踏上安迦羅荒野探索的冒險者。'
    });

    if (authorId) {
      fetch(`${baseUrl}/api/social/card/${encodeURIComponent(authorId)}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data?.card) {
            setViewingProfile({
              id: data.card.hashId || data.card.id || authorId,
              name: data.card.name || authorName,
              level: data.card.level || 1,
              title: data.card.title || '公會登錄冒險者',
              bio: data.card.bio || '踏上安迦羅荒野探索的冒險者。'
            });
          }
        })
        .catch(() => {});
    }
  };

  const handleToggleFollow = (targetId: string, targetName: string) => {
    if (followedAuthorIds.includes(targetId)) {
      setFollowedAuthorIds(followedAuthorIds.filter((id) => id !== targetId));
      terminalStore.logSystemEvent(`[社群] 已取消關注 [${targetName}]。`, 'menu');
    } else {
      setFollowedAuthorIds([...followedAuthorIds, targetId]);
      terminalStore.logSystemEvent(`[社群] 已關注 [${targetName}]，將接收其最新論壇動態。`, 'menu');
    }
  };

  const handleInviteFriend = (targetId: string, targetName: string) => {
    fetch(`${baseUrl}/api/social/friends/invite`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        characterId: currentAuthorId,
        targetHashId: targetId
      })
    })
      .then((res) => res.json())
      .then((data) => {
        terminalStore.logSystemEvent(data?.message || `[社群] 已向 [${targetName}] 發送好友申請。`, 'menu');
      })
      .catch(() => {
        terminalStore.logSystemEvent(`[社群] 已向 [${targetName}] 發送好友申請。`, 'menu');
      });
  };

  const handleToggleLikeThread = (thread: Thread) => {
    const alreadyLiked = !!likedThreadIds[thread.id];
    const delta = alreadyLiked ? -1 : 1;
    const nextPushes = Math.max(0, (thread.pushes || 0) + delta);
    setLikedThreadIds({ ...likedThreadIds, [thread.id]: !alreadyLiked });

    const updated = { ...thread, pushes: nextPushes };
    if (selectedThread?.id === thread.id) {
      setSelectedThread(updated);
    }
    setThreads(threads.map((t) => (t.id === thread.id ? updated : t)));

    if (!alreadyLiked) {
      fetch(`${baseUrl}/api/forum/posts/${thread.id}/vote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'push' })
      }).catch(() => {});
    }
  };

  const handleToggleLikeReply = (replyId: string) => {
    if (!selectedThread) return;
    const alreadyLiked = !!likedReplyIds[replyId];
    const delta = alreadyLiked ? -1 : 1;
    setLikedReplyIds({ ...likedReplyIds, [replyId]: !alreadyLiked });

    const updatedReplies = (selectedThread.replies || []).map((rep) =>
      rep.id === replyId ? { ...rep, likes: Math.max(0, (rep.likes || 0) + delta) } : rep
    );
    const updated = { ...selectedThread, replies: updatedReplies };
    setSelectedThread(updated);
    setThreads(threads.map((t) => (t.id === updated.id ? updated : t)));
  };

  const activeCharacterId = terminalStore.spectatorFeed?.character?.id || currentCharacter?.id || '';
  const filteredThreads = threads.filter((t) => {
    const boardMatch = t.board === activeBoard || t.boardId === allBoards.find(b => b.label === activeBoard)?.id;
    if (!boardMatch) return false;
    if (onlyMyMuse) {
      return Boolean(activeCharacterId) && t.authorId === activeCharacterId;
    }
    return true;
  });

  const handleSendReply = () => {
    if (!replyText.trim() || !selectedThread) return;

    const replyAuthorName = isReadOnlySpectator ? '某某的主人' : currentAuthorName;
    const nowFormatted = formatForumTimestamp();
    const newReply: ReplyItem = {
      id: `rep_${Date.now()}`,
      authorId: currentAuthorId,
      author: replyAuthorName,
      content: replyText.trim(),
      date: nowFormatted,
      likes: 0
    };

    const updated = {
      ...selectedThread,
      pushes: selectedThread.pushes + 1,
      replies: [...(selectedThread.replies || []), newReply]
    };

    setSelectedThread(updated);
    setThreads(threads.map((t) => (t.id === updated.id ? updated : t)));
    setReplyText('');

    const replyHeaders: Record<string, string> = { 'Content-Type': 'application/json' };
    if (terminalStore.authToken) {
      replyHeaders.Authorization = `Bearer ${terminalStore.authToken}`;
    }
    fetch(`${baseUrl}/api/forum/posts/${selectedThread.id}/reply`, {
      method: 'POST',
      headers: replyHeaders,
      body: JSON.stringify({
        authorId: currentAuthorId,
        authorName: replyAuthorName,
        content: newReply.content
      })
    }).catch(() => {});
  };

  const handlePlaceBid = async () => {
    if (!selectedThread || selectedThread.postType !== 'auction') return;
    const bidAmount = parseInt(bidInput, 10);
    const currentBid = selectedThread.currentHighestBid || selectedThread.startingBid || 0;

    if (isNaN(bidAmount) || bidAmount <= currentBid) {
      terminalStore.logSystemEvent(`[拍賣所] 出價失敗！出價必須高於當前最高標價 (${currentBid} 銀幣)。`, 'menu');
      return;
    }

    const playerSilver = currentCharacter?.silver || 0;
    if (playerSilver < bidAmount) {
      terminalStore.logSystemEvent(`[拍賣所] 出價失敗！未持有 ${bidAmount} 銀幣。`, 'menu');
      return;
    }

    try {
      const res = await fetch(`${baseUrl}/api/forum/posts/${selectedThread.id}/bid`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bidderId: currentAuthorId,
          bidderName: currentAuthorName,
          bidAmount
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        terminalStore.character.silver = Math.max(0, playerSilver - bidAmount);
        terminalStore.character.escrowSilver = (terminalStore.character.escrowSilver || 0) + bidAmount;
        terminalStore.logSystemEvent(`[拍賣所] 出價成功！出價 ${bidAmount} 銀幣已進入託管。`, 'menu');
        setBidInput('');
        setSelectedThread({ ...selectedThread });
      } else {
        terminalStore.logSystemEvent(`[拍賣所] 出價失敗：${data?.message || '伺服器拒絕'}`, 'menu');
      }
    } catch {
      terminalStore.logSystemEvent('[拍賣所] 出價連線異常。', 'menu');
    }
  };

  const handleSettleAuction = async () => {
    if (!selectedThread || selectedThread.postType !== 'auction') return;
    if (selectedThread.isLocked) return;

    try {
      const res = await fetch(`${baseUrl}/api/forum/posts/${selectedThread.id}/settle`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sellerId: currentAuthorId
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        if (data.finalAmount && !data.isNpcSeller) {
          terminalStore.character.silver = (terminalStore.character.silver || 0) + data.finalAmount;
        }
        if (terminalStore.character.escrowSilver && data.finalAmount) {
          terminalStore.character.escrowSilver = Math.max(0, terminalStore.character.escrowSilver - data.finalAmount);
        }
        terminalStore.logSystemEvent(data.message || '[拍賣所] 拍賣結標成功！', 'menu');
        setSelectedThread({ ...selectedThread });
      } else {
        terminalStore.logSystemEvent(`[拍賣所] 結標失敗：${data?.message || '無法結標'}`, 'menu');
      }
    } catch {
      terminalStore.logSystemEvent('[拍賣所] 結標連線異常。', 'menu');
    }
  };

  const handleCreatePost = () => {
    if (!newPostTitle.trim() || !newPostContent.trim()) return;

    const currentBoardObj = allBoards.find((b) => b.label === activeBoard);
    const boardId = currentBoardObj?.id || 'announcements';
    const isAuction = boardId === 'auction_bids';
    const startingBid = parseInt(newPostStartingBid, 10) || 300;

    const postAuthorName = isReadOnlySpectator && boardId === 'owners_chat' ? '某某的主人' : currentAuthorName;
    const newThread: Thread = {
      id: `t_${Date.now()}`,
      board: activeBoard,
      boardId,
      title: newPostTitle.trim(),
      author: postAuthorName,
      authorId: currentAuthorId,
      pushes: 0,
      date: formatForumTimestamp(),
      content: newPostContent.trim(),
      postType: isAuction ? 'auction' : 'general',
      startingBid: isAuction ? startingBid : undefined,
      currentHighestBid: isAuction ? startingBid : undefined,
      isLocked: false,
      replies: []
    };

    setThreads([newThread, ...threads]);
    setIsPosting(false);
    setNewPostTitle('');
    setNewPostContent('');
    terminalStore.logSystemEvent(`[系統] 已張貼至 [${newThread.board}] 看板。`, 'menu');

    const postHeaders: Record<string, string> = { 'Content-Type': 'application/json' };
    if (terminalStore.authToken) {
      postHeaders.Authorization = `Bearer ${terminalStore.authToken}`;
    }
    fetch(`${baseUrl}/api/forum/posts`, {
      method: 'POST',
      headers: postHeaders,
      body: JSON.stringify({
        boardId,
        authorId: currentAuthorId,
        authorName: postAuthorName,
        title: newThread.title,
        content: newThread.content,
        postType: newThread.postType,
        startingBid: newThread.startingBid
      })
    }).catch(() => {});
  };

  const handleOpenWebBbs = async () => {
    try {
      const charId = currentCharacter?.id || currentAuthorId;
      const token = terminalStore.authToken;
      if (token) {
        const res = await fetch('/api/auth/sso-ticket', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ characterId: charId })
        });
        if (res.ok) {
          const data = await res.json();
          if (data.success && data.ssoTicket) {
            if (typeof window !== 'undefined' && window.open) {
              window.open(`/bbs?sso_token=${data.ssoTicket}`, '_blank');
              return;
            }
          }
        }
      }
    } catch {}
    if (typeof window !== 'undefined' && window.open) {
      window.open('/bbs', '_blank');
    }
  };

  return (
    <View style={styles.container}>
      {/* BBS Header Banner */}
      <View style={styles.headerBanner}>
        <View style={styles.headerRow}>
          <Text style={styles.bbsLogo}>=== 論壇 ===</Text>
          <TouchableOpacity style={styles.webBbsBtn} onPress={handleOpenWebBbs}>
            <Text style={styles.webBbsBtnText}>[在瀏覽器開啟完整看板]</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.bbsSub}>
          {isReadOnlySpectator
            ? `[唯讀觀戰模式] 冒險者：[${currentAuthorName} (Lv.${currentCharacter?.level || 1})] | 銀幣：${currentCharacter?.silver ?? 0}`
            : `冒險者：[${currentAuthorName} (Lv.${currentCharacter?.level || 1})] | 銀幣：${currentCharacter?.silver ?? 0}`}
        </Text>
      </View>

      {/* Prologue / Active Quest Objective Banner */}
      {terminalStore.currentStoryActId === 'act_10000_05' && (
        <View style={styles.questGuideBanner}>
          <Text style={styles.questGuideTitle}>[當前主線導引：第五節 道具買賣與論壇拍賣]</Text>
          <Text style={styles.questGuideContent}>
            已為您開通巴巴利商會冒險者論壇權限。請瀏覽上方看板（如「官方公告」與「裝備道具」）瞭解情報。隨後點選底部 [adventure] 返回冒險繼續啟程。
          </Text>
        </View>
      )}

      {/* Board Selector Tabs */}
      <View style={styles.boardBar}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {boards.map((b) => {
            const isActive = activeBoard === b.label;
            return (
              <TouchableOpacity
                key={b.id}
                style={[styles.boardBtn, isActive && styles.boardBtnActive]}
                onPress={() => {
                  setActiveBoard(b.label);
                  setSelectedThread(null);
                  setIsPosting(false);
                }}
              >
                <Text style={[styles.boardText, isActive && styles.boardTextActive]}>
                  [{b.label}]
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {selectedThread ? (
        /* Thread Detail Pane */
        <ScrollView style={styles.threadDetailBox}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => setSelectedThread(null)}
          >
            <Text style={styles.backBtnText}>[返回文章列表]</Text>
          </TouchableOpacity>

          <View style={styles.articleHeader}>
            <View style={styles.authorHeaderRow}>
              <TouchableOpacity
                onPress={() => handleOpenAuthorProfile(selectedThread.authorId, selectedThread.author)}
              >
                <Text style={styles.artAuthor}>作者: [{selectedThread.author}] [個人資訊]</Text>
              </TouchableOpacity>
              {!isReadOnlySpectator && (
                <TouchableOpacity
                  style={styles.followInlineBtn}
                  onPress={() => handleToggleFollow(selectedThread.authorId, selectedThread.author)}
                >
                  <Text style={styles.followInlineBtnText}>
                    {followedAuthorIds.includes(selectedThread.authorId) ? '[已關注]' : '[+ 關注]'}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
            <Text style={styles.artBoard}>看板: [{selectedThread.board}]</Text>
            <Text style={styles.artTitle}>標題: {selectedThread.title}</Text>
            <Text style={styles.artDate}>發布時間: {selectedThread.date}</Text>
          </View>

          <Text style={styles.artBody}>{selectedThread.content}</Text>

          {/* Article Social Interaction Row */}
          <View style={styles.socialActionRow}>
            {!isReadOnlySpectator && (
              <TouchableOpacity
                style={[styles.likeBtn, likedThreadIds[selectedThread.id] && styles.likeBtnActive]}
                onPress={() => handleToggleLikeThread(selectedThread)}
              >
                <Text style={styles.likeBtnText}>
                  {likedThreadIds[selectedThread.id] ? `[已讚 (${selectedThread.pushes})]` : `[點讚 (${selectedThread.pushes})]`}
                </Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={styles.likeBtn}
              onPress={() => handleOpenAuthorProfile(selectedThread.authorId, selectedThread.author)}
            >
              <Text style={styles.likeBtnText}>[檢視作者名片]</Text>
            </TouchableOpacity>
          </View>

          {/* Auction Details & Controls */}
          {selectedThread.postType === 'auction' && (
            <View style={styles.auctionBox}>
              <Text style={styles.auctionHeader}>[公會裝備拍賣競標資訊]</Text>
              <Text style={styles.auctionLine}>起標底價：{selectedThread.startingBid} 銀幣</Text>
              <Text style={styles.auctionLineCurrent}>
                目前最高出價：{selectedThread.currentHighestBid} 銀幣
                {selectedThread.highestBidderName ? ` (由 [${selectedThread.highestBidderName}] 出價)` : ' (尚無人出價)'}
              </Text>
              <Text style={styles.auctionStatus}>
                狀態：{selectedThread.isLocked ? '[已結標]' : '[競標進行中]'}
              </Text>

              {!isReadOnlySpectator && !selectedThread.isLocked && selectedThread.authorId !== currentAuthorId && (
                <View style={styles.bidInputRow}>
                  <TextInput
                    style={styles.bidInput}
                    placeholder={`高於 ${selectedThread.currentHighestBid} 銀幣`}
                    placeholderTextColor={TERMINAL_COLORS.textDim}
                    keyboardType="numeric"
                    value={bidInput}
                    onChangeText={setBidInput}
                  />
                  <TouchableOpacity style={styles.bidBtn} onPress={handlePlaceBid}>
                    <Text style={styles.bidBtnText}>[出價競標]</Text>
                  </TouchableOpacity>
                </View>
              )}

              {!isReadOnlySpectator && !selectedThread.isLocked && (
                selectedThread.authorId === currentAuthorId ||
                ((selectedThread.authorId === 'char_foca' || selectedThread.authorId.startsWith('NP')) && selectedThread.highestBidderId === currentAuthorId)
              ) && (
                <TouchableOpacity style={styles.settleBtn} onPress={handleSettleAuction}>
                  <Text style={styles.settleBtnText}>
                    {selectedThread.authorId === currentAuthorId ? '[立即結標此拍賣]' : '[完成結標並領取物品]'}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          )}

          {/* Replies Section */}
          <View style={styles.pushSection}>
            <Text style={styles.pushHeader}>[推文討論區 ({(selectedThread.replies || []).length})]</Text>
            {(selectedThread.replies || []).map((rep) => (
              <View key={rep.id} style={styles.replyCard}>
                <View style={styles.replyMainCol}>
                  <View style={styles.replyTopRow}>
                    <TouchableOpacity
                      onPress={() => handleOpenAuthorProfile(rep.authorId || rep.author, rep.author)}
                    >
                      <Text style={styles.replyAuthor}>[{rep.author}]：</Text>
                    </TouchableOpacity>
                    <Text style={styles.replyBody}>{rep.content}</Text>
                  </View>
                  <View style={styles.replyMetaRow}>
                    <Text style={styles.replyDateText}>{rep.date || '剛剛'}</Text>
                    {!isReadOnlySpectator && (
                      <TouchableOpacity
                        style={styles.replyLikeBtn}
                        onPress={() => handleToggleLikeReply(rep.id)}
                      >
                        <Text style={[styles.replyLikeText, likedReplyIds[rep.id] && styles.replyLikeTextActive]}>
                          {likedReplyIds[rep.id] ? `[已讚 ${rep.likes || 0}]` : `[讚 ${rep.likes || 0}]`}
                        </Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              </View>
            ))}
          </View>

          {canReplyOnCurrentThread && !selectedThread.isLocked && (
            <View style={styles.replyRow}>
              <TextInput
                style={styles.replyInput}
                placeholder="輸入回覆推文內容..."
                placeholderTextColor={TERMINAL_COLORS.textDim}
                value={replyText}
                onChangeText={setReplyText}
              />
              <TouchableOpacity style={styles.replyBtn} onPress={handleSendReply}>
                <Text style={styles.replyBtnText}>[推文]</Text>
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>
      ) : canPostOnCurrentBoard && isPosting ? (
        /* Create New Post Form */
        <ScrollView style={styles.postFormBox}>
          <Text style={styles.postFormTitle}>[在 {activeBoard} 發表新文章]</Text>
          <Text style={styles.formLabel}>文章標題：</Text>
          <TextInput
            style={styles.formInput}
            value={newPostTitle}
            onChangeText={setNewPostTitle}
            placeholder="請輸入清楚的標題"
            placeholderTextColor={TERMINAL_COLORS.textDim}
          />

          {activeBoard === '拍賣競標' && (
            <>
              <Text style={styles.formLabel}>拍賣起標銀幣：</Text>
              <TextInput
                style={styles.formInput}
                value={newPostStartingBid}
                onChangeText={setNewPostStartingBid}
                placeholder="預設 300"
                placeholderTextColor={TERMINAL_COLORS.textDim}
                keyboardType="numeric"
              />
            </>
          )}

          <Text style={styles.formLabel}>文章內容：</Text>
          <TextInput
            style={[styles.formInput, { height: 100, textAlignVertical: 'top' }]}
            value={newPostContent}
            onChangeText={setNewPostContent}
            placeholder="請輸入詳細內容..."
            placeholderTextColor={TERMINAL_COLORS.textDim}
            multiline
          />

          <View style={styles.formBtnRow}>
            <TouchableOpacity style={styles.submitPostBtn} onPress={handleCreatePost}>
              <Text style={styles.submitPostBtnText}>[確認刊登發布]</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cancelPostBtn} onPress={() => setIsPosting(false)}>
              <Text style={styles.cancelPostBtnText}>[取消]</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      ) : (
        /* Thread List Pane */
        <View style={{ flex: 1 }}>
          <View style={styles.topControlRow}>
            <Text style={styles.threadCountText}>看板文章總數：{filteredThreads.length}</Text>
            <View style={{ flexDirection: 'row', gap: 6 }}>
              <TouchableOpacity
                style={styles.newPostBtn}
                onPress={() => setOnlyMyMuse((prev) => !prev)}
              >
                <Text style={styles.newPostBtnText}>
                  {onlyMyMuse ? '[只看我的繆斯: 開]' : '[只看我的繆斯]'}
                </Text>
              </TouchableOpacity>
              {canPostOnCurrentBoard && (
                <TouchableOpacity
                  style={styles.newPostBtn}
                  onPress={() => setIsPosting(true)}
                >
                  <Text style={styles.newPostBtnText}>[+ 發表新文章]</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>

          <ScrollView style={styles.threadListBox}>
            <View style={styles.listHeaderRow}>
              <Text style={styles.colPush}>推讚</Text>
              <Text style={styles.colDate}>時間</Text>
              <Text style={styles.colAuthor}>作者</Text>
              <Text style={styles.colTitle}>標題</Text>
            </View>

            {filteredThreads.map((thread) => (
              <View key={thread.id} style={styles.threadRow}>
                <Text style={styles.cellPush}>{thread.pushes}</Text>
                <Text style={styles.cellDate}>{thread.date.split(' ')[0]}</Text>
                <TouchableOpacity
                  onPress={() => handleOpenAuthorProfile(thread.authorId, thread.author)}
                >
                  <Text style={styles.cellAuthor}>[{thread.author}]</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={{ flex: 1 }}
                  onPress={() => handleOpenThread(thread)}
                >
                  <Text style={styles.cellTitle} numberOfLines={1}>
                    {thread.title}
                  </Text>
                </TouchableOpacity>
              </View>
            ))}
          </ScrollView>
        </View>
      )}

      {/* User / Author Profile Modal */}
      <Modal visible={viewingProfile !== null} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          {viewingProfile && (
            <View style={styles.modalBox}>
              <Text style={styles.modalTitle}>[冒險者個人資訊名片]</Text>
              <Text style={styles.modalLine}>名稱：[{viewingProfile.name}]</Text>
              <Text style={styles.modalLine}>編號：{viewingProfile.id}</Text>
              <Text style={styles.modalLine}>等級：Lv.{viewingProfile.level} | 頭銜：{viewingProfile.title}</Text>
              <Text style={styles.modalBio}>簡介：{viewingProfile.bio}</Text>

              <View style={styles.modalActionRow}>
                <TouchableOpacity
                  style={styles.modalActionBtn}
                  onPress={() => handleToggleFollow(viewingProfile.id, viewingProfile.name)}
                >
                  <Text style={styles.modalActionBtnText}>
                    {followedAuthorIds.includes(viewingProfile.id) ? '[取消關注]' : '[+ 關注使用者]'}
                  </Text>
                </TouchableOpacity>

                {viewingProfile.id !== currentAuthorId && (
                  <TouchableOpacity
                    style={styles.modalActionBtn}
                    onPress={() => handleInviteFriend(viewingProfile.id, viewingProfile.name)}
                  >
                    <Text style={styles.modalActionBtnText}>[申請好友]</Text>
                  </TouchableOpacity>
                )}
              </View>

              <TouchableOpacity
                style={styles.modalCloseBtn}
                onPress={() => setViewingProfile(null)}
              >
                <Text style={styles.modalCloseBtnText}>[關閉名片]</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: TERMINAL_COLORS.bg,
  },
  headerBanner: {
    backgroundColor: TERMINAL_COLORS.bgCard,
    padding: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#282828',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  bbsLogo: {
    color: TERMINAL_COLORS.accent,
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamilyBold,
    fontSize: 14,
  },
  webBbsBtn: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: '#39d353',
    backgroundColor: '#161b22',
  },
  webBbsBtnText: {
    color: '#39d353',
    fontSize: 11,
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamilyBold,
  },
  bbsSub: {
    color: TERMINAL_COLORS.textDim,
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 11,
  },
  boardBar: {
    backgroundColor: '#121212',
    borderBottomWidth: 1,
    borderBottomColor: '#282828',
    paddingVertical: 4,
  },
  boardBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  boardBtnActive: {
    borderBottomWidth: 2,
    borderBottomColor: TERMINAL_COLORS.accent,
  },
  boardText: {
    color: TERMINAL_COLORS.textSecondary,
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 12,
  },
  boardTextActive: {
    color: TERMINAL_COLORS.accent,
    fontWeight: 'bold',
  },
  topControlRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#161616',
    borderBottomWidth: 1,
    borderBottomColor: '#282828',
  },
  threadCountText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 11,
    color: TERMINAL_COLORS.textDim,
  },
  newPostBtn: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    backgroundColor: 'rgba(46, 204, 113, 0.2)',
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.accent,
  },
  newPostBtnText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamilyBold,
    fontSize: 11,
    color: TERMINAL_COLORS.accent,
  },
  threadListBox: {
    flex: 1,
  },
  listHeaderRow: {
    flexDirection: 'row',
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: '#1c1c1c',
    borderBottomWidth: 1,
    borderBottomColor: '#333333',
  },
  colPush: {
    width: 36,
    color: TERMINAL_COLORS.textDim,
    fontSize: 11,
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
  },
  colDate: {
    width: 44,
    color: TERMINAL_COLORS.textDim,
    fontSize: 11,
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
  },
  colAuthor: {
    width: 72,
    color: TERMINAL_COLORS.textDim,
    fontSize: 11,
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
  },
  colTitle: {
    flex: 1,
    color: TERMINAL_COLORS.textDim,
    fontSize: 11,
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
  },
  threadRow: {
    flexDirection: 'row',
    paddingHorizontal: 8,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#202020',
    alignItems: 'center',
  },
  cellPush: {
    width: 36,
    color: TERMINAL_COLORS.yellow,
    fontSize: 11,
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
  },
  cellDate: {
    width: 44,
    color: TERMINAL_COLORS.textDim,
    fontSize: 11,
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
  },
  cellAuthor: {
    width: 72,
    color: TERMINAL_COLORS.accent,
    fontSize: 11,
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
  },
  cellTitle: {
    flex: 1,
    color: TERMINAL_COLORS.textPrimary,
    fontSize: 12,
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
  },
  threadDetailBox: {
    flex: 1,
    padding: 12,
  },
  backBtn: {
    marginBottom: 8,
  },
  backBtnText: {
    color: TERMINAL_COLORS.accent,
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 12,
  },
  articleHeader: {
    backgroundColor: TERMINAL_COLORS.bgCard,
    padding: 8,
    borderWidth: 1,
    borderColor: '#333333',
    marginBottom: 10,
  },
  authorHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  artAuthor: {
    color: TERMINAL_COLORS.accent,
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 12,
  },
  followInlineBtn: {
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.accent,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  followInlineBtnText: {
    color: TERMINAL_COLORS.accent,
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamilyBold,
    fontSize: 10,
  },
  artBoard: {
    color: TERMINAL_COLORS.yellow,
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 12,
    marginBottom: 2,
  },
  artTitle: {
    color: TERMINAL_COLORS.textBright,
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamilyBold,
    fontSize: 13,
    marginBottom: 2,
  },
  artDate: {
    color: TERMINAL_COLORS.textDim,
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 11,
  },
  artBody: {
    color: TERMINAL_COLORS.textPrimary,
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 12,
    lineHeight: 20,
    marginBottom: 10,
  },
  socialActionRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  likeBtn: {
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.accent,
    paddingVertical: 4,
    paddingHorizontal: 10,
    backgroundColor: 'rgba(46, 204, 113, 0.1)',
  },
  likeBtnActive: {
    backgroundColor: 'rgba(46, 204, 113, 0.3)',
  },
  likeBtnText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamilyBold,
    fontSize: 11,
    color: TERMINAL_COLORS.accent,
  },
  auctionBox: {
    backgroundColor: '#10141a',
    borderWidth: 1,
    borderColor: '#388bfd',
    padding: 10,
    marginBottom: 12,
  },
  auctionHeader: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamilyBold,
    fontSize: 12,
    color: '#58a6ff',
    marginBottom: 6,
  },
  auctionLine: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 11,
    color: TERMINAL_COLORS.textSecondary,
    marginBottom: 2,
  },
  auctionLineCurrent: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamilyBold,
    fontSize: 12,
    color: TERMINAL_COLORS.yellow,
    marginBottom: 4,
  },
  auctionStatus: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 11,
    color: TERMINAL_COLORS.textDim,
    marginBottom: 8,
  },
  bidInputRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  bidInput: {
    flex: 1,
    backgroundColor: '#0a0d12',
    borderWidth: 1,
    borderColor: '#388bfd',
    paddingVertical: 4,
    paddingHorizontal: 8,
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 12,
    color: TERMINAL_COLORS.textPrimary,
  },
  bidBtn: {
    backgroundColor: 'rgba(56, 139, 253, 0.2)',
    borderWidth: 1,
    borderColor: '#388bfd',
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  bidBtnText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamilyBold,
    fontSize: 11,
    color: '#58a6ff',
  },
  settleBtn: {
    backgroundColor: 'rgba(46, 204, 113, 0.2)',
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.accent,
    paddingVertical: 8,
    alignItems: 'center',
    marginTop: 6,
  },
  settleBtnText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamilyBold,
    fontSize: 12,
    color: TERMINAL_COLORS.accent,
  },
  pushSection: {
    borderTopWidth: 1,
    borderTopColor: '#282828',
    paddingTop: 8,
    marginBottom: 10,
  },
  pushHeader: {
    color: TERMINAL_COLORS.textDim,
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 11,
    marginBottom: 6,
  },
  replyCard: {
    borderBottomWidth: 1,
    borderBottomColor: '#1a1a1a',
    paddingVertical: 6,
    marginBottom: 4,
  },
  replyMainCol: {
    flex: 1,
  },
  replyTopRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 2,
  },
  replyAuthor: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamilyBold,
    fontSize: 11,
    color: TERMINAL_COLORS.accent,
  },
  replyBody: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 11,
    color: TERMINAL_COLORS.textPrimary,
    flex: 1,
  },
  replyMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 2,
  },
  replyDateText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 10,
    color: TERMINAL_COLORS.textDim,
  },
  replyLikeBtn: {
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderWidth: 1,
    borderColor: '#333333',
  },
  replyLikeText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 10,
    color: TERMINAL_COLORS.textDim,
  },
  replyLikeTextActive: {
    color: TERMINAL_COLORS.accent,
    fontWeight: 'bold',
  },
  replyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#282828',
    paddingTop: 8,
    gap: 8,
  },
  replyInput: {
    flex: 1,
    backgroundColor: '#0a0d12',
    borderWidth: 1,
    borderColor: '#333333',
    paddingVertical: 4,
    paddingHorizontal: 8,
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 12,
    color: TERMINAL_COLORS.textPrimary,
  },
  replyBtn: {
    backgroundColor: 'rgba(46, 204, 113, 0.2)',
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.accent,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  replyBtnText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamilyBold,
    fontSize: 11,
    color: TERMINAL_COLORS.accent,
  },
  postFormBox: {
    flex: 1,
    padding: 12,
  },
  postFormTitle: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamilyBold,
    fontSize: 13,
    color: TERMINAL_COLORS.accent,
    marginBottom: 12,
  },
  formLabel: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 11,
    color: TERMINAL_COLORS.textSecondary,
    marginBottom: 4,
  },
  formInput: {
    backgroundColor: '#0a0d12',
    borderWidth: 1,
    borderColor: '#333333',
    paddingVertical: 6,
    paddingHorizontal: 8,
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 12,
    color: TERMINAL_COLORS.textPrimary,
    marginBottom: 10,
  },
  formBtnRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 6,
  },
  submitPostBtn: {
    flex: 1,
    backgroundColor: 'rgba(46, 204, 113, 0.2)',
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.accent,
    paddingVertical: 8,
    alignItems: 'center',
  },
  submitPostBtnText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamilyBold,
    fontSize: 12,
    color: TERMINAL_COLORS.accent,
  },
  cancelPostBtn: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: '#1e1e1e',
    borderWidth: 1,
    borderColor: '#444444',
    alignItems: 'center',
  },
  cancelPostBtnText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 12,
    color: TERMINAL_COLORS.textDim,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalBox: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: TERMINAL_COLORS.bgCard,
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.accent,
    padding: 16,
  },
  modalTitle: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamilyBold,
    fontSize: 14,
    color: TERMINAL_COLORS.accent,
    marginBottom: 8,
    textAlign: 'center',
  },
  modalLine: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 12,
    color: TERMINAL_COLORS.textPrimary,
    marginBottom: 4,
  },
  modalBio: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 11,
    color: TERMINAL_COLORS.textDim,
    marginVertical: 8,
  },
  modalActionRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
    marginBottom: 8,
  },
  modalActionBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.accent,
    backgroundColor: 'rgba(46, 204, 113, 0.15)',
    paddingVertical: 6,
    alignItems: 'center',
  },
  modalActionBtnText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamilyBold,
    fontSize: 11,
    color: TERMINAL_COLORS.accent,
  },
  modalCloseBtn: {
    borderWidth: 1,
    borderColor: '#555555',
    paddingVertical: 6,
    alignItems: 'center',
  },
  modalCloseBtnText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 11,
    color: TERMINAL_COLORS.textDim,
  },
  questGuideBanner: {
    backgroundColor: '#161b22',
    borderColor: '#388bfd',
    borderWidth: 1,
    marginHorizontal: 12,
    marginTop: 8,
    marginBottom: 4,
    padding: 8,
    borderRadius: 4,
  },
  questGuideTitle: {
    color: '#58a6ff',
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  questGuideContent: {
    color: '#c9d1d9',
    fontSize: 11,
    lineHeight: 16,
  }
});
