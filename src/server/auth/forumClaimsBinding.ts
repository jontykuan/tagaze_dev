export interface VerifiedForumAuthor {
  authorId: string;
  authorName: string;
}

export function extractForumAuthor(req: any): VerifiedForumAuthor {
  const charCode = req?.user?.activeCharacterCode || req?.user?.characterCode;
  const charName = req?.user?.playerName || req?.user?.name;

  if (!charCode || !charName) {
    throw new Error('UNAUTHORIZED_FORUM_AUTHOR');
  }

  return {
    authorId: String(charCode),
    authorName: String(charName)
  };
}
