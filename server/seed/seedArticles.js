const mongoose = require('mongoose');
const { MONGODB_URI } = require('../config/dotenv.config');
const Article = require('../models/Article');

const articles = [
  {
    title: 'Understanding Anxiety: What Your Brain Is Trying to Tell You',
    content: `Anxiety is one of the most common mental health experiences, yet it remains widely misunderstood. At its core, anxiety is your brain's alarm system — it evolved to keep you safe from danger. But sometimes that alarm goes off when there's no real threat, and that can feel overwhelming.

**What happens in your brain during anxiety?**

When you feel anxious, your amygdala — the brain's threat detection center — activates your fight-or-flight response. This triggers a cascade of physical symptoms: racing heart, shallow breathing, sweating, and muscle tension. These sensations are uncomfortable but not dangerous.

**Common types of anxiety include:**

• Generalized Anxiety Disorder (GAD) — persistent, excessive worry about everyday things
• Social Anxiety — intense fear of being judged or embarrassed in social situations
• Panic Disorder — sudden, intense episodes of fear accompanied by physical symptoms
• Specific Phobias — intense fear triggered by particular objects or situations

**What helps:**

1. Grounding techniques — The 5-4-3-2-1 method (identify 5 things you see, 4 you hear, 3 you touch, 2 you smell, 1 you taste) can bring you back to the present moment.
2. Box breathing — Inhale for 4 counts, hold for 4, exhale for 4, hold for 4. Repeat.
3. Challenge your thoughts — Ask yourself: "Is this worry based on facts or feelings?"
4. Limit caffeine and alcohol — Both can worsen anxiety symptoms.
5. Movement — Even a 10-minute walk can reduce cortisol levels.

Remember: anxiety is not a character flaw. It's a treatable condition, and seeking help is a sign of strength, not weakness.`,
    category: 'anxiety',
    tags: ['anxiety', 'mental-health', 'coping', 'grounding'],
    excerpt: 'Anxiety is your brain\'s alarm system — learn why it happens and practical steps to manage it.',
    isFeatured: true,
    isPublished: true,
    readingTime: 4,
  },
  {
    title: 'The Science of Self-Care: Why Rest Is Not Lazy',
    content: `In a culture that glorifies busyness, rest can feel like a radical act. But science tells us that rest is not a luxury — it's a biological necessity.

**Why your brain needs rest:**

Your brain consumes about 20% of your body's energy, despite being only 2% of your body weight. When you rest, your brain activates the Default Mode Network (DMN), which is responsible for:
- Processing emotions
- Consolidating memories
- Creativity and problem-solving
- Self-reflection

Without adequate rest, your DMN can't function properly, leading to irritability, poor decision-making, and emotional reactivity.

**Types of rest you need:**

1. **Physical rest** — Sleep (7-9 hours for adults) and naps
2. **Mental rest** — Taking breaks from screens, decision-making, and information intake
3. **Emotional rest** — Space to feel your feelings without performing for others
4. **Social rest** — Time alone if you're an introvert, or meaningful connection if you're lonely
5. **Sensory rest** — Reducing noise, light, and stimulation
6. **Creative rest** — Engaging with beauty, nature, or art without producing anything
7. **Spiritual rest** — Connecting with something larger than yourself

**How to start a rest practice:**

• Schedule rest like you schedule meetings
• Start with 15 minutes of "doing nothing" per day
• Turn off notifications during rest periods
• Practice saying "no" to obligations that drain you
• Remember: rest is productive — your body is rebuilding

Self-care isn't face masks and bubble baths (though those can be nice). It's the consistent practice of meeting your own needs so you can show up fully for the things that matter.`,
    category: 'self-care',
    tags: ['self-care', 'rest', 'burnout', 'wellness'],
    isFeatured: true,
    isPublished: true,
    readingTime: 5,
  },
  {
    title: 'Depression Is Not Sadness: Understanding the Difference',
    content: `One of the biggest misconceptions about depression is that it's just "being really sad." In reality, depression is a complex medical condition that affects how you think, feel, and function.

**What depression actually feels like:**

Many people with depression describe it not as sadness, but as numbness — a flat, grey emptiness where colors used to be. Common experiences include:

• Loss of interest in things you used to enjoy
• Difficulty concentrating or making decisions
• Changes in sleep (too much or too little)
• Changes in appetite (eating much more or much less)
• Fatigue that sleep doesn't fix
• Feelings of worthlessness or excessive guilt
• Withdrawal from friends and activities
• Physical aches without a clear cause
• In severe cases, thoughts of death or suicide

**What causes depression:**

Depression is rarely caused by a single factor. It usually results from a combination of:
- Genetics — having a family member with depression increases your risk
- Brain chemistry — imbalances in neurotransmitters like serotonin, dopamine, and norepinephrine
- Life events — trauma, loss, major changes, or chronic stress
- Medical conditions — thyroid disorders, chronic pain, and certain medications
- Social factors — isolation, poverty, and discrimination

**Treatment works:**

The good news is that depression is highly treatable. Options include:
1. **Therapy** — CBT, DBT, and other evidence-based approaches
2. **Medication** — Antidepressants can help rebalance brain chemistry
3. **Lifestyle changes** — Exercise, sleep hygiene, and social connection
4. **Combination** — Often the most effective approach

If you think you might be experiencing depression, please reach out to a healthcare provider. You don't have to figure this out alone.`,
    category: 'mental-health',
    tags: ['depression', 'mental-health', 'awareness', 'treatment'],
    isFeatured: true,
    isPublished: true,
    readingTime: 5,
  },
  {
    title: 'Mindfulness for Beginners: Start with Just One Breath',
    content: `Mindfulness has gotten a lot of attention in recent years, and for good reason — research shows it can reduce stress, improve focus, and even change the structure of your brain. But if you've never tried it, the concept can feel intimidating.

**What is mindfulness?**

Mindfulness is simply paying attention to the present moment, on purpose, without judgment. That's it. It's not about clearing your mind or achieving some special state. It's about noticing what's happening right now.

**A simple breathing exercise:**

1. Sit or lie down comfortably
2. Close your eyes or soften your gaze
3. Take a normal breath in through your nose
4. Exhale slowly through your mouth
5. Notice the sensation of the air entering and leaving your body
6. When your mind wanders (it will), gently bring your attention back to your breath
7. Do this for 2-5 minutes

That's mindfulness. The magic isn't in the breathing — it's in the moment you notice your mind has wandered and you bring it back. That's like a bicep curl for your brain.

**Benefits backed by research:**

• Reduced cortisol (stress hormone) levels
• Improved attention and concentration
• Better emotional regulation
• Reduced symptoms of anxiety and depression
• Improved sleep quality
• Lower blood pressure

**Tips for building a practice:**

• Start with just 2 minutes a day
• Anchor it to an existing habit (e.g., right after brushing your teeth)
• Use guided meditations if silence is hard (apps like Insight Timer have free ones)
• Be kind to yourself — there's no "bad" meditation
• Consistency matters more than duration

Mindfulness is a skill, and like any skill, it gets easier with practice.`,
    category: 'mindfulness',
    tags: ['mindfulness', 'meditation', 'stress', 'beginners'],
    isPublished: true,
    readingTime: 4,
  },
  {
    title: 'Setting Healthy Boundaries Without the Guilt',
    content: `If you struggle with setting boundaries, you're not alone. Many people — especially those who grew up in environments where their needs were minimized — find it incredibly difficult to say "no" without feeling guilty.

**What are boundaries?**

Boundaries are the limits and rules you set for yourself within relationships. They define what you're comfortable with and how you want to be treated. They're not about controlling others — they're about protecting your own well-being.

**Types of boundaries:**

• **Emotional boundaries** — Protecting your feelings and mental health
• **Time boundaries** — Protecting how you spend your time
• **Physical boundaries** — Protecting your personal space and body
• **Digital boundaries** — Managing technology use and online interactions
• **Material boundaries** — Protecting your possessions and finances

**Why boundaries feel hard:**

1. Fear of rejection or abandonment
2. Guilt from putting yourself first
3. People-pleasing patterns learned in childhood
4. Confusing boundaries with being "selfish"
5. Lack of practice — if you've never set boundaries, the skill feels foreign

**How to start:**

• Begin small — practice with low-stakes situations first
• Use "I" statements: "I need some quiet time after work" instead of "You're too loud"
• You don't need to justify your boundaries — "No" is a complete sentence
• Expect pushback — people who benefited from your lack of boundaries may not like the change
• Remember: boundaries aren't punishments — they're acts of self-respect

**A reframe that helps:**

You're not building walls — you're installing gates. You get to choose who enters, when, and under what conditions. That's not selfish. That's healthy.

The people who matter will respect your boundaries. The people who don't are exactly the ones you need them for.`,
    category: 'relationships',
    tags: ['boundaries', 'relationships', 'self-care', 'communication'],
    isPublished: true,
    readingTime: 4,
  },
  {
    title: 'Sleep and Mental Health: The Connection You Can\'t Ignore',
    content: `Sleep isn't just "downtime" for your body — it's when your brain does its most critical maintenance work. And when sleep suffers, mental health almost always follows.

**The bidirectional relationship:**

Poor sleep can cause mental health problems, and mental health problems can cause poor sleep. It's a vicious cycle:

• Anxiety makes it hard to fall asleep (racing thoughts)
• Depression can cause either insomnia or oversleeping
• Sleep deprivation increases anxiety by up to 30%
• Chronic sleep loss is a significant risk factor for developing depression

**What happens when you sleep:**

During sleep, your brain:
1. Consolidates memories from the day
2. Processes emotional experiences
3. Flushes out toxic waste products (via the glymphatic system)
4. Rebalances neurotransmitters and hormones
5. Repairs neural pathways

Without enough sleep, none of these processes work optimally.

**Sleep hygiene basics:**

• Keep a consistent sleep schedule (even on weekends)
• Create a cool, dark, quiet sleeping environment
• Avoid screens for 30-60 minutes before bed
• Limit caffeine after 2 PM
• Avoid alcohol before bed (it disrupts REM sleep)
• Get morning sunlight exposure within 30 minutes of waking
• Use your bed only for sleep (and intimacy)

**When to seek help:**

If you consistently can't fall asleep within 20-30 minutes, wake up frequently during the night, or feel exhausted despite getting 7-9 hours, talk to a healthcare provider. Sleep disorders like sleep apnea, restless leg syndrome, and insomnia are treatable.

Prioritizing sleep isn't indulgent — it's foundational to your mental health.`,
    category: 'sleep',
    tags: ['sleep', 'mental-health', 'wellness', 'insomnia'],
    isPublished: true,
    readingTime: 4,
  },
  {
    title: 'How to Support Someone with a Mental Health Condition',
    content: `When someone you care about is struggling with their mental health, it's natural to want to help. But knowing what to say — and what not to say — can feel overwhelming.

**What helps:**

1. **Listen without fixing.** Sometimes the most powerful thing you can do is sit with someone in their pain without trying to make it go away. Say things like: "I'm here. You don't have to go through this alone."

2. **Believe them.** When someone tells you they're struggling, don't minimize it. Avoid: "But you have so much to be grateful for" or "It's not that bad."

3. **Educate yourself.** Learn about their condition. Understanding what they're going through — not just sympathizing — makes you a more effective support person.

4. **Offer specific help.** "Let me know if you need anything" puts the burden on them. Instead try: "Can I bring you dinner Tuesday?" or "Want me to sit with you while you call the therapist?"

5. **Check in regularly.** Mental health struggles are often invisible and ongoing. A simple "thinking of you" text can mean the world.

6. **Respect their pace.** Recovery isn't linear. Don't express frustration if they seem to be "going backwards."

**What not to say:**

• "Just think positive" — Positive thinking doesn't cure clinical conditions
• "Everyone gets sad sometimes" — This minimizes their experience
• "Have you tried exercising/eating better/going outside?" — Unsolicited advice feels dismissive
• "You don't look sick" — Mental illness is often invisible
• "I know exactly how you feel" — You probably don't, and that's okay

**Take care of yourself too:**

Supporting someone with a mental health condition can be emotionally draining. Make sure you:
• Maintain your own boundaries
• Keep up with your own self-care
• Seek support for yourself if needed
• Accept that you can't fix their problem — and that's not your job

You don't need to be a therapist. You just need to be present.`,
    category: 'relationships',
    tags: ['support', 'relationships', 'mental-health', 'communication'],
    isPublished: true,
    readingTime: 4,
  },
  {
    title: 'The Power of Journaling: Write Your Way to Better Mental Health',
    content: `Journaling is one of the most accessible, evidence-based tools for improving mental health. It requires no special equipment, no appointment, and no experience — just a willingness to put your thoughts on paper.

**How journaling helps:**

Research from the University of Texas found that expressive writing can:
• Reduce symptoms of anxiety and depression
• Improve working memory
• Strengthen immune function
• Help process traumatic experiences
• Reduce stress hormones
• Improve sleep quality

When you write down your thoughts, you externalize them. Instead of swirling around in your head, they become tangible and examineable. This creates distance between you and your thoughts, which reduces their power over you.

**Journaling techniques:**

1. **Stream of consciousness** — Write whatever comes to mind for 10-15 minutes without stopping. Don't worry about grammar, spelling, or making sense.

2. **Gratitude journaling** — Write 3-5 things you're grateful for each day. This rewires your brain to notice positive experiences.

3. **Prompt-based journaling** — Use questions to guide your writing:
   - What am I feeling right now?
   - What triggered this emotion?
   - What do I need today?
   - What would I tell a friend in this situation?

4. **Bullet journaling** — Quick, structured entries using symbols and short phrases.

5. **Worry dump** — Write all your worries on paper, then close the notebook. This signals to your brain that the worries are "contained."

**Tips for consistency:**

• Keep your journal somewhere accessible
• Write at the same time each day (morning or evening works best)
• Start with just 5 minutes
• Don't judge what you write — there's no "right" way to journal
• If you miss a day, don't quit — just start again

The blank page isn't something to fear. It's an invitation.`,
    category: 'self-care',
    tags: ['journaling', 'self-care', 'mental-health', 'writing'],
    isPublished: true,
    readingTime: 4,
  },
  {
    title: 'Managing Stress: A Practical Guide for Daily Life',
    content: `Stress is an unavoidable part of life. But there's a big difference between healthy stress (the kind that motivates you) and chronic stress (the kind that breaks you down).

**The difference:**

Acute stress — the kind you feel before a test or presentation — is actually helpful. It sharpens your focus and boosts performance. Chronic stress — ongoing, unrelenting pressure — damages virtually every system in your body.

**Physical effects of chronic stress:**

• Weakened immune system
• Increased risk of heart disease
• Digestive problems
• Muscle tension and pain
• Sleep disruption
• Weight changes
• Skin problems
• Reproductive issues

**Practical stress management strategies:**

1. **Identify your stressors.** Write down the top 5 things causing you stress. For each one, ask: "Can I control this?" If yes, make a plan. If no, practice acceptance.

2. **Move your body.** Exercise is one of the most effective stress reducers available. You don't need a gym — a 20-minute walk is enough to lower cortisol levels.

3. **Practice time management.** Use the Eisenhower Matrix: urgent/important, important/not urgent, urgent/not important, neither. Focus on the first two categories.

4. **Set digital boundaries.** Turn off non-essential notifications. Check email at set times. Take regular breaks from social media.

5. **Build in recovery time.** Schedule downtime between demanding tasks. Think of it like interval training — the rest between sprints is what makes you stronger.

6. **Connect with others.** Social support is one of the strongest buffers against stress. Even a brief, meaningful conversation can make a difference.

7. **Practice saying no.** Overcommitment is a leading cause of chronic stress. Every "yes" to something unimportant is a "no" to something that matters.

8. **Use the STOP technique when overwhelmed:**
   - Stop what you're doing
   - Take a breath
   - Observe what you're thinking and feeling
   - Proceed with intention

Stress doesn't have to run your life. Small, consistent changes can make a big difference.`,
    category: 'stress-management',
    tags: ['stress', 'stress-management', 'coping', 'wellness'],
    isPublished: true,
    readingTime: 5,
  },
  {
    title: 'Understanding Trauma: It\'s Not What Happened, It\'s What Stayed',
    content: `Trauma isn't just about what happened to you. It's about how those experiences changed the way you see yourself, others, and the world.

**What is trauma?**

Trauma occurs when an experience overwhelms your ability to cope. It's not defined by the event itself, but by its impact on you. Something that's traumatic for one person might not be for another — and that's okay.

**Types of trauma:**

• **Acute trauma** — A single overwhelming event (accident, assault, natural disaster)
• **Chronic trauma** — Repeated, prolonged exposure (ongoing abuse, domestic violence, war)
• **Complex trauma** — Multiple traumatic events, often beginning in childhood
• **Developmental trauma** — Trauma that occurs during critical developmental periods
• **Vicarious trauma** — Trauma absorbed from hearing others' traumatic experiences

**How trauma affects the brain:**

Trauma physically changes the brain:
- The amygdala (threat detection) becomes hyperactive
- The prefrontal cortex (rational thinking) becomes underactive
- The hippocampus (memory processing) can shrink

This explains why trauma survivors often feel constantly on edge, have difficulty thinking clearly, or experience fragmented memories.

**Signs you might be carrying unresolved trauma:**

• Hypervigilance or feeling constantly "on alert"
• Difficulty trusting others
• Emotional numbness or intense mood swings
• People-pleasing or difficulty setting boundaries
• Physical symptoms without medical explanation
• Nightmares or flashbacks
• Avoidance of certain places, people, or situations
• Feeling disconnected from your body

**Healing is possible:**

Trauma-informed therapies like EMDR, Somatic Experiencing, and Trauma-Focused CBT can help your brain process and integrate traumatic memories. Healing isn't about forgetting what happened — it's about reducing its grip on your present life.

You are not broken. You are a person who survived something difficult. And healing isn't linear — it's a spiral, not a straight line.`,
    category: 'mental-health',
    tags: ['trauma', 'mental-health', 'healing', 'ptsd'],
    isPublished: true,
    readingTime: 5,
  },
  {
    title: 'Building Resilience: Bouncing Back from Hard Times',
    content: `Resilience isn't about being tough or never struggling. It's about having the tools and mindset to navigate difficult times and come through them — changed, but not broken.

**What resilience is:**

Resilience is the ability to adapt and recover from adversity, stress, or significant sources of trauma. Research shows it's not a fixed trait — it's a set of skills and habits that anyone can develop.

**The four pillars of resilience:**

1. **Connection** — Maintaining relationships and asking for help when you need it
2. **Wellness** — Taking care of your physical, emotional, and mental health
3. **Purpose** — Having meaning and direction in your life
4. **Self-awareness** — Understanding your thoughts, emotions, and patterns

**How to build resilience:**

• **Cultivate optimism** — This doesn't mean ignoring problems. It means believing in your ability to handle them.
• **Practice emotional regulation** — Learn to name your emotions. "I'm feeling overwhelmed" is more manageable than just feeling overwhelmed.
• **Develop problem-solving skills** — Break big problems into small, actionable steps.
• **Build a support network** — Identify 3-5 people you can turn to in difficult times.
• **Maintain perspective** — Ask: "Will this matter in 5 years?" (Often, no.)
• **Embrace change** — Flexibility is a cornerstone of resilience.
• **Learn from experience** — After a difficult time, reflect: "What did I learn? What would I do differently?"
• **Practice self-compassion** — Treat yourself with the same kindness you'd offer a friend.

**The post-traumatic growth phenomenon:**

Many people who go through significant adversity report positive psychological changes afterward: deeper relationships, greater appreciation for life, increased personal strength, new possibilities, and spiritual growth.

Resilience doesn't mean the struggle wasn't real. It means you found a way through.`,
    category: 'mental-health',
    tags: ['resilience', 'mental-health', 'coping', 'growth'],
    isPublished: true,
    readingTime: 4,
  },
  {
    title: 'Social Media and Mental Health: Finding Balance in a Digital World',
    content: `Social media isn't inherently good or bad — but how you use it matters enormously for your mental health.

**The research:**

Studies show mixed results:
• Passive scrolling (consuming without interacting) is consistently linked to worse mental health outcomes
• Active use (messaging, commenting, creating) can have positive effects
• Social comparison on platforms like Instagram is strongly linked to depression and anxiety
• Excessive use (3+ hours daily) is associated with increased loneliness

**How social media affects your brain:**

Every like, comment, and notification triggers a small release of dopamine — the same neurotransmitter involved in gambling and other addictive behaviors. This creates a cycle: post → get validation → feel good → post again → seek more validation.

Meanwhile, you're constantly comparing your behind-the-scenes with everyone else's highlight reel.

**Signs your social media use might be affecting your mental health:**

• You feel worse about yourself after scrolling
• You check your phone first thing in the morning and last thing at night
• You feel anxious when you can't access social media
• You compare yourself to others regularly
• You use social media to avoid difficult emotions
• Your sleep quality has declined

**Practical tips for healthier use:**

1. Set time limits (most phones have built-in app timers)
2. Unfollow accounts that make you feel inadequate
3. Keep your phone out of the bedroom
4. Turn off non-essential notifications
5. Schedule specific times to check social media
6. Practice posting authentically instead of performatively
7. Take regular digital detoxes (even 24 hours helps)
8. Remember: you're seeing a curated version of reality

Social media is a tool. Use it intentionally, and it can enhance your life. Use it mindlessly, and it can erode it.`,
    category: 'general-wellness',
    tags: ['social-media', 'digital-wellness', 'mental-health', 'technology'],
    isPublished: true,
    readingTime: 4,
  },
];

const seedArticles = async () => {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    const existingCount = await Article.countDocuments();
    console.log(`Existing articles: ${existingCount}`);

    if (existingCount > 0) {
      console.log('Articles already exist. Skipping seed.');
      await mongoose.disconnect();
      return;
    }

    // Remove existing articles if any
    await Article.deleteMany({});

    const seeded = await Article.insertMany(articles);
    console.log(`Seeded ${seeded.length} articles successfully!`);

    await mongoose.disconnect();
    console.log('Done.');
  } catch (error) {
    console.error('Error seeding articles:', error);
    process.exit(1);
  }
};

seedArticles();