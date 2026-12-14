import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
} from 'lucide-react';
import { useState } from 'react';
import { SKILL_CATEGORIES } from '../services/skillswapService';
import { Member, SkillCategory } from '../types/skillswap';
import { DemoAccountsSection } from './DemoAccountsSection';
import { SkillSwapLogo } from './SkillSwapLogo';

const AUTH_ILLUSTRATION_PATH =
  '/src/assets/images/hero_playful_pastel_1797238820003.jpg';

const CHIP_PASTEL_BG: Record<SkillCategory, string> = {
  Programming: '#FFE18A',
  Design: '#F5B9CC',
  'Data Science': '#C8E5C2',
  Languages: '#F5B9CC',
  Music: '#FFE18A',
  'Academic Skills': '#C8E5C2',
};

interface SignUpPageProps {
  demoMembers: Member[];
  getMemberBalance: (memberId: string) => number;
  onSignUp: (payload: {
    fullName: string;
    email: string;
    password: string;
    confirmPassword: string;
    learningInterests: SkillCategory[];
    teachingSkills: SkillCategory[];
  }) => { ok: boolean; error?: string };
  onSelectDemoAccount: (memberId: string) => void;
  onGoToSignIn: () => void;
  onContinueAsGuest: () => void;
}

export function SignUpPage({
  demoMembers,
  getMemberBalance,
  onSignUp,
  onSelectDemoAccount,
  onGoToSignIn,
  onContinueAsGuest,
}: SignUpPageProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [learningInterests, setLearningInterests] = useState<SkillCategory[]>([
    'Programming',
  ]);
  const [teachingSkills, setTeachingSkills] = useState<SkillCategory[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  const toggleCategory = (
    list: SkillCategory[],
    setter: React.Dispatch<React.SetStateAction<SkillCategory[]>>,
    category: SkillCategory
  ) => {
    setErrorMsg(null);
    if (list.includes(category)) {
      setter(list.filter((c) => c !== category));
    } else {
      setter([...list, category]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const result = onSignUp({
      fullName,
      email,
      password,
      confirmPassword,
      learningInterests,
      teachingSkills,
    });

    if (!result.ok) {
      setErrorMsg(result.error ?? 'Could not create account.');
      return;
    }

    setSuccessMsg(
      'Demo account created with 10 starting credits! Opening Marketplace...'
    );
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#FFF9F3] py-8 sm:py-12 px-4 sm:px-6 flex items-center justify-center page-enter">
      <div className="w-full max-w-5xl bg-[#FFFFFF] border border-[#202124]/15 rounded-2xl overflow-hidden shadow-sm grid grid-cols-1 lg:grid-cols-12">
        {/* Left Section: Registration Form */}
        <div className="lg:col-span-7 p-6 sm:p-10">
          <div className="flex items-center gap-2.5">
            <SkillSwapLogo size={32} />
            <span className="font-display text-lg font-extrabold text-[#202124]">
              SkillSwap
            </span>
          </div>

          <div className="mt-6">
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#202124] tracking-tight">
              Create your student profile
            </h1>
            <p className="mt-1.5 text-sm text-[#5F6368]">
              Start with 10 free time credits and swap skills across campus.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor="signup-name"
                  className="block text-xs font-bold text-[#202124] mb-1.5"
                >
                  Full name *
                </label>
                <input
                  id="signup-name"
                  type="text"
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    setErrorMsg(null);
                  }}
                  placeholder="e.g., Priya Nair"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#202124]/15 bg-[#FFF9F3] text-sm text-[#202124] placeholder:text-[#5F6368] focus:outline-none focus:border-[#202124] focus:bg-[#FFFFFF]"
                />
              </div>

              <div>
                <label
                  htmlFor="signup-email"
                  className="block text-xs font-bold text-[#202124] mb-1.5"
                >
                  Email address *
                </label>
                <input
                  id="signup-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setErrorMsg(null);
                  }}
                  placeholder="priya@skillswap.edu"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#202124]/15 bg-[#FFF9F3] text-sm text-[#202124] placeholder:text-[#5F6368] focus:outline-none focus:border-[#202124] focus:bg-[#FFFFFF]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor="signup-password"
                  className="block text-xs font-bold text-[#202124] mb-1.5"
                >
                  Password (min 6 chars) *
                </label>
                <div className="relative">
                  <input
                    id="signup-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setErrorMsg(null);
                    }}
                    placeholder="At least 6 characters"
                    className="w-full pl-3.5 pr-10 py-2.5 rounded-lg border border-[#202124]/15 bg-[#FFF9F3] text-sm text-[#202124] placeholder:text-[#5F6368] focus:outline-none focus:border-[#202124] focus:bg-[#FFFFFF]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-md text-[#5F6368] hover:text-[#202124]"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="signup-confirm-password"
                  className="block text-xs font-bold text-[#202124] mb-1.5"
                >
                  Confirm password *
                </label>
                <div className="relative">
                  <input
                    id="signup-confirm-password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      setErrorMsg(null);
                    }}
                    placeholder="Re-enter password"
                    className="w-full pl-3.5 pr-10 py-2.5 rounded-lg border border-[#202124]/15 bg-[#FFF9F3] text-sm text-[#202124] placeholder:text-[#5F6368] focus:outline-none focus:border-[#202124] focus:bg-[#FFFFFF]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-md text-[#5F6368] hover:text-[#202124]"
                    aria-label={
                      showConfirmPassword
                        ? 'Hide confirm password'
                        : 'Show confirm password'
                    }
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={15} />
                    ) : (
                      <Eye size={15} />
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Learning Interests (Colourful Pastel Selection Chips) */}
            <div className="p-4 rounded-xl bg-[#FDF1F5] border border-[#202124]/12">
              <p className="text-xs font-bold text-[#202124] mb-2">
                Select learning interests *
              </p>
              <div className="flex flex-wrap gap-2">
                {SKILL_CATEGORIES.map((category) => {
                  const selected = learningInterests.includes(category);
                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() =>
                        toggleCategory(
                          learningInterests,
                          setLearningInterests,
                          category
                        )
                      }
                      style={
                        selected
                          ? undefined
                          : { backgroundColor: CHIP_PASTEL_BG[category] }
                      }
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                        selected
                          ? 'bg-[#202124] border-[#202124] text-[#FFFFFF]'
                          : 'border-[#202124]/15 text-[#202124] hover:border-[#202124]'
                      }`}
                    >
                      {selected && <Check size={12} aria-hidden="true" />}
                      {category}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Skills You Can Teach (Colourful Pastel Selection Chips) */}
            <div className="p-4 rounded-xl bg-[#F2F9F0] border border-[#202124]/12">
              <p className="text-xs font-bold text-[#202124] mb-2">
                Select skills you can teach (optional)
              </p>
              <div className="flex flex-wrap gap-2">
                {SKILL_CATEGORIES.map((category) => {
                  const selected = teachingSkills.includes(category);
                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() =>
                        toggleCategory(
                          teachingSkills,
                          setTeachingSkills,
                          category
                        )
                      }
                      style={
                        selected
                          ? undefined
                          : { backgroundColor: CHIP_PASTEL_BG[category] }
                      }
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                        selected
                          ? 'bg-[#202124] border-[#202124] text-[#FFFFFF]'
                          : 'border-[#202124]/15 text-[#202124] hover:border-[#202124]'
                      }`}
                    >
                      {selected && <Check size={12} aria-hidden="true" />}
                      {category}
                    </button>
                  );
                })}
              </div>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-[#FDF1F5] border border-[#F5B9CC] flex items-start gap-2.5 text-xs font-semibold text-[#202124]"
              >
                <AlertCircle size={16} className="shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div
                role="status"
                className="p-3.5 rounded-xl bg-[#C8E5C2] border border-[#202124]/15 flex items-start gap-2.5 text-xs font-semibold text-[#202124]"
              >
                <CheckCircle2
                  size={16}
                  className="shrink-0 mt-0.5 text-[#202124]"
                />
                <span>{successMsg}</span>
              </div>
            )}

            <div className="space-y-2.5 pt-1">
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#202124] text-[#FFFFFF] text-sm font-bold hover:bg-[#33353a] transition-colors"
              >
                Create Account
                <ArrowRight size={16} aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onContinueAsGuest}
                className="w-full px-4 py-2.5 rounded-xl bg-[#FFF9F3] border border-[#202124]/15 text-[#202124] text-xs font-bold hover:bg-[#F5B9CC]/35 transition-colors whitespace-nowrap"
              >
                Continue as Guest
              </button>
            </div>
          </form>

          {/* Visually distinct inline demo option */}
          <DemoAccountsSection
            promptText="Just exploring? Try SkillSwap with a demo account."
            members={demoMembers}
            getMemberBalance={getMemberBalance}
            onSelectDemoAccount={onSelectDemoAccount}
          />

          <div className="mt-6 pt-5 border-t border-[#202124]/12 space-y-2">
            <p className="text-sm text-[#5F6368] text-center">
              Already have an account?{' '}
              <button
                type="button"
                onClick={onGoToSignIn}
                className="font-bold text-[#202124] underline hover:opacity-75"
              >
                Sign In
              </button>
            </p>
            <p className="text-[11px] text-[#5F6368] text-center leading-relaxed">
              Demo-only registration stored in browser LocalStorage (no plain-text
              passwords stored; not production authentication).
            </p>
          </div>
        </div>

        {/* Right Section: Pastel Community Welcome Panel */}
        <div className="lg:col-span-5 bg-[#FFF9E8] border-t lg:border-t-0 lg:border-l border-[#202124]/12 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <span className="inline-block px-3 py-1 rounded-lg bg-[#F5B9CC] border border-[#202124]/15 text-xs font-bold text-[#202124]">
              10 Starting Credits Included
            </span>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#202124] text-balance">
              Learn something new. Share something amazing.
            </h2>
            <p className="text-xs sm:text-sm text-[#5F6368] leading-relaxed">
              New demo members share the live SkillSwap Marketplace, Wallet
              ledger, My Sessions, and Mentor Desk with all existing campus
              peers.
            </p>
          </div>

          <div className="bg-[#FFFFFF] border border-[#202124]/15 rounded-2xl p-3 shadow-xs">
            {!imgFailed ? (
              <img
                src={AUTH_ILLUSTRATION_PATH}
                alt="Two students collaborating together with laptops"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-56 object-cover rounded-xl"
              />
            ) : (
              <div className="w-full h-56 rounded-xl bg-[#FDF1F5] flex items-center justify-center">
                <span className="font-display font-bold text-[#202124]">
                  SkillSwap Community
                </span>
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-[#FFFFFF] border border-[#202124]/15 p-4 space-y-2 text-xs text-[#202124]">
            <p className="font-bold">Included with your new demo profile:</p>
            <p className="text-[#5F6368]">
              · 10 starting credits in your personal ledger
            </p>
            <p className="text-[#5F6368]">
              · Access to all 13+ peer skill offers &amp; upcoming slots
            </p>
            <p className="text-[#5F6368]">
              · Ability to publish offers and earn credits in Mentor Desk
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
