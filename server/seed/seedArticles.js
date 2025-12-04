// server/seed/seedArticles.js
const mongoose = require('mongoose');
require('dotenv').config();
const Article = require('../models/Article');

const MONGO_URI = process.env.MONGODB_URI;

if (!MONGO_URI) {
  console.error('❌ MONGODB_URI is not set in .env');
  process.exit(1);
}

// A small library of realistic, supportive articles
const REAL_ARTICLES = [
  {
    title: 'What Is Anxiety and When Should You Worry?',
    category: 'anxiety',
    tags: ['anxiety', 'mental-health', 'coping'],
    excerpt:
      'Learn the difference between everyday worry and an anxiety disorder, and what you can do when your thoughts feel out of control.',
    featuredImage:
      'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?w=800',
    content: `
**This article is for education and support only. It is not a diagnosis and not a substitute for professional care.**

Everyone feels anxious sometimes — before an exam, a job interview, or a difficult conversation. This kind of anxiety can actually be helpful because it prepares your body to respond to challenges.

However, anxiety becomes a problem when:
- It shows up **very often**, even when there is no clear danger.
- It makes it hard to **sleep**, **concentrate**, or **enjoy** things you used to like.
- You start avoiding people, places, or situations out of fear.
- Your body feels on edge most of the time (heart racing, sweaty hands, restlessness).

### Practical steps you can try

1. **Name what you’re feeling.**  
   Instead of “I’m going crazy,” try: “I’m noticing anxious thoughts right now.” Naming the feeling can reduce its power.

2. **Slow your breathing.**  
   - Inhale through your nose for 4 seconds  
   - Hold for 4 seconds  
   - Exhale slowly through your mouth for 6–8 seconds  
   Repeat this 5–10 times. Your nervous system responds directly to your breathing.

3. **Ground yourself in the present.**  
   Try the 5–4–3–2–1 method:  
   - 5 things you can see  
   - 4 things you can feel  
   - 3 things you can hear  
   - 2 things you can smell  
   - 1 thing you can taste  

4. **Limit your worry window.**  
   If you tend to overthink, give yourself a “worry window” — for example, 15 minutes in the evening to write out your worries and possible solutions. Outside that window, gently remind yourself: “I’ll come back to this later.”

### When to seek professional help

Please reach out to a mental health professional, doctor, or trusted adult if:
- Your anxiety makes it hard to go to school, work, or leave the house.
- You experience frequent panic attacks.
- You use alcohol, drugs, or self-harm to cope with anxiety.
- You have thoughts like “Life would be easier if I wasn’t here.”

You are not weak or broken for feeling anxious. Anxiety is common, **treatable**, and you deserve support.
    `.trim()
  },
  {
    title: 'Building a Simple Self-Care Routine You Can Actually Stick To',
    category: 'self-care',
    tags: ['self-care', 'daily-routine', 'wellness'],
    featuredImage:
      'https://images.unsplash.com/photo-1507537297725-24a1c029d3ca?w=800',
    excerpt:
      'Self-care is not selfish or fancy. It’s about small, consistent habits that help your mind and body recharge.',
    content: `
**Self-care is not selfish. It is maintenance.** You don’t wait for your phone battery to hit 0% before you look for a charger — your mind and body are the same.

The problem is that many people imagine self-care as expensive spa days or long vacations. In reality, the most powerful self-care habits are simple, repeatable things you can do on ordinary days.

### Step 1: Check the basics

Before anything else, ask:
- Am I sleeping at least 6–8 hours most nights?
- Have I eaten something with actual nutrients today?
- Have I drunk enough water?
- Have I moved my body, even a little?

You don’t have to “perfect” all of these, but improving even one will support your mental health.

### Step 2: Choose one small habit in each area

Try picking **one** habit from each category:

- **Body:** Stretch for 3 minutes after you wake up.
- **Mind:** Spend 5 minutes breathing or journaling about how your day went.
- **Connection:** Send one honest message to a friend or family member (“Hey, I’ve been feeling…“).
- **Joy:** Do one tiny thing that you enjoy (music, drawing, walking, sunlight).

Keep it small enough that your brain can’t say, “This is too much.”

### Step 3: Remove guilt

You are not lazy for needing rest. You are a human being with limits.

Instead of “I did nothing today,” try:
- “My body needed rest today.”  
- “I am allowed to recover.”  

### When to ask for more help

If you feel exhausted no matter what you do, or self-care feels impossible because of sadness, anxiety, or stress, consider talking to:
- A counselor
- A trusted teacher, mentor, or community leader
- A doctor or mental health professional

Self-care is easier when you are not carrying everything alone.
    `.trim()
  },
  {
    title: 'Understanding Depression: Why You’re Not Just “Being Dramatic”',
    category: 'depression',
    tags: ['depression', 'mood', 'mental-health'],
    featuredImage:
      'https://images.unsplash.com/photo-1502784444185-efb1e1c4b414?w=800',
    excerpt:
      'Depression is more than sadness. It can affect your sleep, energy, motivation, and sense of hope—but it is treatable.',
    content: `
Many people grow up hearing “just be positive,” “other people have it worse,” or “you’re overreacting.”  
These messages can make it hard to recognize when you’re actually dealing with **depression**.

Depression can look like:
- Feeling empty, numb, or hopeless most days
- Losing interest in activities you used to enjoy
- Sleeping too much or too little
- Eating much more or much less than usual
- Moving and thinking more slowly, or feeling restless inside
- Having thoughts that life isn’t worth living

### Things that might help, step by step

1. **Remove the shame.**  
   Depression is not a personal failure. It is influenced by biology, life experiences, stress, and environment.

2. **Create a tiny daily goal.**  
   On heavy days, your goal might be:
   - “Get out of bed once and sit by the window”
   - “Take a shower”
   - “Reply to one message”
   Small actions are still progress.

3. **Write your thoughts, then challenge them gently.**  
   If you notice thoughts like “I am useless,” ask:
   - What evidence supports this thought?
   - What evidence goes against it?
   - If a friend felt this way, what would I tell them?

4. **Stay connected, even a little.**  
   Depression tries to isolate you. Even one honest message like “I’m not doing well, but I didn’t want to disappear” can keep a door open.

### When to seek urgent help

If you notice:
- You don’t see a future for yourself
- You are thinking about death, self-harm, or suicide
- You have a plan or feel close to acting on these thoughts

Please reach out **immediately** to:
- A crisis line, emergency service, or local hospital
- A trusted adult, friend, or family member
- A mental health professional

You are not a burden for needing help. Your life has value even on days your brain can’t feel it.
    `.trim()
  },
  {
    title: 'A Gentle Introduction to Mindfulness (No, You Don’t Have to Empty Your Mind)',
    category: 'mindfulness',
    tags: ['mindfulness', 'meditation', 'grounding'],
    featuredImage:
      'https://images.unsplash.com/photo-1517649763962-0c623066013b?w=800',
    excerpt:
      'Mindfulness is about paying kind attention to the present moment, not about having “perfect” thoughts.',
    content: `
Mindfulness has become a popular word, but many people misunderstand it.  
You do **not** have to sit perfectly still, think of nothing, or become a spiritual master.

At its core, mindfulness is:
> Paying gentle, non-judgmental attention to what is happening right now.

### A 2-minute breathing practice

1. Sit or lie down comfortably.
2. Place a hand on your chest or belly.
3. Breathe in through your nose and notice the air moving in.
4. Breathe out slowly through your mouth.
5. When your mind wanders (and it will), gently say “thinking” in your head and bring your focus back to the breath.

You cannot “fail” at this. The practice is the returning, not staying perfectly focused.

### Everyday mindfulness ideas

- **Mindful shower:** Notice the temperature of the water, the smell of the soap, the feeling of water on your skin.
- **Mindful walking:** Feel your feet touching the ground with each step. Notice the sounds and colors around you.
- **Mindful eating:** For the first two bites of your meal, really pay attention to the taste and texture before scrolling your phone.

### Why mindfulness can help

Regular mindfulness practice can:
- Reduce stress and anxiety
- Improve focus
- Help you respond to emotions instead of reacting instantly

It is not a magic cure, but it is a skill. The more you practice, the more available it becomes when life feels intense.
    `.trim()
  },
  {
    title: 'Managing Stress When Life Feels Like Too Much',
    category: 'stress-management',
    tags: ['stress', 'burnout', 'coping'],
    featuredImage:
      'https://images.unsplash.com/photo-1508780709619-79562169bc64?w=800',
    excerpt:
      'Stress is a normal part of life, but chronic stress can wear you down. Learn simple ways to reduce pressure and protect your mental health.',
    content: `
Some stress is normal — deadlines, responsibilities, and changes all create pressure.  
But when stress never seems to stop, your body and mind can begin to struggle.

Signs of chronic stress include:
- Constant tiredness or headaches
- Irritability or frequent anger
- Trouble sleeping or relaxing
- Feeling “on edge” all the time
- Getting sick more often

### 4 practical steps to manage stress

1. **Do a brain dump.**  
   Take 5–10 minutes to write down everything that’s worrying you. Don’t organize it; just get it out of your head.

2. **Sort into three lists:**
   - Things I can control
   - Things I can influence
   - Things I cannot control

   Focus your energy on the first two. For the third list, practice letting go and reminding yourself: “This is bigger than me, and that’s okay.”

3. **Break tasks into tiny pieces.**  
   Instead of “finish project,” try:
   - Open the document
   - Write one paragraph
   - Ask one question for clarification

4. **Schedule recovery, not just work.**  
   Add short breaks, movement, or enjoyable activities into your day like they are appointments.

### Who can help?

- A trusted friend or family member
- A mentor, teacher, or community leader
- A counselor or therapist

You do not have to carry every stress alone. Sharing the load is a strength, not a weakness.
    `.trim()
  },
  {
    title: 'Improving Your Sleep to Support Your Mental Health',
    category: 'sleep',
    tags: ['sleep', 'habits', 'well-being'],
    featuredImage:
      'https://images.unsplash.com/photo-1519710164239-da123dc03ef4?w=800',
    excerpt:
      'Good sleep is not a luxury — it is a basic need. Small changes to your routine can improve both sleep and mood.',
    content: `
Poor sleep can make anxiety worse, lower your mood, and make it hard to focus.  
The good news is that even small changes to your habits can make a difference.

### Sleep tips you can try

1. **Create a wind-down routine.**  
   20–30 minutes before bed:
   - Dim the lights
   - Put your phone away if possible
   - Do something calming (reading, stretching, quiet music)

2. **Keep a consistent sleep schedule.**  
   Try to go to bed and wake up at around the same time every day, even on weekends. Your body loves rhythm.

3. **Watch caffeine and screens.**  
   - Avoid caffeine 6 hours before bedtime if you can.
   - Screens and bright light can trick your brain into thinking it’s daytime.

4. **Don’t fight the bed.**  
   If you can’t sleep after 20–30 minutes, get up and do something gentle in another room (read, stretch, breathe) until you feel sleepy again, then return to bed.

### When to talk to someone

If sleep problems:
- Continue for several weeks
- Affect school, work, or relationships
- Come with loud snoring, gasping, or breathing stops

talk to a doctor or mental health professional. Sleep is a foundation; you deserve support in getting it back.
    `.trim()
  },
  {
    title: 'How to Support a Friend Who Is Struggling Emotionally',
    category: 'relationships',
    tags: ['relationships', 'support', 'communication'],
    featuredImage:
      'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=800',
    excerpt:
      'You don’t have to “fix” your friend to be helpful. Often, your presence and listening ear are more powerful than advice.',
    content: `
Watching someone you care about struggle is hard. You might feel helpless, scared of saying the wrong thing, or responsible for making them feel better.

The truth is: you are not a therapist, and you don’t have to be. But you **can** be a supportive, caring presence.

### What you *can* do

1. **Start the conversation gently.**  
   - “I’ve noticed you seem quieter than usual. How have you been feeling?”
   - “I care about you and wanted to check in.”

2. **Listen more than you talk.**  
   You don’t need perfect advice. Try:
   - “That sounds really heavy.”
   - “Thank you for trusting me with this.”
   - “I’m glad you told me.”

3. **Validate their feelings.**  
   Avoid phrases like “it’s not that bad” or “others have it worse.”  
   Instead try: “It makes sense you feel this way after everything you’ve been through.”

4. **Encourage, don’t force, extra help.**  
   You can say:
   - “Have you thought about talking to a counselor or someone you trust about this?”
   - “Would it help if I went with you or helped you find resources?”

### Important boundaries

You are not responsible for:
- Solving all of your friend’s problems
- Being available 24/7
- Sacrificing your own mental health

If you feel overwhelmed by what your friend shares, it is okay (and wise) to reach out to a trusted adult, counselor, or professional for guidance — especially if you’re worried about their safety.
    `.trim()
  },
  {
    title: 'Productivity Without Burning Out: Working With Your Brain, Not Against It',
    category: 'productivity',
    tags: ['productivity', 'habits', 'stress'],
    featuredImage:
      'https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?w=800',
    excerpt:
      'You don’t have to be busy all the time to be valuable. Learn how to get things done without destroying your mental health.',
    content: `
Many people believe productivity is about doing as much as possible all the time.  
In reality, **sustainable** productivity is about working in a way that your brain and body can handle long-term.

### Try the “focus, then rest” cycle

Instead of forcing yourself to work for hours, try:
- 25 minutes of focused work
- 5-minute break

After 3–4 rounds, take a longer 15–30 minute break.  
During breaks, avoid scrolling endlessly — stretch, walk, or drink water instead.

### Prioritize, don’t just list

Instead of writing a huge to-do list, ask:
- What are the **1–3 most important tasks** today?
- What is the **smallest next action** I can take?

For example:
- Instead of “write the assignment,” try “open the document and write one paragraph.”

### Be kind to yourself on low days

Your worth is not the same as your productivity.  
Even if you only complete one small task, that still counts.

If your low energy and lack of motivation last for weeks, it might be more than “laziness” — consider talking to someone about how you feel.
    `.trim()
  },
  {
    title: 'General Mental Wellness: Small Things That Make a Big Difference',
    category: 'general-wellness',
    tags: ['wellness', 'mental-health', 'lifestyle'],
    featuredImage:
      'https://images.unsplash.com/photo-1509223197845-458d87318791?w=800',
    excerpt:
      'You don’t need a perfect life to improve your mental wellness. Tiny habits, repeated over time, can change how you feel day to day.',
    content: `
Mental wellness is not about being happy all the time. It’s about having tools, support, and habits that help you:

- Recover from stress
- Cope with hard emotions
- Find meaning and connection

### Four pillars of mental wellness

1. **Body**  
   - Movement (even 5–10 minutes)  
   - Nutritious food when possible  
   - Regular sleep  

2. **Mind**  
   - Challenging unhelpful thoughts  
   - Learning to pause before reacting  
   - Practicing gratitude or reflection

3. **Connection**  
   - Time with friends, family, or community
   - Sharing honestly with people you trust
   - Asking for help when things feel heavy

4. **Meaning**  
   - Doing things that feel important to you
   - Contributing to something bigger than yourself
   - Exploring your values (what truly matters to you)

You don’t have to fix everything at once. Even **one small habit** from any of these areas can begin to shift your daily experience.
    `.trim()
  }
];

async function seedArticles() {
  try {
    console.log('🚀 Starting article seeding...');
    console.log('🔗 Connecting to MongoDB...');
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB');

    console.log('🗑️  Clearing existing articles...');
    await Article.deleteMany({});

    // Attach defaults the schema expects
    const docs = REAL_ARTICLES.map(a => ({
      ...a,
      isPublished: true,
      isFeatured: false,
      readingTime:
        a.readingTime ||
        Math.max(1, Math.ceil((a.content.split(/\s+/).length || 200) / 200)),
      publishedAt: new Date(),
      updatedAt: new Date()
    }));

    console.log(`📝 Inserting ${docs.length} realistic articles...`);
    const created = await Article.insertMany(docs);

    console.log(`✅ Inserted ${created.length} articles.`);
    console.log('📊 First 5 article titles:');
    created.slice(0, 5).forEach(a => console.log(`   - ${a.title}`));

    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
    console.log('🎉 Seeding completed successfully!');
  } catch (err) {
    console.error('\n❌ Seeding failed:');
    console.error(err);
    process.exit(1);
  }
}

seedArticles();
