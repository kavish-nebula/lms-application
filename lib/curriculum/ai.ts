/* ───────── Curriculum: the "AI" course ─────────
   Transcribed from SCORM-Builder-Full-Catalog.docx (course 1, "AI", 17 topics
   in 5 modules). Topic codes, titles and concepts are the catalogue's own;
   module titles are short names for each module's topics (the catalogue only
   numbers the modules). The SCORM catalogue gives no durations, so none are
   invented here. This is the source of truth the AI course modules map to, and
   what Phase 2 lessons will be generated from. */

export interface CurriculumTopic {
  code: string
  title: string
  summary: string
  concepts: string[]
}

export interface CurriculumModule {
  id: string
  title: string
  topics: CurriculumTopic[]
}

export const AI_COURSE_ID = 'ai'

const T = (code: string, title: string, summary: string, concepts: string[]): CurriculumTopic => ({ code, title, summary, concepts })

export const AI_CURRICULUM: CurriculumModule[] = [
  {
    id: 'M1',
    title: 'Vibe coding and rapid prototyping',
    topics: [
      T('AI-M1-T1', 'Vibe Coding with Cursor', 'Build apps by describing what you want instead of writing every line of code.', [
        'Vibe coding',
        'AI API integration',
        'Rapid prototyping with AI',
      ]),
      T('AI-M1-T2', 'Vibe Coding with Cursor: AI-powered smart calculator', 'Design a calculator that reasons through problems step by step.', [
        'AI for computation',
        'Vibe coding problem-solving',
      ]),
      T('AI-M1-T3', 'Vibe coding with Lovable', 'Turn a résumé into a personal portfolio website.', [
        'AI-driven content understanding',
        'Generative AI for web content creation',
        'Responsible AI in personal data use',
      ]),
      T('AI-M1-T4', 'Vibe Coding with v0.dev', 'Generate a responsive landing page for an AI startup.', [
        'Generative UI design',
        'AI in front-end automation',
        'Prompt engineering for design',
      ]),
    ],
  },
  {
    id: 'M2',
    title: 'Prompt design and refinement',
    topics: [
      T('AI-M2-T1', 'Prompt Design & Refinement', 'Identify poorly structured prompts and refine them into clear, effective ones.', [
        'Structural clarity and information architecture',
        'Iterative refinement and feedback mechanisms',
        'Bad-to-good prompt transformation',
      ]),
      T('AI-M2-T2', 'Mastering GPT-5 Role/Responsibility Prompts', 'Define roles, responsibilities and output formatting for professional responses.', [
        'Role-based prompt structuring',
        'Style, tone and format control',
        'Output validation and quality assurance',
      ]),
      T('AI-M2-T3', 'Multi-step Thinking with AI', 'Break a problem into sequential steps by chaining prompts.', [
        'Chain-of-thought prompting',
        'Prompt chaining and sequential task decomposition',
        'Iterative refinement',
        'Synthesis of outputs',
      ]),
      T('AI-M2-T4', 'Prompt engineering with Nano Banana', 'Write and refine prompts that guide an image model to a target scene.', [
        'Prompt specificity',
        'Iterative refinement',
        'Describing visual style',
        'Comparing reference and output',
      ]),
    ],
  },
  {
    id: 'M3',
    title: 'Workflow automation with n8n',
    topics: [
      T('AI-M3-T1', 'Local Hosting of n8n', 'Set up n8n workflow automation on your own computer.', [
        'Prerequisites for local hosting',
        'Installing and running n8n',
        'Local workflow security and privacy',
      ]),
      T('AI-M3-T2', 'Chatbot Development with n8n', 'Build a chatbot from a chat trigger, an AI agent and a memory model.', [
        'Chatbot workflow trigger',
        'Integrating the AI agent',
        'Model and memory connection',
      ]),
      T('AI-M3-T3', 'Email Automation with n8n', 'Automate sending emails and creating calendar events.', [
        'Setting up Google credentials',
        'Choosing a trigger node',
        'Using AI for content extraction',
        'Email and calendar node setup',
      ]),
      T('AI-M3-T4', 'Google Calendar Automation with n8n', 'Create calendar events from natural-language requests.', [
        'Google Calendar API integration',
        'Using AI for event extraction',
        'Google Calendar tool in an AI agent',
      ]),
      T('AI-M3-T5', 'Building an AI Meal Tracking App with n8n & Lovable', 'A no-code, AI-powered app from scratch.', [
        'Image-based nutrition extraction',
        'Automated n8n workflow orchestration',
        'Structured data parsing and frontend integration',
      ]),
    ],
  },
  {
    id: 'M4',
    title: 'Computer vision: classify and detect',
    topics: [
      T('AI-M4-T1', 'Image Classification using Teachable Machine', 'Train a model that sorts product images into classes.', ['Supervised learning']),
      T('AI-M4-T2', 'Deploying a Binary Image Classifier Website with Antigravity', 'Put a trained classifier behind a website.', []),
      T('AI-M4-T3', 'Object Detection Using Roboflow', 'Build an object detection system from start to finish.', [
        'Fundamentals of object detection and CNNs',
        'Detection architectures and methods',
        'Training, evaluation and optimisation',
      ]),
    ],
  },
  {
    id: 'M5',
    title: 'Machine learning for engineering',
    topics: [
      T('AI-M5-T1', 'Machine Learning for Engineering Students', 'An introduction to machine learning concepts, algorithms and real-world engineering applications.', [
        'What is machine learning?',
      ]),
    ],
  },
]

export const topicByCode = (code: string): CurriculumTopic | undefined =>
  AI_CURRICULUM.flatMap((m) => m.topics).find((t) => t.code === code)
