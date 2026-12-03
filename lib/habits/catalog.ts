/**
 * Static Habit Catalog - Always available, independent of database or authentication.
 * This is the master catalog of 177 suggested habits across 12 categories.
 */

export type CatalogCategory = {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  image_key: string;
  display_order: number;
  habit_count: number;
};

export type CatalogHabit = {
  id: string;
  category_id: string;
  name: string;
  description: string;
  image_key: string | null;
  supports_timer: boolean;
  display_order: number;
  time_required?: "quick" | "medium" | "long";
  difficulty?: "easy" | "moderate" | "challenging";
  tags?: string[];
};

export const CATALOG_CATEGORIES: CatalogCategory[] = [
  {
    id: "reading",
    name: "Reading & Intellectual Growth",
    description: "Expand your mind through reading, learning, and intellectual pursuits",
    icon: "📚",
    color: "#8B5CF6",
    image_key: "category-reading",
    display_order: 1,
    habit_count: 20,
  },
  {
    id: "fitness",
    name: "Physical Health & Fitness",
    description: "Build strength, endurance, and physical vitality",
    icon: "💪",
    color: "#10B981",
    image_key: "category-fitness",
    display_order: 2,
    habit_count: 20,
  },
  {
    id: "nutrition",
    name: "Nutrition & Hydration",
    description: "Nourish your body with healthy eating and hydration habits",
    icon: "🥗",
    color: "#F59E0B",
    image_key: "category-nutrition",
    display_order: 3,
    habit_count: 14,
  },
  {
    id: "spirituality",
    name: "Spirituality & Reflection",
    description: "Deepen your spiritual life and personal reflection",
    icon: "🙏",
    color: "#EC4899",
    image_key: "category-spirituality",
    display_order: 4,
    habit_count: 14,
  },
  {
    id: "productivity",
    name: "Productivity & Discipline",
    description: "Master your time, focus, and personal effectiveness",
    icon: "⚡",
    color: "#3B82F6",
    image_key: "category-productivity",
    display_order: 5,
    habit_count: 16,
  },
  {
    id: "mental-health",
    name: "Mental Health & Wellbeing",
    description: "Cultivate emotional balance and mental clarity",
    icon: "🧘",
    color: "#14B8A6",
    image_key: "category-mental-health",
    display_order: 6,
    habit_count: 14,
  },
  {
    id: "sleep",
    name: "Sleep & Recovery",
    description: "Optimize your rest and recovery for peak performance",
    icon: "😴",
    color: "#6366F1",
    image_key: "category-sleep",
    display_order: 7,
    habit_count: 9,
  },
  {
    id: "relationships",
    name: "Relationships & Social Connection",
    description: "Nurture meaningful connections with others",
    icon: "❤️",
    color: "#EF4444",
    image_key: "category-relationships",
    display_order: 8,
    habit_count: 13,
  },
  {
    id: "career",
    name: "Career & Professional Development",
    description: "Advance your skills and professional growth",
    icon: "💼",
    color: "#0EA5E9",
    image_key: "category-career",
    display_order: 9,
    habit_count: 15,
  },
  {
    id: "finance",
    name: "Financial Discipline",
    description: "Build healthy financial habits and security",
    icon: "💰",
    color: "#84CC16",
    image_key: "category-finance",
    display_order: 10,
    habit_count: 13,
  },
  {
    id: "creativity",
    name: "Creativity & Hobbies",
    description: "Express yourself through creative pursuits and hobbies",
    icon: "🎨",
    color: "#F97316",
    image_key: "category-creativity",
    display_order: 11,
    habit_count: 15,
  },
  {
    id: "home",
    name: "Home & Personal Maintenance",
    description: "Create order and care for your personal space",
    icon: "🏠",
    color: "#64748B",
    image_key: "category-home",
    display_order: 12,
    habit_count: 14,
  },
];

