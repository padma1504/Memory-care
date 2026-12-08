export interface CognitiveGuideline {
  id: string
  title: string
  pillar: string
  summary: string
  dailyTips: string[]
}

export interface BehaviourGuide {
  id: string
  topic: string
  situation: string
  recommendedApproach: string[]
  avoidSaying: string
}

export interface ChairYogaStep {
  id: string
  title: string
  durationSeconds: number
  instructions: string
  benefit: string
}

export interface DietMealPlan {
  id: 'breakfast' | 'lunch' | 'snack' | 'dinner'
  mealLabel: string
  time: string
  title: string
  ingredients: string[]
  brainBenefit: string
}

export interface SupportResource {
  id: string
  title: string
  description: string
  actionTip: string
}

export const COGNITIVE_GUIDELINES: CognitiveGuideline[] = [
  {
    id: 'cg-1',
    title: 'Consistent Daily Rhythm',
    pillar: 'Routine & Orientation',
    summary:
      'Predictable wake, meal, and rest times reduce mental fatigue and help anchor day-to-day orientation.',
    dailyTips: [
      'Keep a visible calendar or whiteboard with the day, date, and main activity.',
      'Place everyday items (glasses, keys, water bottle) in the same labeled tray.',
      'Break multi-step tasks into one calm instruction at a time.',
    ],
  },
  {
    id: 'cg-2',
    title: 'Gentle Cognitive Engagement',
    pillar: 'Brain Stimulation',
    summary:
      'Short 10–15 minute puzzles, music, and conversation keep neural pathways active without frustration.',
    dailyTips: [
      'Rotate between matching, pattern recognition, Sudoku, and word recall games.',
      'Pair puzzles with familiar favorite music to keep the mood relaxed.',
      'Stop any game if frustration builds—celebrate participation over scores.',
    ],
  },
  {
    id: 'cg-3',
    title: 'Movement, Hydration & Rest',
    pillar: 'Physical Brain Health',
    summary:
      'Steady blood flow, hydration, and restful sleep directly support attention, memory recall, and mood.',
    dailyTips: [
      'Aim for 6–8 small glasses of water spread across morning and afternoon.',
      'Practice 10 minutes of seated On-Chair Yoga or a short walk in daylight.',
      'Dim bright screens and reduce noise 1 hour before bedtime.',
    ],
  },
  {
    id: 'cg-4',
    title: 'Meaningful Social Connection',
    pillar: 'Emotional Resilience',
    summary:
      'Warm family calls, photo albums, and shared hobbies strengthen emotional security and memory cues.',
    dailyTips: [
      'Look through labeled family photo albums together in the afternoon.',
      'Keep visits short, calm, and one-on-one when energy is lower.',
    ],
  },
]

export const BEHAVIOUR_GUIDES: BehaviourGuide[] = [
  {
    id: 'bg-1',
    topic: 'Repeated Questions',
    situation: 'Asking the same question multiple times within a few minutes.',
    recommendedApproach: [
      'Respond warmly as if hearing it for the first time.',
      'Give a short, reassuring answer and write it on a visible note if helpful.',
      'Gently shift attention to a comforting activity like tea or music.',
    ],
    avoidSaying: '"I already told you that five minutes ago."',
  },
  {
    id: 'bg-2',
    topic: 'Late-Afternoon Restlessness (Sundowning)',
    situation: 'Increased worry, pacing, or confusion around dusk.',
    recommendedApproach: [
      'Turn on soft indoor lighting before sunset to reduce shadows.',
      'Offer a calm routine: warm caffeine-free drink, soft music, or chair stretches.',
      'Keep evening surroundings quiet and reassuring.',
    ],
    avoidSaying: '"You need to sit down and stop pacing right now."',
  },
  {
    id: 'bg-3',
    topic: 'Frustration During Tasks',
    situation: 'Difficulty buttoning clothes, following a recipe, or finishing a puzzle.',
    recommendedApproach: [
      'Pause and validate feelings ("Take your time, let us do this together").',
      'Offer simple two-choice options instead of open-ended questions.',
      'Assist gently without taking over completely.',
    ],
    avoidSaying: '"Why can you not remember how to do this?"',
  },
  {
    id: 'bg-4',
    topic: 'Memory Confusion or Wrong Dates',
    situation: 'Recalling past events as if they are happening today.',
    recommendedApproach: [
      'Validate the emotion behind the memory rather than arguing facts.',
      'Gently redirect toward a comforting present activity or story.',
    ],
    avoidSaying: '"No, that happened 20 years ago, you are confused."',
  },
]

