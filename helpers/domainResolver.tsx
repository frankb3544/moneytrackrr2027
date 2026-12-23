/**
 * Helper utility to resolve subscription service names to their bare domains
 * and clean user-provided URLs/domains.
 */

const RAW_DOMAIN_MAP = [
  // Streaming
  { key: 'netflix', domain: 'netflix.com' },
  { key: 'spotify', domain: 'spotify.com' },
  { key: 'hulu', domain: 'hulu.com' },
  { key: 'disney', domain: 'disneyplus.com' },
  { key: 'hbo', domain: 'max.com' },
  { key: 'max', domain: 'max.com' },
  { key: 'apple tv', domain: 'tv.apple.com' },
  { key: 'youtube', domain: 'youtube.com' },
  { key: 'amazon prime', domain: 'amazon.com' },
  { key: 'peacock', domain: 'peacocktv.com' },
  { key: 'paramount', domain: 'paramountplus.com' },
  { key: 'tidal', domain: 'tidal.com' },
  { key: 'deezer', domain: 'deezer.com' },
  { key: 'crunchyroll', domain: 'crunchyroll.com' },

  // Software / Dev
  { key: 'github', domain: 'github.com' },
  { key: 'notion', domain: 'notion.so' },
  { key: 'slack', domain: 'slack.com' },
  { key: 'figma', domain: 'figma.com' },
  { key: 'adobe', domain: 'adobe.com' },
  { key: 'jetbrains', domain: 'jetbrains.com' },
  { key: 'vercel', domain: 'vercel.com' },
  { key: 'netlify', domain: 'netlify.com' },
  { key: 'digitalocean', domain: 'digitalocean.com' },
  { key: 'aws', domain: 'aws.amazon.com' },
  { key: 'google cloud', domain: 'cloud.google.com' },
  { key: 'azure', domain: 'azure.microsoft.com' },
  { key: 'heroku', domain: 'heroku.com' },
  { key: 'railway', domain: 'railway.app' },
  { key: 'render', domain: 'render.com' },

  // AI
  { key: 'claude', domain: 'claude.ai' },
  { key: 'anthropic', domain: 'claude.ai' },
  { key: 'chatgpt', domain: 'openai.com' },
  { key: 'openai', domain: 'openai.com' },
  { key: 'cursor', domain: 'cursor.com' },
  { key: 'copilot', domain: 'github.com' },
  { key: 'midjourney', domain: 'midjourney.com' },
  { key: 'jasper', domain: 'jasper.ai' },
  { key: 'perplexity', domain: 'perplexity.ai' },
  { key: 'replit', domain: 'replit.com' },

  // Productivity
  { key: 'microsoft 365', domain: 'microsoft.com' },
  { key: 'google workspace', domain: 'workspace.google.com' },
  { key: 'dropbox', domain: 'dropbox.com' },
  { key: 'evernote', domain: 'evernote.com' },
  { key: 'todoist', domain: 'todoist.com' },
  { key: 'trello', domain: 'trello.com' },
  { key: 'asana', domain: 'asana.com' },
  { key: 'monday', domain: 'monday.com' },
  { key: 'airtable', domain: 'airtable.com' },
  { key: 'linear', domain: 'linear.app' },
  { key: 'jira', domain: 'atlassian.com' },
  { key: 'atlassian', domain: 'atlassian.com' },

  // Design
  { key: 'canva', domain: 'canva.com' },
  { key: 'framer', domain: 'framer.com' },

  // Communication
  { key: 'zoom', domain: 'zoom.us' },
  { key: 'discord', domain: 'discord.com' },
  { key: 'telegram', domain: 'telegram.org' },

  // Finance
  { key: 'quickbooks', domain: 'quickbooks.intuit.com' },
  { key: 'freshbooks', domain: 'freshbooks.com' },

  // Real Estate
  { key: 'lofty', domain: 'lofty.com' },
  { key: 'fotor', domain: 'fotor.com' },
  { key: 'landvoice', domain: 'landvoice.com' },
  { key: 'zillow', domain: 'zillow.com' },
  { key: 'rei', domain: 'rei.com' },

  // Video Editing
  { key: 'final cut', domain: 'apple.com' },
  { key: 'davinci', domain: 'blackmagicdesign.com' },
  { key: 'capcut', domain: 'capcut.com' },
  { key: 'descript', domain: 'descript.com' },

  // Other
  { key: '1password', domain: '1password.com' },
  { key: 'lastpass', domain: 'lastpass.com' },
  { key: 'bitwarden', domain: 'bitwarden.com' },
  { key: 'nordvpn', domain: 'nordvpn.com' },
  { key: 'expressvpn', domain: 'expressvpn.com' },
  { key: 'grammarly', domain: 'grammarly.com' },
  { key: 'calendly', domain: 'calendly.com' }
];

// Sort by length descending to match the most specific/longest keywords first.
// E.g., "apple tv" will be matched before "apple" (if both existed).
const DOMAIN_MAP = RAW_DOMAIN_MAP.sort((a, b) => b.key.length - a.key.length);

export const domainResolver = {
  /**
   * Given a subscription service name, resolves it to a likely domain name
   * by fuzzy matching against a built-in map.
   * @param name The name of the service (e.g. "ChatGPT Plus")
   * @returns The resolved bare domain or null if not found
   */
  resolveDomain(name: string): string | null {
    if (!name || typeof name !== "string") {
      return null;
    }

    const normalizedInput = name.toLowerCase().trim();

    for (const item of DOMAIN_MAP) {
      // Check if the input contains the key (fuzzy/partial match)
      // e.g. "ChatGPT Plus" includes "chatgpt"
      if (normalizedInput.includes(item.key)) {
        return item.domain;
      }
    }

    return null;
  },

  /**
   * Cleans a domain or URL by stripping protocols, 'www.', and trailing slashes.
   * @param input Raw URL or domain string
   * @returns Cleaned bare domain string
   */
  cleanDomain(input: string): string {
    if (!input || typeof input !== "string") {
      return "";
    }

    let cleaned = input.toLowerCase().trim();
    
    // Strip http:// or https://
    cleaned = cleaned.replace(/^https?:\/\//, "");
    
    // Strip www.
    cleaned = cleaned.replace(/^www\./, "");
    
    // Strip trailing slashes
    cleaned = cleaned.replace(/\/+$/, "");

    return cleaned;
  }
};