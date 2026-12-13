import { useState, type ReactNode } from "react";
import { useNavigate } from "react-router";
import { Eye, EyeOff, Lock, Smile, User, X } from "lucide-react";

import ElevatedButton from "@/components/ui/elavated-button";
import { Input } from "@/components/ui/input";
import { ClassicLessonCharacter as LessonCharacter } from "@/components/common/learn-card/characters-classic";
import "@/components/common/learn-card/learn-card.css";

import { isStandalonePwa } from "@/lib/pwa";

type LoginScreenProps = {
  heading: string;
  identifierPlaceholder: string;
  /** Throws with a user-facing message when the login fails. */
  onLogin: (identifier: string, password: string, fullName: string) => Promise<void>;
  /** Sign-up mode: asks for a full name too. */
  withName?: boolean;
  submitText?: string;
  /** Shown under the form, e.g. a link to the other role's login. */
  footer?: ReactNode;
};

/*
 * The student login screen, dressed like the landing hero: cream backdrop,
 * the waving Greetings buddy, a sticker heading and a wooden floor strip.
 * The page supplies the login call and where to go next. (The staff portal
 * has its own TeacherLoginPage.)
 */
const LoginScreen = ({
  heading,
  identifierPlaceholder,
  onLogin,
  withName = false,
  submitText = "LOG IN",
  footer,
}: LoginScreenProps) => {
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      await onLogin(identifier, password, fullName);
    } catch (loginError) {
      setError(
        loginError instanceof Error
          ? loginError.message
          : "Unable to log in.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-svh flex-col bg-linear-to-b from-[#FFF8E8] to-[#FFEFC7]">
      {/* The installed app opens straight here, so there's no landing page to go back to. */}
      {!isStandalonePwa() && (
        <button
          type="button"
          onClick={() => navigate("/")}
          aria-label="Close and go back"
          className="absolute right-4 top-4 grid size-11 place-items-center rounded-full text-gray-500 hover:bg-black/5"
        >
          <X aria-hidden="true" className="size-7" strokeWidth={3} />
        </button>
      )}

      <div className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-5 px-4 py-10">
        <div className="group size-32">
          <LessonCharacter title="Greetings" color="orange" className="size-full" />
        </div>

        <h1 className="text-center font-body text-4xl font-black text-hudyat-gold [-webkit-text-stroke:6px_#6B4400] [paint-order:stroke_fill] [text-shadow:0_4px_0_#6B4400]">
          {heading}
        </h1>

        <form onSubmit={handleLogin} className="flex w-full flex-col gap-4">
          {withName && (
            <div className="relative">
              <Smile
                aria-hidden="true"
                className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                autoFocus
                placeholder="Full name"
                aria-label="Full name"
                id="fullName"
                autoComplete="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                disabled={isSubmitting}
                className="border-3 bg-white py-6 pl-12 pr-4 font-body text-base font-bold"
              />
            </div>
          )}

          <div className="relative">
            <User
              aria-hidden="true"
              className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              autoFocus={!withName}
              placeholder={identifierPlaceholder}
              aria-label={identifierPlaceholder}
              id="username"
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              disabled={isSubmitting}
              className="border-3 bg-white py-6 pl-12 pr-4 font-body text-base font-bold"
            />
          </div>

          <div className="relative">
            <Lock
              aria-hidden="true"
              className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id="password"
              autoComplete={withName ? "new-password" : "current-password"}
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              aria-label="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={isSubmitting}
              className="border-3 bg-white py-6 pl-12 pr-12 font-body text-lg font-bold"
            />
            <button
              type="button"
              onClick={() => setShowPassword((current) => !current)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
            >
              {showPassword ? (
                <EyeOff aria-hidden="true" className="size-5" />
              ) : (
                <Eye aria-hidden="true" className="size-5" />
              )}
            </button>
          </div>

          {error && (
            <p className="text-center text-sm font-bold text-red-600" role="alert">
              {error}
            </p>
          )}

          <ElevatedButton
            text={isSubmitting ? "PLEASE WAIT..." : submitText}
            variant="primary"
            size="lg"
            className="w-full"
            disabled={isSubmitting}
            type="submit"
          />
        </form>

        {footer}
      </div>

      <div aria-hidden="true" className="h-16 bg-[#E8B878] shadow-[inset_0_6px_0_#F2CC94]" />
    </div>
  );
};

export default LoginScreen;