export const CATALOG_HABITS: CatalogHabit[] = [
  // Reading & Intellectual Growth (20 habits)
  { id: "read-book", category_id: "reading", name: "Read a book", description: "Read for personal enjoyment and knowledge", image_key: "reading", supports_timer: true, display_order: 1, time_required: "medium", difficulty: "easy", tags: ["learning", "relaxation", "personal-growth"] },
  { id: "read-bible", category_id: "reading", name: "Read the Bible", description: "Daily scripture reading", image_key: "bible-reading", supports_timer: true, display_order: 2, time_required: "medium", difficulty: "easy", tags: ["spiritual", "reflection", "daily"] },
  { id: "read-personal-dev", category_id: "reading", name: "Read a personal development book", description: "Invest in your growth", image_key: "reading", supports_timer: true, display_order: 3 },
  { id: "read-novel", category_id: "reading", name: "Read a novel", description: "Enjoy fiction and storytelling", image_key: "reading", supports_timer: true, display_order: 4 },
  { id: "read-news", category_id: "reading", name: "Read the news", description: "Stay informed about current events", image_key: "reading", supports_timer: true, display_order: 5 },
  { id: "read-article", category_id: "reading", name: "Read an educational article", description: "Learn something new", image_key: "reading", supports_timer: true, display_order: 6 },
  { id: "read-research", category_id: "reading", name: "Read research papers", description: "Deep dive into academic knowledge", image_key: "reading", supports_timer: true, display_order: 7 },
  { id: "learn-word", category_id: "reading", name: "Learn a new word", description: "Expand your vocabulary", image_key: "reading", supports_timer: false, display_order: 8 },
  { id: "practice-vocab", category_id: "reading", name: "Practise vocabulary", description: "Strengthen language skills", image_key: "reading", supports_timer: true, display_order: 9 },
  { id: "learn-language", category_id: "reading", name: "Learn a new language", description: "Master a new language", image_key: "language-learning", supports_timer: true, display_order: 10 },
  { id: "study-subject", category_id: "reading", name: "Study a new subject", description: "Explore a new field of knowledge", image_key: "studying", supports_timer: true, display_order: 11 },
  { id: "online-course", category_id: "reading", name: "Take an online course", description: "Structured learning experience", image_key: "studying", supports_timer: true, display_order: 12 },
  { id: "watch-educational", category_id: "reading", name: "Watch an educational video", description: "Learn through visual content", image_key: "studying", supports_timer: true, display_order: 13 },
  { id: "listen-podcast", category_id: "reading", name: "Listen to an educational podcast", description: "Learn while on the go", image_key: "podcast", supports_timer: true, display_order: 14 },
  { id: "practice-speaking", category_id: "reading", name: "Practise public speaking", description: "Build communication confidence", image_key: "public-speaking", supports_timer: true, display_order: 15 },
  { id: "write-summary", category_id: "reading", name: "Write a book summary", description: "Reinforce what you learned", image_key: "journaling", supports_timer: true, display_order: 16 },
  { id: "research-topic", category_id: "reading", name: "Research a new topic", description: "Deep exploration of a subject", image_key: "studying", supports_timer: true, display_order: 17 },
  { id: "practice-critical", category_id: "reading", name: "Practise critical thinking", description: "Sharpen your analytical skills", image_key: "studying", supports_timer: true, display_order: 18 },
  { id: "solve-puzzles", category_id: "reading", name: "Solve puzzles", description: "Challenge your mind", image_key: "puzzles", supports_timer: true, display_order: 19 },
  { id: "review-lessons", category_id: "reading", name: "Review previous lessons", description: "Reinforce past learning", image_key: "studying", supports_timer: true, display_order: 20 },

  // Physical Health & Fitness (20 habits)
  { id: "exercise", category_id: "fitness", name: "Exercise", description: "General physical activity", image_key: "exercise", supports_timer: true, display_order: 21, time_required: "medium", difficulty: "moderate", tags: ["fitness", "health", "energy"] },
  { id: "jogging", category_id: "fitness", name: "Go jogging", description: "Running for fitness", image_key: "running", supports_timer: true, display_order: 22 },
  { id: "walking", category_id: "fitness", name: "Go walking", description: "Daily walks for health", image_key: "walking", supports_timer: true, display_order: 23 },
  { id: "push-ups", category_id: "fitness", name: "Do push-ups", description: "Upper body strength", image_key: "exercise", supports_timer: true, display_order: 24 },
  { id: "sit-ups", category_id: "fitness", name: "Do sit-ups", description: "Core strengthening", image_key: "exercise", supports_timer: true, display_order: 25 },
  { id: "squats", category_id: "fitness", name: "Practise squats", description: "Lower body strength", image_key: "exercise", supports_timer: true, display_order: 26 },
  { id: "lift-weights", category_id: "fitness", name: "Lift weights", description: "Strength training", image_key: "exercise", supports_timer: true, display_order: 27 },
  { id: "stretch", category_id: "fitness", name: "Stretch", description: "Flexibility and mobility", image_key: "stretching", supports_timer: true, display_order: 28 },
  { id: "yoga", category_id: "fitness", name: "Practise yoga", description: "Mind-body connection", image_key: "yoga", supports_timer: true, display_order: 29, time_required: "medium", difficulty: "moderate", tags: ["flexibility", "mindfulness", "strength"] },
  { id: "cycle", category_id: "fitness", name: "Cycle", description: "Cycling for fitness", image_key: "cycling", supports_timer: true, display_order: 30 },
  { id: "swim", category_id: "fitness", name: "Swim", description: "Full-body workout", image_key: "swimming", supports_timer: true, display_order: 31 },
  { id: "dance", category_id: "fitness", name: "Dance", description: "Movement and expression", image_key: "dancing", supports_timer: true, display_order: 32 },
  { id: "skip-rope", category_id: "fitness", name: "Skip rope", description: "Cardio and coordination", image_key: "exercise", supports_timer: true, display_order: 33 },
  { id: "breathing-exercises", category_id: "fitness", name: "Do breathing exercises", description: "Respiratory health", image_key: "meditation", supports_timer: true, display_order: 34 },
  { id: "meditation", category_id: "fitness", name: "Practise meditation", description: "Mental clarity and calm", image_key: "meditation", supports_timer: true, display_order: 35, time_required: "medium", difficulty: "easy", tags: ["mindfulness", "stress-relief", "mental-health"] },
  { id: "morning-walk", category_id: "fitness", name: "Take a morning walk", description: "Start the day actively", image_key: "walking", supports_timer: true, display_order: 36 },
  { id: "mobility", category_id: "fitness", name: "Practise mobility exercises", description: "Joint health and movement", image_key: "stretching", supports_timer: true, display_order: 37 },
  { id: "play-sport", category_id: "fitness", name: "Play a sport", description: "Active recreation", image_key: "sports", supports_timer: true, display_order: 38 },
  { id: "cardio", category_id: "fitness", name: "Do cardiovascular training", description: "Heart health", image_key: "exercise", supports_timer: true, display_order: 39 },
  { id: "take-stairs", category_id: "fitness", name: "Take the stairs", description: "Daily movement", image_key: "walking", supports_timer: false, display_order: 40 },

  // Nutrition & Hydration (14 habits)
  { id: "drink-water", category_id: "nutrition", name: "Drink enough water", description: "Stay hydrated throughout the day", image_key: "water", supports_timer: false, display_order: 41, time_required: "quick", difficulty: "easy", tags: ["hydration", "health", "energy"] },
  { id: "eat-breakfast", category_id: "nutrition", name: "Eat breakfast", description: "Start the day with nutrition", image_key: "healthy-eating", supports_timer: false, display_order: 42 },
  { id: "eat-fruits", category_id: "nutrition", name: "Eat fruits", description: "Natural vitamins and fiber", image_key: "healthy-eating", supports_timer: false, display_order: 43 },
  { id: "eat-vegetables", category_id: "nutrition", name: "Eat vegetables", description: "Essential nutrients", image_key: "healthy-eating", supports_timer: false, display_order: 44 },
  { id: "prepare-meals", category_id: "nutrition", name: "Prepare healthy meals", description: "Cook nutritious food", image_key: "cooking", supports_timer: true, display_order: 45 },
  { id: "reduce-sugar", category_id: "nutrition", name: "Reduce sugary drinks", description: "Cut back on added sugars", image_key: "water", supports_timer: false, display_order: 46 },
  { id: "reduce-processed", category_id: "nutrition", name: "Reduce processed foods", description: "Eat whole foods", image_key: "healthy-eating", supports_timer: false, display_order: 47 },
  { id: "eat-on-time", category_id: "nutrition", name: "Eat meals on time", description: "Regular meal schedule", image_key: "healthy-eating", supports_timer: false, display_order: 48 },
  { id: "mindful-eating", category_id: "nutrition", name: "Practise mindful eating", description: "Eat with awareness", image_key: "healthy-eating", supports_timer: true, display_order: 49 },
  { id: "meal-prep", category_id: "nutrition", name: "Prepare meals ahead", description: "Plan and prep meals", image_key: "cooking", supports_timer: true, display_order: 50 },
  { id: "track-water", category_id: "nutrition", name: "Track daily water intake", description: "Monitor hydration", image_key: "water", supports_timer: false, display_order: 51 },
  { id: "balanced-diet", category_id: "nutrition", name: "Eat a balanced diet", description: "Variety of nutrients", image_key: "healthy-eating", supports_timer: false, display_order: 52 },
  { id: "reduce-snacking", category_id: "nutrition", name: "Reduce unnecessary snacking", description: "Mindful eating habits", image_key: "healthy-eating", supports_timer: false, display_order: 53 },
  { id: "limit-caffeine", category_id: "nutrition", name: "Limit excessive caffeine", description: "Moderate caffeine intake", image_key: "water", supports_timer: false, display_order: 54 },

  // Spirituality & Personal Reflection (14 habits)
  { id: "pray", category_id: "spirituality", name: "Pray", description: "Personal prayer time", image_key: "prayer", supports_timer: true, display_order: 55 },
  { id: "read-bible-chapter", category_id: "spirituality", name: "Read a Bible chapter", description: "Daily scripture study", image_key: "bible-reading", supports_timer: true, display_order: 56 },
  { id: "study-bible-topic", category_id: "spirituality", name: "Study a Bible topic", description: "Thematic scripture study", image_key: "bible-reading", supports_timer: true, display_order: 57 },
  { id: "prepare-meetings", category_id: "spirituality", name: "Prepare for congregation meetings", description: "Meeting preparation", image_key: "prayer", supports_timer: true, display_order: 58 },
  { id: "attend-meetings", category_id: "spirituality", name: "Attend religious meetings", description: "Community worship", image_key: "prayer", supports_timer: true, display_order: 59 },
  { id: "meditate-scripture", category_id: "spirituality", name: "Meditate on a scripture", description: "Deep reflection on scripture", image_key: "bible-reading", supports_timer: true, display_order: 60 },
  { id: "memorize-scriptures", category_id: "spirituality", name: "Memorize scriptures", description: "Internalize sacred texts", image_key: "bible-reading", supports_timer: true, display_order: 61 },
  { id: "express-gratitude-god", category_id: "spirituality", name: "Express gratitude to God", description: "Thankful prayer", image_key: "prayer", supports_timer: true, display_order: 62 },
  { id: "reflect-spiritual-goals", category_id: "spirituality", name: "Reflect on spiritual goals", description: "Spiritual growth planning", image_key: "journaling", supports_timer: true, display_order: 63 },
  { id: "share-encouragement", category_id: "spirituality", name: "Share encouraging thoughts", description: "Uplift others", image_key: "prayer", supports_timer: false, display_order: 64 },
  { id: "ministry", category_id: "spirituality", name: "Participate in ministry", description: "Service and outreach", image_key: "prayer", supports_timer: true, display_order: 65 },
  { id: "spiritual-discussions", category_id: "spirituality", name: "Listen to spiritual discussions", description: "Learn from others", image_key: "podcast", supports_timer: true, display_order: 66 },
  { id: "review-spiritual-progress", category_id: "spirituality", name: "Review personal spiritual progress", description: "Self-reflection", image_key: "journaling", supports_timer: true, display_order: 67 },
  { id: "practice-forgiveness", category_id: "spirituality", name: "Practise forgiveness", description: "Let go and forgive", image_key: "meditation", supports_timer: true, display_order: 68 },

  // Productivity & Discipline (16 habits)
  { id: "wake-early", category_id: "productivity", name: "Wake up early", description: "Start the day with purpose", image_key: "morning-routine", supports_timer: false, display_order: 69 },
  { id: "make-bed", category_id: "productivity", name: "Make the bed", description: "Start with a small win", image_key: "cleaning", supports_timer: false, display_order: 70 },
  { id: "plan-day", category_id: "productivity", name: "Plan the day", description: "Daily planning", image_key: "planning", supports_timer: true, display_order: 71 },
  { id: "todo-list", category_id: "productivity", name: "Write a to-do list", description: "Organize tasks", image_key: "planning", supports_timer: false, display_order: 72 },
  { id: "review-goals", category_id: "productivity", name: "Review daily goals", description: "Stay focused on priorities", image_key: "planning", supports_timer: true, display_order: 73 },
  { id: "important-task-first", category_id: "productivity", name: "Complete the most important task first", description: "Eat the frog", image_key: "planning", supports_timer: true, display_order: 74 },
  { id: "deep-work", category_id: "productivity", name: "Practise deep work", description: "Focused work sessions", image_key: "studying", supports_timer: true, display_order: 75 },
  { id: "avoid-procrastination", category_id: "productivity", name: "Avoid procrastination", description: "Take action now", image_key: "planning", supports_timer: false, display_order: 76 },
  { id: "organize-workspace", category_id: "productivity", name: "Keep the workspace organized", description: "Clean work environment", image_key: "cleaning", supports_timer: false, display_order: 77 },
  { id: "journal", category_id: "productivity", name: "Journal daily", description: "Reflect and process", image_key: "journaling", supports_timer: true, display_order: 78, time_required: "medium", difficulty: "easy", tags: ["reflection", "mental-health", "writing"] },
  { id: "review-weekly", category_id: "productivity", name: "Review weekly progress", description: "Weekly reflection", image_key: "planning", supports_timer: true, display_order: 79 },
  { id: "time-blocking", category_id: "productivity", name: "Practise time blocking", description: "Structured schedule", image_key: "planning", supports_timer: true, display_order: 80 },
  { id: "limit-distractions", category_id: "productivity", name: "Limit distractions", description: "Stay focused", image_key: "meditation", supports_timer: false, display_order: 81 },
  { id: "organize-files", category_id: "productivity", name: "Organize digital files", description: "Digital declutter", image_key: "cleaning", supports_timer: false, display_order: 82 },
  { id: "reflect-day", category_id: "productivity", name: "Reflect on the day's activities", description: "Daily review", image_key: "journaling", supports_timer: true, display_order: 83 },
  { id: "prepare-tomorrow", category_id: "productivity", name: "Prepare for tomorrow", description: "Evening preparation", image_key: "planning", supports_timer: true, display_order: 84 },

  // Mental Health & Emotional Wellbeing (14 habits)
  { id: "gratitude", category_id: "mental-health", name: "Practise gratitude", description: "Appreciate the good", image_key: "gratitude", supports_timer: true, display_order: 85, time_required: "quick", difficulty: "easy", tags: ["mindfulness", "positivity", "mental-health"] },
  { id: "write-thoughts", category_id: "mental-health", name: "Write down your thoughts", description: "Process emotions", image_key: "journaling", supports_timer: true, display_order: 86 },
  { id: "mindfulness", category_id: "mental-health", name: "Practise mindfulness", description: "Present moment awareness", image_key: "meditation", supports_timer: true, display_order: 87 },
  { id: "time-silence", category_id: "mental-health", name: "Spend time in silence", description: "Quiet reflection", image_key: "meditation", supports_timer: true, display_order: 88 },
  { id: "take-breaks", category_id: "mental-health", name: "Take breaks", description: "Rest and recharge", image_key: "meditation", supports_timer: false, display_order: 89 },
  { id: "time-outdoors", category_id: "mental-health", name: "Spend time outdoors", description: "Connect with nature", image_key: "walking", supports_timer: true, display_order: 90 },
  { id: "positive-self-talk", category_id: "mental-health", name: "Practise positive self-talk", description: "Encourage yourself", image_key: "gratitude", supports_timer: false, display_order: 91 },
  { id: "reflect-emotions", category_id: "mental-health", name: "Reflect on emotions", description: "Emotional awareness", image_key: "journaling", supports_timer: true, display_order: 92 },
  { id: "reduce-social-media", category_id: "mental-health", name: "Reduce social media consumption", description: "Digital wellness", image_key: "meditation", supports_timer: false, display_order: 93 },
  { id: "disconnect-tech", category_id: "mental-health", name: "Disconnect from technology", description: "Tech-free time", image_key: "meditation", supports_timer: true, display_order: 94 },
  { id: "practice-patience", category_id: "mental-health", name: "Practise patience", description: "Cultivate calm", image_key: "meditation", supports_timer: false, display_order: 95 },
  { id: "enjoyable-activity", category_id: "mental-health", name: "Spend time doing something enjoyable", description: "Joy and pleasure", image_key: "creativity", supports_timer: true, display_order: 96 },
  { id: "reflect-achievements", category_id: "mental-health", name: "Reflect on personal achievements", description: "Celebrate wins", image_key: "gratitude", supports_timer: true, display_order: 97 },
  { id: "stress-management", category_id: "mental-health", name: "Practise stress management", description: "Cope with stress", image_key: "meditation", supports_timer: true, display_order: 98 },

  // Sleep & Recovery (9 habits)
  { id: "sleep-early", category_id: "sleep", name: "Sleep early", description: "Get adequate rest", image_key: "sleeping", supports_timer: false, display_order: 99, time_required: "quick", difficulty: "easy", tags: ["rest", "health", "recovery"] },
  { id: "wake-consistent", category_id: "sleep", name: "Wake up at a consistent time", description: "Regular sleep schedule", image_key: "sleeping", supports_timer: false, display_order: 100 },
  { id: "bedtime-routine", category_id: "sleep", name: "Maintain a bedtime routine", description: "Wind down ritual", image_key: "sleeping", supports_timer: true, display_order: 101 },
  { id: "no-screens-bed", category_id: "sleep", name: "Avoid screens before bed", description: "Better sleep quality", image_key: "sleeping", supports_timer: false, display_order: 102 },
  { id: "consistent-schedule", category_id: "sleep", name: "Keep a consistent sleep schedule", description: "Circadian rhythm", image_key: "sleeping", supports_timer: false, display_order: 103 },
  { id: "adequate-rest", category_id: "sleep", name: "Take adequate rest", description: "Recovery time", image_key: "sleeping", supports_timer: false, display_order: 104 },
  { id: "no-late-caffeine", category_id: "sleep", name: "Avoid late-night caffeine", description: "Sleep-friendly habits", image_key: "sleeping", supports_timer: false, display_order: 105 },
  { id: "tidy-bedroom", category_id: "sleep", name: "Keep the bedroom tidy", description: "Peaceful sleep environment", image_key: "cleaning", supports_timer: false, display_order: 106 },
  { id: "relaxation-before-sleep", category_id: "sleep", name: "Practise relaxation before sleeping", description: "Calm before rest", image_key: "meditation", supports_timer: true, display_order: 107 },

  // Relationships & Social Connection (13 habits)
  { id: "call-family", category_id: "relationships", name: "Call a family member", description: "Stay connected with family", image_key: "relationships", supports_timer: false, display_order: 108 },
  { id: "check-friend", category_id: "relationships", name: "Check on a friend", description: "Show you care", image_key: "relationships", supports_timer: false, display_order: 109 },
  { id: "quality-time-family", category_id: "relationships", name: "Spend quality time with family", description: "Family bonding", image_key: "relationships", supports_timer: true, display_order: 110 },
  { id: "meaningful-conversations", category_id: "relationships", name: "Have meaningful conversations", description: "Deep connections", image_key: "relationships", supports_timer: true, display_order: 111 },
  { id: "express-appreciation", category_id: "relationships", name: "Express appreciation", description: "Show gratitude to others", image_key: "gratitude", supports_timer: false, display_order: 112 },
  { id: "listen-attentively", category_id: "relationships", name: "Listen attentively", description: "Active listening", image_key: "relationships", supports_timer: false, display_order: 113 },
  { id: "help-someone", category_id: "relationships", name: "Help someone", description: "Acts of service", image_key: "relationships", supports_timer: false, display_order: 114 },
  { id: "reach-old-friend", category_id: "relationships", name: "Reach out to an old friend", description: "Reconnect", image_key: "relationships", supports_timer: false, display_order: 115 },
  { id: "time-loved-ones", category_id: "relationships", name: "Spend time with loved ones", description: "Nurture relationships", image_key: "relationships", supports_timer: true, display_order: 116 },
  { id: "active-listening", category_id: "relationships", name: "Practise active listening", description: "Better communication", image_key: "relationships", supports_timer: false, display_order: 117 },
  { id: "send-encouragement", category_id: "relationships", name: "Send encouraging messages", description: "Uplift others", image_key: "relationships", supports_timer: false, display_order: 118 },
  { id: "act-kindness", category_id: "relationships", name: "Perform an act of kindness", description: "Spread kindness", image_key: "relationships", supports_timer: false, display_order: 119 },
  { id: "maintain-connections", category_id: "relationships", name: "Maintain social connections", description: "Stay connected", image_key: "relationships", supports_timer: false, display_order: 120 },

  // Career & Professional Development (15 habits)
  { id: "learn-professional-skill", category_id: "career", name: "Learn a professional skill", description: "Career development", image_key: "studying", supports_timer: true, display_order: 121 },
  { id: "practice-excel", category_id: "career", name: "Practise Excel", description: "Spreadsheet skills", image_key: "coding", supports_timer: true, display_order: 122 },
  { id: "learn-programming", category_id: "career", name: "Learn programming", description: "Coding skills", image_key: "coding", supports_timer: true, display_order: 123 },
  { id: "study-ai", category_id: "career", name: "Study artificial intelligence", description: "AI knowledge", image_key: "coding", supports_timer: true, display_order: 124 },
  { id: "learn-financial-analysis", category_id: "career", name: "Learn financial analysis", description: "Financial skills", image_key: "studying", supports_timer: true, display_order: 125 },
  { id: "study-engineering", category_id: "career", name: "Study engineering principles", description: "Technical knowledge", image_key: "studying", supports_timer: true, display_order: 126 },
  { id: "practice-technical-writing", category_id: "career", name: "Practise technical writing", description: "Communication skills", image_key: "journaling", supports_timer: true, display_order: 127 },
  { id: "update-cv", category_id: "career", name: "Update your CV", description: "Career readiness", image_key: "planning", supports_timer: false, display_order: 128 },
  { id: "build-portfolio", category_id: "career", name: "Build a professional portfolio", description: "Showcase work", image_key: "coding", supports_timer: true, display_order: 129 },
  { id: "network", category_id: "career", name: "Network with professionals", description: "Build connections", image_key: "relationships", supports_timer: true, display_order: 130 },
  { id: "study-industry", category_id: "career", name: "Study industry developments", description: "Stay current", image_key: "reading", supports_timer: true, display_order: 131 },
  { id: "practice-problem-solving", category_id: "career", name: "Practise problem-solving", description: "Critical thinking", image_key: "puzzles", supports_timer: true, display_order: 132 },
  { id: "personal-project", category_id: "career", name: "Work on a personal project", description: "Side projects", image_key: "coding", supports_timer: true, display_order: 133 },
  { id: "improve-communication", category_id: "career", name: "Improve communication skills", description: "Better expression", image_key: "public-speaking", supports_timer: true, display_order: 134 },
  { id: "learn-project-management", category_id: "career", name: "Learn project management", description: "Leadership skills", image_key: "planning", supports_timer: true, display_order: 135 },

  // Financial Discipline (13 habits)
  { id: "track-expenses", category_id: "finance", name: "Track daily expenses", description: "Monitor spending", image_key: "finance", supports_timer: false, display_order: 136 },
  { id: "review-spending", category_id: "finance", name: "Review spending", description: "Analyze expenses", image_key: "finance", supports_timer: true, display_order: 137 },
  { id: "save-money", category_id: "finance", name: "Save money", description: "Build savings", image_key: "finance", supports_timer: false, display_order: 138 },
  { id: "update-budget", category_id: "finance", name: "Update your budget", description: "Financial planning", image_key: "planning", supports_timer: true, display_order: 139 },
  { id: "review-financial-goals", category_id: "finance", name: "Review financial goals", description: "Stay on track", image_key: "planning", supports_timer: true, display_order: 140 },
  { id: "track-income", category_id: "finance", name: "Track income", description: "Monitor earnings", image_key: "finance", supports_timer: false, display_order: 141 },
  { id: "avoid-impulse", category_id: "finance", name: "Avoid impulse purchases", description: "Mindful spending", image_key: "finance", supports_timer: false, display_order: 142 },
  { id: "read-finance", category_id: "finance", name: "Read about personal finance", description: "Financial literacy", image_key: "reading", supports_timer: true, display_order: 143 },
  { id: "review-subscriptions", category_id: "finance", name: "Review subscriptions", description: "Cut unnecessary costs", image_key: "finance", supports_timer: false, display_order: 144 },
  { id: "emergency-savings", category_id: "finance", name: "Set aside emergency savings", description: "Financial security", image_key: "finance", supports_timer: false, display_order: 145 },
  { id: "review-debts", category_id: "finance", name: "Review debts", description: "Debt management", image_key: "finance", supports_timer: true, display_order: 146 },
  { id: "learn-investing", category_id: "finance", name: "Learn about investing", description: "Wealth building", image_key: "studying", supports_timer: true, display_order: 147 },
  { id: "plan-monthly-expenses", category_id: "finance", name: "Plan monthly expenses", description: "Monthly budgeting", image_key: "planning", supports_timer: true, display_order: 148 },

  // Creativity & Hobbies (15 habits)
  { id: "draw", category_id: "creativity", name: "Draw", description: "Visual art", image_key: "drawing", supports_timer: true, display_order: 149 },
  { id: "paint", category_id: "creativity", name: "Paint", description: "Painting", image_key: "painting", supports_timer: true, display_order: 150 },
  { id: "write-creatively", category_id: "creativity", name: "Write creatively", description: "Creative writing", image_key: "journaling", supports_timer: true, display_order: 151 },
  { id: "photography", category_id: "creativity", name: "Practise photography", description: "Capture moments", image_key: "photography", supports_timer: true, display_order: 152 },
  { id: "play-instrument", category_id: "creativity", name: "Play a musical instrument", description: "Musical practice", image_key: "music", supports_timer: true, display_order: 153 },
  { id: "sing", category_id: "creativity", name: "Sing", description: "Vocal expression", image_key: "music", supports_timer: true, display_order: 154 },
  { id: "graphic-design", category_id: "creativity", name: "Learn graphic design", description: "Visual design", image_key: "coding", supports_timer: true, display_order: 155 },
  { id: "video-editing", category_id: "creativity", name: "Practise video editing", description: "Video production", image_key: "coding", supports_timer: true, display_order: 156 },
  { id: "diy-project", category_id: "creativity", name: "Work on a DIY project", description: "Hands-on creation", image_key: "creativity", supports_timer: true, display_order: 157 },
  { id: "garden", category_id: "creativity", name: "Garden", description: "Grow plants", image_key: "gardening", supports_timer: true, display_order: 158 },
  { id: "cook-recipe", category_id: "creativity", name: "Cook a new recipe", description: "Culinary exploration", image_key: "cooking", supports_timer: true, display_order: 159 },
  { id: "learn-craft", category_id: "creativity", name: "Learn a craft", description: "Handcraft skills", image_key: "creativity", supports_timer: true, display_order: 160 },
  { id: "design", category_id: "creativity", name: "Design something", description: "Creative design", image_key: "coding", supports_timer: true, display_order: 161 },
  { id: "creative-writing", category_id: "creativity", name: "Practise creative writing", description: "Storytelling", image_key: "journaling", supports_timer: true, display_order: 162 },
  { id: "explore-hobby", category_id: "creativity", name: "Explore a new hobby", description: "Try something new", image_key: "creativity", supports_timer: true, display_order: 163 },

  // Home & Personal Maintenance (14 habits)
  { id: "clean-room", category_id: "home", name: "Clean the room", description: "Tidy living space", image_key: "cleaning", supports_timer: false, display_order: 164 },
  { id: "wash-dishes", category_id: "home", name: "Wash dishes", description: "Kitchen cleanliness", image_key: "cleaning", supports_timer: false, display_order: 165 },
  { id: "laundry", category_id: "home", name: "Do laundry", description: "Clean clothes", image_key: "cleaning", supports_timer: false, display_order: 166 },
  { id: "organize-clothes", category_id: "home", name: "Organize clothes", description: "Wardrobe organization", image_key: "cleaning", supports_timer: false, display_order: 167 },
  { id: "clean-bathroom", category_id: "home", name: "Clean the bathroom", description: "Bathroom hygiene", image_key: "cleaning", supports_timer: false, display_order: 168 },
  { id: "water-plants", category_id: "home", name: "Water plants", description: "Plant care", image_key: "gardening", supports_timer: false, display_order: 169 },
  { id: "organize-workspace-home", category_id: "home", name: "Organize the workspace", description: "Productive environment", image_key: "cleaning", supports_timer: false, display_order: 170 },
  { id: "declutter", category_id: "home", name: "Declutter belongings", description: "Minimalism", image_key: "cleaning", supports_timer: false, display_order: 171 },
  { id: "personal-hygiene", category_id: "home", name: "Maintain personal hygiene", description: "Self-care", image_key: "cleaning", supports_timer: false, display_order: 172 },
  { id: "skincare", category_id: "home", name: "Follow a skincare routine", description: "Skin health", image_key: "cleaning", supports_timer: true, display_order: 173 },
  { id: "brush-floss", category_id: "home", name: "Brush and floss teeth", description: "Dental health", image_key: "cleaning", supports_timer: false, display_order: 174 },
  { id: "prepare-clothes", category_id: "home", name: "Prepare clothes for tomorrow", description: "Evening prep", image_key: "cleaning", supports_timer: false, display_order: 175 },
  { id: "maintain-equipment", category_id: "home", name: "Maintain household equipment", description: "Home maintenance", image_key: "cleaning", supports_timer: false, display_order: 176 },
  { id: "clean-shoes", category_id: "home", name: "Clean your shoes", description: "Footwear care", image_key: "cleaning", supports_timer: false, display_order: 177 },
];

