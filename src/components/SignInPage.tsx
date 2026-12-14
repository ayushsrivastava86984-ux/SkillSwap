import { AlertCircle, ArrowRight, Eye, EyeOff, Info, LogOut } from 'lucide-react';
import { useState } from 'react';
import { Member } from '../types/skillswap';
import { DemoAccountsSection } from './DemoAccountsSection';
import { SkillSwapLogo } from './SkillSwapLogo';

const AUTH_ILLUSTRATION_PATH =
  '/src/assets/images/hero_playful_pastel_1797238820003.jpg';

interface SignInPageProps {
  demoMembers: Member[];
  signedInMember: Member | null;
  getMemberBalance: (memberId: string) => number;
  onSignIn: (payload: {
    email: string;
    password: string;
    rememberMe: boolean;
  }) => { ok: boolean; error?: string };
  onSelectDemoAccount: (memberId: string) => void;
  onGoToSignUp: () => void;
  onContinueAsGuest: () => void;
  onLogout: () => void;
}

export function SignInPage({
  demoMembers,
  signedInMember,
  getMemberBalance,
  onSignIn,
  onSelectDemoAccount,
  onGoToSignUp,
  onContinueAsGuest,
  onLogout,
}: SignInPageProps) {
  const [email, setEmail] = useState('ayush@skillswap.edu');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [showForgotHelp, setShowForgotHelp] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const result = onSignIn({ email, password, rememberMe });
    if (!result.ok) {
      setErrorMsg(result.error ?? 'Could not sign in.');
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#FFF9F3] py-8 sm:py-12 px-4 sm:px-6 flex items-center justify-center page-enter">
      <div className="w-full max-w-5xl bg-[#FFFFFF] border border-[#202124]/15 rounded-2xl overflow-hidden shadow-sm grid grid-cols-1 lg:grid-cols-12">
        {/* Left Section: Sign In Form + Inline Demo Accounts */}
        <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <SkillSwapLogo size={32} />
                <span className="font-display text-lg font-extrabold text-[#202124]">
                  SkillSwap
                </span>
              </div>

              {signedInMember && (
                <button
                  type="button"
                  onClick={onLogout}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F2F9F0] border border-[#202124]/15 text-xs font-bold text-[#202124] hover:bg-[#F5B9CC]/50 transition-colors"
                >
                  <span>{signedInMember.name}</span>
                  <LogOut size={12} aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="mt-7">
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#202124] tracking-tight">
                Welcome back!
              </h1>
              <p className="mt-1.5 text-sm text-[#5F6368]">
                Your next learning journey starts here.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
              <div>
                <label
                  htmlFor="signin-email"
                  className="block text-xs font-bold text-[#202124] mb-1.5"
                >
                  Email address
                </label>
                <input
                  id="signin-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setErrorMsg(null);
                  }}
                  placeholder="you@skillswap.edu"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#202124]/15 bg-[#FFF9F3] text-sm text-[#202124] placeholder:text-[#5F6368] focus:outline-none focus:border-[#202124] focus:bg-[#FFFFFF]"
                />
              </div>

              <div>
                <label
                  htmlFor="signin-password"
                  className="block text-xs font-bold text-[#202124] mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="signin-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setErrorMsg(null);
                    }}
                    placeholder="Enter password (demo: demo1234)"
                    className="w-full pl-3.5 pr-11 py-2.5 rounded-lg border border-[#202124]/15 bg-[#FFF9F3] text-sm text-[#202124] placeholder:text-[#5F6368] focus:outline-none focus:border-[#202124] focus:bg-[#FFFFFF]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-md text-[#5F6368] hover:text-[#202124] hover:bg-[#FFE18A]/50"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-0.5">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#202124] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded border-[#202124]/30 accent-[#202124]"
                  />
                  Remember me
                </label>

                <button
                  type="button"
                  onClick={() => setShowForgotHelp((prev) => !prev)}
                  className="text-xs font-bold text-[#202124] underline hover:opacity-75 transition-opacity"
                >
                  Forgot password?
                </button>
              </div>

              {showForgotHelp && (
                <div className="p-3.5 rounded-xl bg-[#FFF9E8] border border-[#202124]/15 text-xs text-[#202124] space-y-1.5">
                  <p className="font-bold flex items-center gap-1.5">
                    <Info size={14} className="text-[#202124]" />
                    Demo Account Passcode Helper
                  </p>
                  <p className="text-[#5F6368]">
                    Built-in demo accounts use passcode{' '}
                    <code className="font-mono font-bold text-[#202124]">
                      demo1234
                    </code>
                    :
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {demoMembers.slice(0, 5).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          setEmail(m.email ?? '');
                          setPassword('demo1234');
                          setErrorMsg(null);
                        }}
                        className="px-2 py-1 rounded bg-[#FFFFFF] border border-[#202124]/15 font-semibold text-[#202124] hover:bg-[#FFE18A]"
                      >
                        {m.name.split(' ')[0]} ({m.email})
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {errorMsg && (
                <div
                  role="alert"
                  className="p-3.5 rounded-xl bg-[#FDF1F5] border border-[#F5B9CC] flex items-start gap-2.5 text-xs font-semibold text-[#202124]"
                >
                  <AlertCircle size={16} className="shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="space-y-2.5 pt-1">
                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#202124] text-[#FFFFFF] text-sm font-bold hover:bg-[#33353a] transition-colors"
                >
                  Sign In
                  <ArrowRight size={16} aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={onContinueAsGuest}
                  className="w-full px-5 py-2.5 rounded-xl bg-[#FFF9F3] border border-[#202124]/15 text-[#202124] text-xs font-bold hover:bg-[#F5B9CC]/35 transition-colors"
                >
                  Continue as Guest
                </button>
              </div>
            </form>

            {/* Visually distinct inline demo login section */}
            <DemoAccountsSection
              promptText="Want to explore SkillSwap first?"
              members={demoMembers}
              getMemberBalance={getMemberBalance}
              onSelectDemoAccount={onSelectDemoAccount}
            />
          </div>

          <div className="mt-7 pt-5 border-t border-[#202124]/12 space-y-2.5">
            <p className="text-sm text-[#5F6368] text-center">
              Don&apos;t have an account?{' '}
              <button
                type="button"
                onClick={onGoToSignUp}
                className="font-bold text-[#202124] underline hover:opacity-75"
              >
                Sign Up
              </button>
            </p>
            <p className="text-[11px] text-[#5F6368] text-center leading-relaxed">
              Demo-only local accounts stored in browser LocalStorage (not
              production authentication).
            </p>
          </div>
        </div>

        {/* Right Section: Large Student Illustration on Soft Pink & Yellow Background */}
        <div className="lg:col-span-6 bg-[#FDF1F5] border-t lg:border-t-0 lg:border-l border-[#202124]/12 p-6 sm:p-10 flex flex-col justify-between gap-6 relative overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-16 -right-16 w-48 h-48 rounded-full bg-[#FFE18A]/70"
          />

          <div className="relative flex items-center justify-between gap-3 text-xs font-bold text-[#202124]">
            <span>10 Starting Credits</span>
            <span>Peer Skill Exchange</span>
          </div>

          <div className="relative bg-[#FFFFFF] border border-[#202124]/15 rounded-2xl p-3 shadow-xs">
            {!imgFailed ? (
              <img
                src={AUTH_ILLUSTRATION_PATH}
                alt="Two students collaborating with laptops and notebooks"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-64 sm:h-72 object-cover rounded-xl"
              />
            ) : (
              <div className="w-full h-64 rounded-xl bg-[#FFF9E8] flex items-center justify-center p-6">
                <span className="font-display font-bold text-[#202124]">
                  SkillSwap Peer Learning
                </span>
              </div>
            )}
          </div>

          <div className="relative bg-[#FFE18A] border border-[#202124]/15 rounded-2xl p-5">
            <h2 className="font-display text-xl font-extrabold text-[#202124] text-balance">
              Learn something new. Share something amazing.
            </h2>
            <p className="mt-1.5 text-xs sm:text-sm text-[#202124]/80 leading-relaxed">
              Every session runs on honest time credits. Teach what you already
              know and invest those credits into new skills.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