export const CHAIR_YOGA_STEPS: ChairYogaStep[] = [
  {
    id: 'cy-1',
    title: 'Seated Deep Belly Breathing',
    durationSeconds: 45,
    instructions:
      'Sit tall with both feet flat on the floor. Rest hands on your belly, inhale slowly through the nose for 4 counts, and exhale gently for 4 counts.',
    benefit: 'Calms the nervous system and improves oxygen flow.',
  },
  {
    id: 'cy-2',
    title: 'Gentle Neck & Shoulder Rolls',
    durationSeconds: 60,
    instructions:
      'Slowly roll both shoulders up, back, and down 5 times. Tilt ear gently toward each shoulder without forcing.',
    benefit: 'Releases upper-body tension and improves posture.',
  },
  {
    id: 'cy-3',
    title: 'Seated Sun Arms Reach',
    durationSeconds: 45,
    instructions:
      'Inhale and raise both arms softly overhead (or to shoulder height), exhale and float arms back down to your lap.',
    benefit: 'Encourages deep breathing and upper-body mobility.',
  },
  {
    id: 'cy-4',
    title: 'Seated Cat-Cow Spine Stretch',
    durationSeconds: 60,
    instructions:
      'Place hands on knees. Inhale to gently lift chest forward; exhale to round the back softly and tuck chin.',
    benefit: 'Supports spinal flexibility and eases stiffness.',
  },
  {
    id: 'cy-5',
    title: 'Ankle Circles & Seated March',
    durationSeconds: 60,
    instructions:
      'Lift one foot slightly and trace slow circles with the toes, then alternate gentle seated marches.',
    benefit: 'Boosts leg circulation and coordination safely from a chair.',
  },
]

export const DIET_MEAL_PLANS: DietMealPlan[] = [
  {
    id: 'breakfast',
    mealLabel: 'Breakfast',
    time: '08:00 AM',
    title: 'Warm Oatmeal with Blueberries & Walnuts',
    ingredients: [
      '1/2 cup rolled oats cooked in milk or oat milk',
      '1/3 cup fresh blueberries',
      '1 tbsp chopped walnuts & dash of cinnamon',
    ],
    brainBenefit: 'Rich in antioxidants, fiber, and plant omega-3 fats for steady morning focus.',
  },
  {
    id: 'lunch',
    mealLabel: 'Lunch',
    time: '12:30 PM',
    title: 'Herb-Baked Salmon, Spinach & Quinoa Bowl',
    ingredients: [
      'Grilled or baked salmon (or chickpeas/lentils)',
      'Steamed baby spinach drizzled with extra-virgin olive oil',
      '1/2 cup cooked quinoa & lemon squeeze',
    ],
    brainBenefit: 'MIND-diet leafy greens and omega-3 fatty acids support cognitive wellness.',
  },
  {
    id: 'snack',
    mealLabel: 'Afternoon Snack',
    time: '03:30 PM',
    title: 'Greek Yogurt, Sliced Almonds & Herbal Tea',
    ingredients: [
      '1 small bowl plain or lightly sweetened Greek yogurt',
      '1 tbsp sliced almonds & pear slices',
      '1 cup warm chamomile or decaf green tea',
    ],
    brainBenefit: 'Balances afternoon blood sugar and prevents late-day fatigue.',
  },
  {
    id: 'dinner',
    mealLabel: 'Dinner',
    time: '06:30 PM',
    title: 'Light Vegetable Lentil Soup & Whole-Grain Toast',
    ingredients: [
      'Warm carrot, celery, tomato & red lentil soup',
      '1 slice whole-grain bread with olive oil',
      'Side of steamed broccoli',
    ],
    brainBenefit: 'Easy to digest in the evening, supporting comfortable sleep quality.',
  },
]

export const SUPPORT_RESOURCES: SupportResource[] = [
  {
    id: 'sr-1',
    title: 'When Anxiety or Sadness Feels Heavy',
    description:
      'Emotional ups and downs are common with memory changes. Checking in early helps caregivers and doctors offer gentler support.',
    actionTip: 'Share how you feel using the Mood Check-In or tell your caregiver today.',
  },
  {
    id: 'sr-2',
    title: 'Calming Grounding Technique (5-4-3-2-1)',
    description:
      'Look around the room and gently name 3 things you can see, 2 comforting sounds you hear, and 1 thing you can touch.',
    actionTip: 'Practice slowly with a glass of water or soft music.',
  },
  {
    id: 'sr-3',
    title: 'Reaching Out for Care Support',
    description:
      'If persistent sadness, panic, or sleep loss lasts several days, contact your primary caregiver or doctor for a supportive review.',
    actionTip: 'Emergency note: If anyone is in immediate danger, contact local emergency services right away.',
  },
]