/** Get all categories */
export function getCategories(): CatalogCategory[] {
  return CATALOG_CATEGORIES;
}

/** Get habits for a specific category */
export function getHabitsByCategory(categoryId: string): CatalogHabit[] {
  return CATALOG_HABITS.filter(h => h.category_id === categoryId)
    .sort((a, b) => a.display_order - b.display_order);
}

/** Search habits by name or description */
/** Common synonyms for better search matching */
const SEARCH_SYNONYMS: Record<string, string[]> = {
  "workout": ["exercise", "gym", "fitness", "training"],
  "exercise": ["workout", "gym", "fitness", "training"],
  "gym": ["workout", "exercise", "fitness", "training"],
  "fitness": ["workout", "exercise", "gym", "training"],
  "mindful": ["meditation", "mindfulness", "awareness"],
  "meditation": ["mindful", "mindfulness", "awareness"],
  "read": ["reading", "book", "study"],
  "reading": ["read", "book", "study"],
  "book": ["read", "reading", "study"],
  "write": ["writing", "journal", "diary"],
  "writing": ["write", "journal", "diary"],
  "journal": ["write", "writing", "diary"],
  "water": ["hydration", "drink", "fluid"],
  "hydration": ["water", "drink", "fluid"],
  "drink": ["water", "hydration", "fluid"],
  "sleep": ["rest", "bed", "night"],
  "rest": ["sleep", "relax", "recovery"],
  "healthy": ["nutrition", "diet", "wellness"],
  "nutrition": ["healthy", "diet", "food"],
  "food": ["nutrition", "eat", "meal", "diet"],
  "eat": ["food", "nutrition", "meal"],
  "meal": ["food", "nutrition", "eat"],
  "clean": ["cleaning", "tidy", "organize"],
  "cleaning": ["clean", "tidy", "organize"],
  "organize": ["clean", "cleaning", "tidy", "plan"],
  "plan": ["planning", "organize", "schedule"],
  "planning": ["plan", "organize", "schedule"],
  "schedule": ["plan", "planning", "organize"],
  "study": ["learn", "education", "read"],
  "learn": ["study", "education", "knowledge"],
  "education": ["learn", "study", "knowledge"],
  "walk": ["walking", "stroll", "hike"],
  "walking": ["walk", "stroll", "hike"],
  "run": ["running", "jog", "cardio"],
  "running": ["run", "jog", "cardio"],
  "jog": ["run", "running", "cardio"],
  "cardio": ["run", "running", "jog", "exercise"],
};

