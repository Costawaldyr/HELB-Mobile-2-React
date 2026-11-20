import { auth } from "@/firebase/firebase";
import { FirebaseError } from "firebase/app";
import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut as firebaseSignOut,
  signInWithEmailAndPassword,
  updateProfile,
} from "firebase/auth";

const MIN_PASSWORD_LENGTH = 6;
const DEFAULT_ERROR = "Something went wrong. Please try again.";

// Messages lisibles à la place du texte brut de Firebase
const ERROR_MESSAGES: Record<string, string> = {
  "auth/invalid-credential": "Incorrect email or password.",
  "auth/invalid-email": "This email address is not valid.",
  "auth/email-already-in-use": "An account already exists with this email.",
  "auth/weak-password": `Password must contain at least ${MIN_PASSWORD_LENGTH} characters.`,
  "auth/too-many-requests": "Too many attempts. Please try again later.",
  "auth/network-request-failed": "Network error. Check your connection.",
};

function toErrorMessage(error: unknown): string {
  if (error instanceof FirebaseError) {
    return ERROR_MESSAGES[error.code] ?? DEFAULT_ERROR;
  }
  return DEFAULT_ERROR;
}

// Chaque fonction retourne un message d'erreur, ou null si tout s'est bien passé
export async function signIn(
  email: string,
  password: string,
): Promise<string | null> {
  if (!email.trim() || !password) {
    return "Please enter your email and password.";
  }

  try {
    await signInWithEmailAndPassword(auth, email.trim(), password);
    return null;
  } catch (error) {
    return toErrorMessage(error);
  }
}

export async function signUp(
  name: string,
  email: string,
  password: string,
  confirmPassword: string,
): Promise<string | null> {
  if (!name.trim() || !email.trim() || !password) {
    return "Please fill in all fields.";
  }

  if (password !== confirmPassword) {
    return "Passwords do not match.";
  }

  try {
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      email.trim(),
      password,
    );
    await updateProfile(userCredential.user, { displayName: name.trim() });
    return null;
  } catch (error) {
    return toErrorMessage(error);
  }
}

export async function sendPasswordReset(email: string): Promise<string | null> {
  if (!email.trim()) return "Please enter your email address.";
  try {
    await sendPasswordResetEmail(auth, email.trim());
    return null;
  } catch (error) {
    return toErrorMessage(error);
  }
}

export function signOut(): Promise<void> {
  return firebaseSignOut(auth);
}
