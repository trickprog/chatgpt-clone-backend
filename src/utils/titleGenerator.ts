/**
 * Generate a conversation title from message content
 * Takes the first part of the message (up to 50 characters)
 */
export function generateConversationTitle(content: string): string {
  // Remove extra whitespace and newlines
  const cleanContent = content.trim().replace(/\s+/g, ' ');
  
  // Take first 50 characters
  let title = cleanContent.substring(0, 50);
  
  // If the content is longer than 50 chars, add ellipsis
  if (cleanContent.length > 50) {
    // Try to break at a word boundary
    const lastSpaceIndex = title.lastIndexOf(' ');
    if (lastSpaceIndex > 30) { // Only break at space if it's not too early
      title = title.substring(0, lastSpaceIndex);
    }
    title += '...';
  }
  
  // If title is empty or too short, use a default
  if (title.length < 3) {
    title = 'New Conversation';
  }
  
  return title;
}