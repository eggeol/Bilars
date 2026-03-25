export const POST_LANES = ['poem', 'story', 'lyrics'];

export const POST_LANE_CONFIG = {
  poem: {
    label: 'Poem',
    heading: 'A portrait page for lines that need breathing room.',
    description: 'Centered lines, soft paper, and a feed layout that lands like a framed post.',
    chooserNote: 'Portrait format, airy spacing, quiet presentation.',
    draftLabel: 'Poem Draft',
    draftHint: 'Write in lines. The published post keeps this portrait-card feeling.',
    prompt: 'Keep the line breaks intentional. Silence is part of the piece.',
    titlePlaceholder: 'Untitled poem',
    contentPlaceholder: 'Write the first line that would still hurt if you deleted it.',
    guidance: [
      'Shorter lines usually read better here.',
      'Use blank lines when you want the pause to be visible.',
      'Let the last line feel quieter, not smaller.'
    ]
  },
  story: {
    label: 'Story',
    heading: 'A bookish draft page for scenes, paragraphs, and slow turns.',
    description: 'Wider body text, chapter energy, and a published layout that reads like a page from a book.',
    chooserNote: 'Book-style page, paragraph rhythm, longer reading flow.',
    draftLabel: 'Story Draft',
    draftHint: 'This lane opens into a book-like writing surface for narrative pacing.',
    prompt: 'Begin with a moment, not an explanation. Let the scene carry the reader in.',
    titlePlaceholder: 'Untitled story',
    contentPlaceholder: 'Start with the room, the weather, the voice, or the problem already in motion.',
    guidance: [
      'Break paragraphs where the scene shifts or pressure changes.',
      'Concrete details make the page feel alive faster than exposition.',
      'Try to end on an image or turn that lingers.'
    ]
  },
  lyrics: {
    label: 'Lyrics',
    heading: 'A performance page for verses, hooks, and repeated lines.',
    description: 'Close to poem formatting, but tuned for rhythm, sections, and chorus-heavy writing.',
    chooserNote: 'Narrow lyric sheet, hook-friendly spacing, stronger rhythm cues.',
    draftLabel: 'Lyrics Draft',
    draftHint: 'Keep sections distinct. Repetition reads better when the structure is obvious.',
    prompt: 'Think in verse, chorus, bridge. Let the rhythm show on the page.',
    titlePlaceholder: 'Untitled lyrics',
    contentPlaceholder: 'Verse 1\n\nChorus\n\nVerse 2',
    guidance: [
      'Label sections in the text if the repetition matters.',
      'Hooks usually deserve their own breathing room.',
      'If a line wants to be sung twice, let the page show it.'
    ]
  }
};

export const getPostLaneConfig = (lane) => POST_LANE_CONFIG[lane] ?? POST_LANE_CONFIG.poem;
export const isValidPostLane = (lane) => POST_LANES.includes(lane);
