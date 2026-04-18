/**
 * Resume parsing utility for extracting skills from cv/resume text
 */

// Common technical skills and keywords (case-insensitive matching)
const SKILL_KEYWORDS = [
  // Languages
  'javascript', 'typescript', 'python', 'java', 'c++', 'c#', 'go', 'rust', 'php', 'ruby', 'swift', 'kotlin',
  'react', 'vue', 'angular', 'svelte', 'next.js', 'node.js', 'express', 'django', 'flask', 'spring',
  
  // Databases
  'mongodb', 'postgresql', 'mysql', 'firebase', 'redis', 'elasticsearch', 'sql', 'nosql',
  
  // Tools & Platforms
  'git', 'docker', 'kubernetes', 'aws', 'azure', 'gcp', 'heroku', 'vercel', 'netlify',
  'jenkins', 'github actions', 'gitlab ci',
  
  // Frontend
  'html', 'css', 'sass', 'tailwind', 'bootstrap', 'material-ui', 'chakra',
  'webpack', 'vite', 'babel', 'rest api', 'graphql',
  
  // Backend & DevOps
  'rest', 'api', 'microservices', 'serverless', 'lambda', 'ci/cd', 'linux', 'windows',
  'nginx', 'apache', 'ssl', 'oauth', 'jwt',
  
  // Data & ML
  'machine learning', 'deep learning', 'tensorflow', 'pytorch', 'scikit-learn', 'pandas', 'numpy',
  'data analysis', 'data visualization', 'tableau', 'power bi', 'sql', 'bigquery',
  
  // Other
  'agile', 'scrum', 'jira', 'confluence', 'slack', 'figma', 'adobe xd', 'sketch',
  'testing', 'jest', 'selenium', 'cypress', 'mocha', 'junit',
  'wordpress', 'shopify', 'wix', 'stripe', 'paypal',
];

/**
 * Extract text from PDF buffer using text content
 * Note: This is a simplified version. For real PDF parsing, use pdf-parse library.
 */
export function extractTextFromPDF(buffer: Buffer | string): string {
  // If passed as string (base64 or already decoded), return as is
  if (typeof buffer === 'string') {
    return buffer;
  }
  
  // Convert buffer to string (assumes UTF-8 text content)
  try {
    return buffer.toString('utf-8');
  } catch {
    return '';
  }
}

/**
 * Extract skills from resume text
 * Performs case-insensitive keyword matching
 */
export function extractSkills(text: string): string[] {
  if (!text || typeof text !== 'string') {
    return [];
  }

  const lowerText = text.toLowerCase();
  const foundSkills = new Set<string>();

  for (const skill of SKILL_KEYWORDS) {
    // Use word boundary regex for better accuracy
    const regex = new RegExp(`\\b${skill}\\b`, 'gi');
    if (regex.test(lowerText)) {
      // Store the original case from SKILL_KEYWORDS
      foundSkills.add(skill);
    }
  }

  return Array.from(foundSkills).sort();
}

/**
 * Calculate job match score based on skill overlap
 */
export function calculateMatchScore(
  userSkills: string[],
  jobTitle: string,
  jobDescription: string,
  jobRequirements: string[]
): {
  score: number;
  matchedSkills: string[];
} {
  const jobText = `${jobTitle} ${jobDescription} ${jobRequirements.join(' ')}`.toLowerCase();
  const matchedSkills: Set<string> = new Set();
  
  for (const skill of userSkills) {
    const regex = new RegExp(`\\b${skill}\\b`, 'gi');
    if (regex.test(jobText)) {
      matchedSkills.add(skill);
    }
  }

  // Temp mock score logic (pseudo-scoring):
  // - related jobs get 60-95% depending on matches + user skill richness
  // - no match gets 20-40%
  const userSkillBackfill = Math.min(userSkills.length * 0.5, 12);
  let score = 0;

  if (matchedSkills.size === 0) {
    score = 20 + Math.floor(Math.random() * 21); // 20-40
  } else {
    const base = Math.min(matchedSkills.size * 10, 90);
    const randomBoost = Math.random() * 10; // small randomness
    score = Math.min(95, Math.max(60, base + userSkillBackfill + randomBoost));
  }

  return {
    score: Math.round(score),
    matchedSkills: Array.from(matchedSkills),
  };
}
