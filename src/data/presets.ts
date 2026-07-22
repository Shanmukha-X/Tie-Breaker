import { SamplePreset } from '../types';

export const SAMPLE_PRESETS: SamplePreset[] = [
  {
    title: 'Career Move: Early Startup vs. Big Tech Corporate',
    category: 'Career & Work',
    context: 'Choosing between joining a Series A AI startup as employee #12 or taking a Senior Engineer offer at a Big Tech company.',
    options: ['Early-Stage Startup', 'Big Tech Corporation', 'Stay at Current Job']
  },
  {
    title: 'Housing Decision: Buy a House vs. Continue Renting',
    category: 'Finance & Housing',
    context: 'Deciding whether to take out a mortgage for a 3-bedroom suburban home or continue renting an urban apartment while investing savings in index funds.',
    options: ['Buy Suburban Home', 'Rent Urban Apartment']
  },
  {
    title: 'Tech Stack Selection: React + Node.js vs. Next.js vs. Python/FastAPI',
    category: 'Technology',
    context: 'Selecting the primary technology stack for an upcoming SaaS web platform launch.',
    options: ['React + Node.js Express', 'Next.js Full-Stack', 'React Frontend + FastAPI Backend']
  },
  {
    title: 'Relocation: Move to New City vs. Stay Local',
    category: 'Lifestyle',
    context: 'Evaluating an opportunity to move to Austin, TX for better tech community and zero income tax versus staying in my current hometown near family.',
    options: ['Relocate to Austin', 'Stay Local & Work Remotely']
  },
  {
    title: 'Vehicle Purchase: Electric Vehicle vs. Hybrid vs. Used Gas Car',
    category: 'Personal Finance',
    context: 'Buying a primary commuting car considering total cost of ownership, charging access, and daily commute length.',
    options: ['Tesla Model Y (EV)', 'Toyota RAV4 Hybrid', 'Used Honda Civic (Gas)']
  }
];
