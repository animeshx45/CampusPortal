import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Bell,
  Briefcase,
  CalendarDays,
  MessageSquare,
  Sparkles,
} from 'lucide-react';
import Modal from './Modal';

const TOUR_STEPS = [
  {
    icon: Sparkles,
    badge: 'Welcome',
    title: 'Welcome to CampusPortal',
    description:
      'Your all-in-one campus hub for club events, placement drives, analytics, and student community discussions.',
    highlights: [
      'Real-time updates for new drives and events',
      'Built-in AI assistant for quick campus queries',
      'Light & Dark theme toggle in the top bar',
    ],
  },
  {
    icon: CalendarDays,
    badge: 'Events & Clubs',
    title: 'Discover Events & Student Clubs',
    description:
      'Browse hackathons, workshops, and seminars by category. Click any event card to view its full poster, venue, schedule, and registration link.',
    highlights: [
      'Filter events by category in one click',
      'Explore registered campus clubs and coordinators',
    ],
  },
  {
    icon: Briefcase,
    badge: 'Placements',
    title: 'Smart Placement Eligibility',
    description:
      'Every recruitment drive automatically checks your branch and CGPA from your profile so you instantly know where you are eligible to apply.',
    highlights: [
      'Filter to show only Eligible Drives',
      'Click any drive card for full role, CTC & deadline info',
    ],
  },
  {
    icon: BarChart3,
    badge: 'Analytics',
    title: 'Interactive Placement Statistics',
    description:
      'Compare company packages (LPA) against the campus average and inspect total student selections across recruiters.',
    highlights: [
      'Toggle between CTC (LPA) and Students Selected',
      'Hover any bar for exact recruiter numbers',
    ],
  },
  {
    icon: MessageSquare,
    badge: 'Community',
    title: 'Share & Read Interview Experiences',
    description:
      'Learn from peers and seniors in the Community tab. Share your own interview rounds or prep tips—you can edit or delete your posts anytime.',
    highlights: [
      'Filter posts by company name or keyword',
      'Your profile photo appears on your posts',
    ],
  },
  {
    icon: Bell,
    badge: 'Live & AI Tools',
    title: 'Live Alerts, Search & Profile Photo',
    description:
      'Use Ctrl+K (or /) for quick search, check the bell icon for real-time alerts, ask the AI chatbot in the corner, and upload your photo in Settings.',
    highlights: [
      'You can replay this tour anytime from your profile menu',
    ],
  },
];

export default function OnboardingTourModal({ isOpen, onClose, userName }) {
  const [stepIndex, setStepIndex] = useState(0);

  const step = TOUR_STEPS[stepIndex] || TOUR_STEPS[0];
  const Icon = step.icon;
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === TOUR_STEPS.length - 1;

  const handleClose = () => {
    setStepIndex(0);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={isFirst && userName ? `Welcome, ${userName.split(' ')[0]}!` : step.title}
      subtitle={`Feature Tour • Step ${stepIndex + 1} of ${TOUR_STEPS.length}`}
      maxWidth="max-w-md"
    >
      <div className="space-y-4">
        {/* Progress Dots */}
        <div className="flex items-center gap-1.5">
          {TOUR_STEPS.map((item, idx) => (
            <button
              key={item.badge}
              type="button"
              onClick={() => setStepIndex(idx)}
              aria-label={`Go to step ${idx + 1}`}
              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                idx === stepIndex
                  ? 'flex-1 bg-zinc-950 dark:bg-white'
                  : idx < stepIndex
                  ? 'w-5 bg-emerald-500'
                  : 'w-5 bg-zinc-200 dark:bg-white/10'
              }`}
            />
          ))}
        </div>

        {/* Step Card */}
        <div className="rounded-xl border border-zinc-200/80 dark:border-white/[0.08] bg-zinc-50/70 dark:bg-[#111113] p-4 space-y-3">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-lg bg-zinc-950 text-white dark:bg-white dark:text-black flex items-center justify-center shrink-0">
              <Icon className="w-4 h-4" />
            </span>
            <div>
              <span className="text-[10.5px] font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                {step.badge}
              </span>
              <h4 className="text-[14.5px] font-semibold text-zinc-950 dark:text-white leading-snug">
                {step.title}
              </h4>
            </div>
          </div>

          <p className="text-[13px] text-zinc-600 dark:text-zinc-300 leading-relaxed">
            {step.description}
          </p>

          <ul className="space-y-1.5 pt-1">
            {step.highlights.map((point) => (
              <li
                key={point}
                className="flex items-start gap-2 text-[12px] text-zinc-600 dark:text-zinc-400"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Footer Controls */}
        <div className="pt-1 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleClose}
            className="text-[12px] font-medium text-zinc-500 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white cursor-pointer"
          >
            Skip tour
          </button>

          <div className="flex items-center gap-2">
            {!isFirst && (
              <button
                type="button"
                onClick={() => setStepIndex((prev) => Math.max(0, prev - 1))}
                className="syncra-btn-ghost h-[34px] px-3 inline-flex items-center gap-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back
              </button>
            )}

            {isLast ? (
              <button type="button" onClick={handleClose} className="syncra-btn-primary">
                Get Started
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setStepIndex((prev) => Math.min(TOUR_STEPS.length - 1, prev + 1))}
                className="syncra-btn-primary inline-flex items-center gap-1"
              >
                Next
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}
