const mongoose = require('mongoose');
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const Chat = require('../models/Chat');

const MONGO_URI = process.env.MONGODB_URI;

if (!MONGO_URI) {
  console.error('MONGODB_URI is not set in .env');
  process.exit(1);
}

const SUPPORT_GROUPS = [
  {
    chatName: 'Anxiety Support Circle',
    description: 'A safe space for those dealing with anxiety. Share your experiences, coping techniques, and support each other through anxious moments.',
    category: 'anxiety',
    tags: ['anxiety', 'coping', 'breathing', 'support'],
    rules: 'Be kind and patient. No judgment. What is shared here stays here.',
    privacy: 'public',
    maxMembers: 100,
  },
  {
    chatName: 'Depression & Mood Support',
    description: 'For anyone navigating depression. You are not alone. Share your feelings, celebrate small wins, and find strength in community.',
    category: 'depression',
    tags: ['depression', 'mood', 'healing', 'community'],
    rules: 'Be respectful. Avoid toxic positivity. Validate feelings before offering advice.',
    privacy: 'public',
    maxMembers: 100,
  },
  {
    chatName: 'Stress Management Hub',
    description: 'Practical stress relief strategies and mutual support for students and young adults dealing with academic, work, or life pressures.',
    category: 'stress',
    tags: ['stress', 'burnout', 'time-management', 'relaxation'],
    rules: 'Share what works for you. Respect boundaries. No pressure to share more than comfortable.',
    privacy: 'public',
    maxMembers: 100,
  },
  {
    chatName: 'Mindfulness & Meditation',
    description: 'Explore mindfulness practices together. Guided meditations, breathing exercises, and present-moment awareness for mental clarity.',
    category: 'mindfulness',
    tags: ['mindfulness', 'meditation', 'breathing', 'calm'],
    rules: 'All experience levels welcome. Be supportive of beginners. No spiritual gatekeeping.',
    privacy: 'public',
    maxMembers: 100,
  },
  {
    chatName: 'Relationship Support Network',
    description: 'Navigate friendships, family dynamics, and romantic relationships with support from others who understand.',
    category: 'relationships',
    tags: ['relationships', 'boundaries', 'communication', 'family'],
    rules: 'Respect privacy. No sharing others personal information. Focus on healthy boundaries.',
    privacy: 'public',
    maxMembers: 80,
  },
  {
    chatName: 'Self-Care Warriors',
    description: 'Building and maintaining self-care routines together. Share tips, celebrate consistency, and support each other on tough days.',
    category: 'self-care',
    tags: ['self-care', 'routines', 'wellness', 'habits'],
    rules: 'Self-care looks different for everyone. No shaming. Small steps count.',
    privacy: 'public',
    maxMembers: 100,
  },
  {
    chatName: 'Trauma Recovery Space',
    description: 'A gentle, understanding space for those on the healing journey from trauma. You deserve support and compassion.',
    category: 'trauma',
    tags: ['trauma', 'recovery', 'healing', 'safety'],
    rules: 'Trigger warnings are mandatory. Be extra gentle. No pressuring anyone to share their story.',
    privacy: 'private',
    maxMembers: 50,
  },
  {
    chatName: 'Addiction Recovery Community',
    description: 'Supporting each other through recovery from addiction. Every day sober is a victory worth celebrating.',
    category: 'addiction',
    tags: ['addiction', 'recovery', 'sobriety', 'strength'],
    rules: 'Respect each journey. No triggering details. Focus on hope and progress.',
    privacy: 'private',
    maxMembers: 50,
  },
  {
    chatName: 'Parenting & Family Wellness',
    description: 'For parents and caregivers navigating the challenges of raising children while maintaining their own mental health.',
    category: 'parenting',
    tags: ['parenting', 'family', 'children', 'caregivers'],
    rules: 'Be supportive. No unsolicited advice unless asked. Acknowledge that parenting is hard.',
    privacy: 'public',
    maxMembers: 80,
  },
  {
    chatName: 'Work-Life Balance Club',
    description: 'Struggling with work-life balance? Share strategies, vent about pressures, and find support for maintaining boundaries.',
    category: 'work-life',
    tags: ['work-life', 'balance', 'burnout', 'boundaries'],
    rules: 'Respect different work situations. No comparing struggles. Support over solutions.',
    privacy: 'public',
    maxMembers: 100,
  },
];

async function seedGroups() {
  try {
    console.log('Starting support group seeding...');
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');

    const existingCount = await Chat.countDocuments({ isPermanent: true });
    if (existingCount > 0) {
      console.log(`Found ${existingCount} existing permanent groups. Skipping seed.`);
      await mongoose.disconnect();
      return;
    }

    console.log('Creating 10 permanent support groups...');
    const groups = SUPPORT_GROUPS.map(g => ({
      ...g,
      isGroupChat: true,
      isPermanent: true,
      users: [],
    }));

    const created = await Chat.insertMany(groups);
    console.log(`Created ${created.length} support groups:`);
    created.forEach(g => console.log(`  - ${g.chatName} (${g.category})`));

    await mongoose.disconnect();
    console.log('Seeding completed!');
  } catch (err) {
    console.error('Seeding failed:', err);
    process.exit(1);
  }
}

seedGroups();