export function searchHabits(query: string): CatalogHabit[] {
  const q = query.toLowerCase().trim();
  if (!q) return CATALOG_HABITS;
  
  // Get synonyms for the query
  const searchTerms = new Set<string>([q]);
  
  // Add direct synonyms
  if (SEARCH_SYNONYMS[q]) {
    SEARCH_SYNONYMS[q].forEach(term => searchTerms.add(term.toLowerCase()));
  }
  
  // Check if query matches any synonym key partially
  Object.entries(SEARCH_SYNONYMS).forEach(([key, synonyms]) => {
    if (q.includes(key) || key.includes(q)) {
      searchTerms.add(key.toLowerCase());
      synonyms.forEach(term => searchTerms.add(term.toLowerCase()));
    }
  });
  
  return CATALOG_HABITS.filter(h => {
    const nameLower = h.name.toLowerCase();
    const descLower = h.description.toLowerCase();
    const tagsLower = h.tags?.map(t => t.toLowerCase()) || [];
    
    // Check if any search term matches
    return Array.from(searchTerms).some(term => 
      nameLower.includes(term) ||
      descLower.includes(term) ||
      tagsLower.some(tag => tag.includes(term) || term.includes(tag))
    );
  });
}

/** Get search suggestions based on partial query */
export function getSearchSuggestions(query: string, limit: number = 5): string[] {
  const q = query.toLowerCase().trim();
  if (!q || q.length < 2) return [];
  
  const suggestions = new Set<string>();
  
  // Collect matching habit names
  CATALOG_HABITS.forEach(h => {
    const nameLower = h.name.toLowerCase();
    if (nameLower.includes(q)) {
      suggestions.add(h.name);
    }
    
    // Add matching tags
    h.tags?.forEach(tag => {
      if (tag.toLowerCase().includes(q)) {
        suggestions.add(tag);
      }
    });
  });
  
  // Add matching synonyms
  Object.entries(SEARCH_SYNONYMS).forEach(([key, synonyms]) => {
    if (key.includes(q)) {
      suggestions.add(key);
    }
    synonyms.forEach(syn => {
      if (syn.toLowerCase().includes(q)) {
        suggestions.add(syn);
      }
    });
  });
  
  return Array.from(suggestions).slice(0, limit);
}

