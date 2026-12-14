import { ArrowRight, ChevronDown, ChevronUp, Users } from 'lucide-react';
import { useState } from 'react';
import { Member } from '../types/skillswap';

interface DemoAccountsSectionProps {
  promptText: string;
  members: Member[];
  getMemberBalance: (memberId: string) => number;
  onSelectDemoAccount: (memberId: string) => void;
}

const DEMO_ORDER = ['m-riya', 'm-ayush', 'm-arjun', 'm-sneha', 'm-karan'];

const CARD_PASTELS = [
  '#FDF1F5',
  '#FFF9E8',
  '#F2F9F0',
  '#FFF9F3',
  '#FFF9E8',
];

const AVATAR_PASTELS = [
  '#F5B9CC',
  '#FFE18A',
  '#C8E5C2',
  '#F5B9CC',
  '#FFE18A',
];

export function DemoAccountsSection({
  promptText,
  members,
  getMemberBalance,
  onSelectDemoAccount,
}: DemoAccountsSectionProps) {
  const [expanded, setExpanded] = useState(false);

  const orderedDemoMembers = DEMO_ORDER.map((id) =>
    members.find((m) => m.id === id)
  ).filter((m): m is Member => Boolean(m));

  return (
    <section
      aria-label="Demo accounts login"
      className="mt-6 rounded-2xl bg-[#FFF9E8] border border-[#202124]/15 p-4 sm:p-5 space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <span className="w-8 h-8 rounded-lg bg-[#FFE18A] border border-[#202124]/15 flex items-center justify-center text-[#202124] shrink-0">
            <Users size={16} aria-hidden="true" />
          </span>
          <div>
            <p className="font-display text-sm font-extrabold text-[#202124]">
              {promptText}
            </p>
            <p className="text-xs text-[#5F6368] mt-0.5">
              Enter immediately as any of the 5 shared student demo accounts.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#202124] text-[#FFFFFF] text-xs font-bold hover:bg-[#33353a] transition-colors whitespace-nowrap shrink-0"
        >
          Explore Demo Accounts
          {expanded ? (
            <ChevronUp size={14} aria-hidden="true" />
          ) : (
            <ChevronDown size={14} aria-hidden="true" />
          )}
        </button>
      </div>

      {expanded && (
        <div className="space-y-2.5 pt-2 border-t border-[#202124]/12">
          {orderedDemoMembers.map((member, index) => {
            const balance = getMemberBalance(member.id);
            const cardBg = CARD_PASTELS[index % CARD_PASTELS.length];
            const avatarBg = AVATAR_PASTELS[index % AVATAR_PASTELS.length];

            return (
              <div
                key={member.id}
                style={{ backgroundColor: cardBg }}
                className="border border-[#202124]/15 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    style={{ backgroundColor: avatarBg }}
                    className="w-10 h-10 rounded-xl border border-[#202124]/15 text-[#202124] font-display text-xs font-extrabold flex items-center justify-center shrink-0"
                    aria-hidden="true"
                  >
                    {member.initials}
                  </span>
                  <div className="min-w-0">
                    <p className="font-display text-sm font-bold text-[#202124] truncate">
                      {member.name}
                    </p>
                    <p className="text-xs text-[#5F6368] tabular-nums">
                      Wallet balance:{' '}
                      <strong className="text-[#202124]">
                        {balance} {balance === 1 ? 'credit' : 'credits'}
                      </strong>
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectDemoAccount(member.id)}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#FFFFFF] border border-[#202124]/20 text-[#202124] text-xs font-bold hover:bg-[#202124] hover:text-[#FFFFFF] transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
                >
                  Continue as Demo
                  <ArrowRight size={13} aria-hidden="true" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
