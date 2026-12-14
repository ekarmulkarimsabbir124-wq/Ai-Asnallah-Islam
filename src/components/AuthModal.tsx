import { useState, FormEvent } from 'react';
import { X, Lock, UserPlus, LogIn, ShieldCheck, AlertCircle } from 'lucide-react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import {
  ADMIN_OWNER_EMAIL,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import { AdminCredentials, LocalUserAccount } from '../types/ecommerce';

interface AuthModalProps {
  isOpen: boolean;
  adminCredentials: AdminCredentials;
  onClose: () => void;
  onLoginSuccess: (account: LocalUserAccount, openAdminPanel: boolean) => void;
}

export function AuthModal({
  isOpen,
  adminCredentials,
  onClose,
  onLoginSuccess,
}: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');

  const [fullName, setFullName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPhone, setSignupPhone] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const resetAndClose = () => {
    setErrorMsg('');
    onClose();
  };

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const idTrim = identifier.trim();

    if (!idTrim || !password) {
      setErrorMsg('অনুগ্রহ করে ইউজারনেম/ইমেইল এবং পাসওয়ার্ড দিন।');
      return;
    }

    // 1. Check Admin Username & Password directly in the same login box
    if (
      idTrim.toLowerCase() === adminCredentials.username.trim().toLowerCase() &&
      password === adminCredentials.password
    ) {
      const current = auth.currentUser;
      const isCloudAdmin =
        Boolean(current?.emailVerified && current?.email === ADMIN_OWNER_EMAIL);
      onLoginSuccess(
        {
          uid: current?.uid || 'local-admin',
          displayName: 'Store Admin',
          email: current?.email || ADMIN_OWNER_EMAIL,
          phone: '',
          role: 'admin',
          isCloudAdmin,
        },
        true
      );
      resetAndClose();
      return;
    }

    // 2. Otherwise attempt Firebase Email/Password Sign-In for Customers (or Admin email)
    if (!idTrim.includes('@')) {
      setErrorMsg('ইউজারনেম বা পাসওয়ার্ড সঠিক নয়। গ্রাহক হলে ইমেইল ব্যবহার করুন।');
      return;
    }

    setLoading(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, idTrim, password);
      const isCloudAdmin =
        cred.user.email === ADMIN_OWNER_EMAIL && cred.user.emailVerified;
      onLoginSuccess(
        {
          uid: cred.user.uid,
          displayName: cred.user.displayName || idTrim.split('@')[0],
          email: cred.user.email || idTrim,
          phone: '',
          role: isCloudAdmin ? 'admin' : 'customer',
          isCloudAdmin,
        },
        isCloudAdmin
      );
      resetAndClose();
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/operation-not-allowed') {
        setErrorMsg(
          'Firebase Console-এ Email/Password চালু করা নেই। অনুগ্রহ করে Google দিয়ে সাইন ইন করুন অথবা Firebase Console থেকে Email/Password চালু করুন।'
        );
      } else if (
        code === 'auth/invalid-credential' ||
        code === 'auth/wrong-password' ||
        code === 'auth/user-not-found'
      ) {
        setErrorMsg('ইমেইল বা পাসওয়ার্ড ভুল হয়েছে।');
      } else {
        setErrorMsg('লগইন করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSignupSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!fullName.trim() || !signupEmail.trim() || !signupPassword) {
      setErrorMsg('অনুগ্রহ করে নাম, ইমেইল এবং পাসওয়ার্ড দিন।');
      return;
    }
    if (signupPassword.length < 6) {
      setErrorMsg('পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।');
      return;
    }
    if (signupPassword !== confirmPassword) {
      setErrorMsg('দুইটি পাসওয়ার্ড মিলছে না।');
      return;
    }

    setLoading(true);
    try {
      const cred = await createUserWithEmailAndPassword(
        auth,
        signupEmail.trim(),
        signupPassword
      );
      await updateProfile(cred.user, { displayName: fullName.trim() });

      try {
        await setDoc(doc(db, 'users', cred.user.uid), {
          uid: cred.user.uid,
          displayName: fullName.trim(),
          role: 'customer',
          createdAt: serverTimestamp(),
        });
        await setDoc(doc(db, 'users', cred.user.uid, 'private', 'info'), {
          email: signupEmail.trim(),
          phone: signupPhone.trim(),
          address: '',
          updatedAt: serverTimestamp(),
        });
      } catch (fsErr) {
        handleFirestoreError(fsErr, OperationType.WRITE, `users/${cred.user.uid}`);
      }

      onLoginSuccess(
        {
          uid: cred.user.uid,
          displayName: fullName.trim(),
          email: signupEmail.trim(),
          phone: signupPhone.trim(),
          role: 'customer',
          isCloudAdmin: false,
        },
        false
      );
      resetAndClose();
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/operation-not-allowed') {
        setErrorMsg(
          'Firebase Console-এ Email/Password Sign-Up চালু করা নেই। এখনই "Google দিয়ে সাইন আপ" ব্যবহার করুন অথবা Firebase Authentication-এ Email/Password অন করুন।'
        );
      } else if (code === 'auth/email-already-in-use') {
        setErrorMsg('এই ইমেইল দিয়ে আগেই অ্যাকাউন্ট খোলা হয়েছে। অনুগ্রহ করে লগইন করুন।');
      } else {
        setErrorMsg('অ্যাকাউন্ট তৈরি করা যায়নি। অনুগ্রহ করে সঠিক তথ্য দিন।');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg('');
    setLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      const isCloudAdmin =
        user.email === ADMIN_OWNER_EMAIL && user.emailVerified;

      if (!isCloudAdmin) {
        try {
          await setDoc(
            doc(db, 'users', user.uid),
            {
              uid: user.uid,
              displayName: user.displayName || 'Customer',
              role: 'customer',
              createdAt: serverTimestamp(),
            },
            { merge: true }
          );
          await setDoc(
            doc(db, 'users', user.uid, 'private', 'info'),
            {
              email: user.email || '',
              phone: user.phoneNumber || '',
              address: '',
              updatedAt: serverTimestamp(),
            },
            { merge: true }
          );
        } catch {
          // Non-blocking if profile already exists with immutable createdAt
        }
      }

      onLoginSuccess(
        {
          uid: user.uid,
          displayName: user.displayName || 'User',
          email: user.email || '',
          phone: user.phoneNumber || '',
          role: isCloudAdmin ? 'admin' : 'customer',
          isCloudAdmin,
        },
        isCloudAdmin
      );
      resetAndClose();
    } catch {
      setErrorMsg('Google লগইন বাতিল হয়েছে অথবা সম্পন্ন করা যায়নি।');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/65 backdrop-blur-[1px]"
        onClick={resetAndClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-md bg-white rounded-sm shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-[#0A0A0A] text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-[#E5A91A]" />
            <h2 className="font-bengali font-bold text-base">
              {mode === 'login' ? 'অ্যাকাউন্ট / অ্যাডমিন লগইন' : 'নতুন ইউজার অ্যাকাউন্ট খুলুন'}
            </h2>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label="Close Auth Modal"
            className="text-neutral-300 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Switch Tabs */}
        <div className="grid grid-cols-2 border-b border-neutral-200 bg-neutral-50">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setErrorMsg('');
            }}
            className={`py-3 text-xs sm:text-sm font-bengali font-bold flex items-center justify-center gap-1.5 cursor-pointer border-b-2 transition-colors ${
              mode === 'login'
                ? 'border-[#E5A91A] bg-white text-neutral-950'
                : 'border-transparent text-neutral-500 hover:text-neutral-800'
            }`}
          >
            <LogIn className="w-4 h-4" />
            <span>লগইন করুন</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setErrorMsg('');
            }}
            className={`py-3 text-xs sm:text-sm font-bengali font-bold flex items-center justify-center gap-1.5 cursor-pointer border-b-2 transition-colors ${
              mode === 'signup'
                ? 'border-[#E5A91A] bg-white text-neutral-950'
                : 'border-transparent text-neutral-500 hover:text-neutral-800'
            }`}
          >
            <UserPlus className="w-4 h-4" />
            <span>সাইন আপ</span>
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-4">
          {errorMsg && (
            <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 text-red-700 text-xs font-bengali rounded-sm">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {mode === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bengali font-bold text-neutral-800 mb-1">
                  ইউজারনেম অথবা ইমেইল
                </label>
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="ইমেইল অথবা ইউজারনেম"
                  className="w-full px-3 py-2 border border-neutral-300 rounded-sm text-sm focus:outline-none focus:border-[#E5A91A]"
                />
              </div>

              <div>
                <label className="block text-xs font-bengali font-bold text-neutral-800 mb-1">
                  পাসওয়ার্ড
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="পাসওয়ার্ড লিখুন"
                  className="w-full px-3 py-2 border border-neutral-300 rounded-sm text-sm focus:outline-none focus:border-[#E5A91A]"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-[#E5A91A] hover:bg-[#cf9612] disabled:opacity-60 text-neutral-950 font-bengali font-bold text-sm rounded-[2px] transition-colors cursor-pointer"
              >
                {loading ? 'যাচাই করা হচ্ছে...' : 'লগইন করুন'}
              </button>

              <div className="p-2.5 bg-amber-50 border border-amber-200/80 text-[11px] font-bengali text-neutral-700 flex items-start gap-2 rounded-sm">
                <ShieldCheck className="w-4 h-4 text-[#B88209] shrink-0 mt-0.5" />
                <span>
                  অ্যাডমিন প্যানেলে প্রবেশ করতে একই বক্সে আপনার অ্যাডমিন ইউজারনেম ও পাসওয়ার্ড দিয়ে লগইন করুন।
                </span>
              </div>
            </form>
          ) : (
            <form onSubmit={handleSignupSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-bengali font-bold text-neutral-800 mb-1">
                  আপনার নাম *
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="সম্পূর্ণ নাম"
                  className="w-full px-3 py-2 border border-neutral-300 rounded-sm text-sm font-bengali focus:outline-none focus:border-[#E5A91A]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bengali font-bold text-neutral-800 mb-1">
                    ইমেইল *
                  </label>
                  <input
                    type="email"
                    required
                    value={signupEmail}
                    onChange={(e) => setSignupEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full px-3 py-2 border border-neutral-300 rounded-sm text-sm focus:outline-none focus:border-[#E5A91A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bengali font-bold text-neutral-800 mb-1">
                    মোবাইল নম্বর
                  </label>
                  <input
                    type="tel"
                    value={signupPhone}
                    onChange={(e) => setSignupPhone(e.target.value)}
                    placeholder="01XXXXXXXXX"
                    className="w-full px-3 py-2 border border-neutral-300 rounded-sm text-sm tabular-nums focus:outline-none focus:border-[#E5A91A]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bengali font-bold text-neutral-800 mb-1">
                    পাসওয়ার্ড *
                  </label>
                  <input
                    type="password"
                    required
                    value={signupPassword}
                    onChange={(e) => setSignupPassword(e.target.value)}
                    placeholder="কমপক্ষে ৬ অক্ষর"
                    className="w-full px-3 py-2 border border-neutral-300 rounded-sm text-sm focus:outline-none focus:border-[#E5A91A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bengali font-bold text-neutral-800 mb-1">
                    নিশ্চিত করুন *
                  </label>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="পুনরায় পাসওয়ার্ড"
                    className="w-full px-3 py-2 border border-neutral-300 rounded-sm text-sm focus:outline-none focus:border-[#E5A91A]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-[#0A0A0A] hover:bg-neutral-800 disabled:opacity-60 text-white font-bengali font-bold text-sm rounded-[2px] transition-colors cursor-pointer"
              >
                {loading ? 'অ্যাকাউন্ট খোলা হচ্ছে...' : 'অ্যাকাউন্ট তৈরি করুন'}
              </button>
            </form>
          )}

          {/* Divider + Google Sign In */}
          <div className="relative flex py-1 items-center">
            <div className="flex-grow border-t border-neutral-200" />
            <span className="shrink mx-3 text-[11px] font-bengali text-neutral-400">অথবা</span>
            <div className="flex-grow border-t border-neutral-200" />
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={handleGoogleSignIn}
            className="w-full py-2.5 px-4 bg-white hover:bg-neutral-50 border border-neutral-300 rounded-[2px] text-xs sm:text-sm font-sans font-semibold text-neutral-800 flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden="true">
              <path
                fill="#EA4335"
                d="M12 5.04c1.9 0 3.53.66 4.84 1.9l3.6-3.6C18.23 1.28 15.37 0 12 0 7.31 0 3.26 2.69 1.28 6.62l4.2 3.26C6.46 6.95 9.01 5.04 12 5.04z"
              />
              <path
                fill="#4285F4"
                d="M23.49 12.27c0-.79-.07-1.55-.2-2.27H12v4.51h6.47c-.29 1.48-1.14 2.74-2.4 3.58l3.73 2.9c2.18-2.01 3.69-4.97 3.69-8.72z"
              />
              <path
                fill="#FBBC05"
                d="M5.48 14.12A7.07 7.07 0 0 1 5.1 12c0-.74.13-1.46.38-2.12L1.28 6.62A11.97 11.97 0 0 0 0 12c0 1.94.46 3.77 1.28 5.38l4.2-3.26z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.96-1.07 7.95-2.91l-3.73-2.9c-1.07.72-2.44 1.15-4.22 1.15-2.99 0-5.54-1.91-6.52-4.62l-4.2 3.26C3.26 21.31 7.31 24 12 24z"
              />
            </svg>
            <span>Continue with Google (User / Store Owner)</span>
          </button>
        </div>
      </div>
    </div>
  );
}