/** Get habit by ID */
export function getHabitById(id: string): CatalogHabit | undefined {
  return CATALOG_HABITS.find(h => h.id === id);
}

/** Get category by ID */
export function getCategoryById(id: string): CatalogCategory | undefined {
  return CATALOG_CATEGORIES.find(c => c.id === id);
}

/** Get popular/featured habits (diverse selection across categories) */
export function getPopularHabits(count: number = 8): CatalogHabit[] {
  // Curated list of popular habit IDs from different categories
  const popularIds = [
    "read-book",      // Reading
    "exercise",       // Fitness
    "meditation",     // Mental Health
    "drink-water",    // Nutrition
    "journal",        // Productivity
    "sleep-early",    // Sleep
    "yoga",           // Fitness
    "gratitude",      // Mental Health
    "walking",        // Fitness
    "plan-day",       // Productivity
  ];
  
  return popularIds
    .slice(0, count)
    .map(id => CATALOG_HABITS.find(h => h.id === id))
    .filter((h): h is CatalogHabit => h !== undefined);
}

/** Filter habits by criteria */
export function filterHabits(filters: {
  category?: string;
  timerSupport?: boolean;
  timeRequired?: "quick" | "medium" | "long";
  difficulty?: "easy" | "moderate" | "challenging";
  tags?: string[];
}): CatalogHabit[] {
  let results = [...CATALOG_HABITS];
  
  if (filters.category) {
    results = results.filter(h => h.category_id === filters.category);
  }
  
  if (filters.timerSupport !== undefined) {
    results = results.filter(h => h.supports_timer === filters.timerSupport);
  }
  
  if (filters.timeRequired) {
    results = results.filter(h => h.time_required === filters.timeRequired);
  }
  
  if (filters.difficulty) {
    results = results.filter(h => h.difficulty === filters.difficulty);
  }
  
  if (filters.tags && filters.tags.length > 0) {
    results = results.filter(h => 
      h.tags && filters.tags!.some(tag => h.tags!.includes(tag))
    );
  }
  
  return results.sort((a, b) => a.display_order - b.display_order);
}
