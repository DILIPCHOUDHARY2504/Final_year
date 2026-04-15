import { auth, db } from "./firebase";
import { 
  GoogleAuthProvider, 
  signInWithPopup, 
  signOut as firebaseSignOut,
  User as FirebaseUser,
  createUserWithEmailAndPassword as firebaseCreateUser,
  signInWithEmailAndPassword as firebaseSignIn
} from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp, Timestamp } from "firebase/firestore";
import { User } from "./types";

const googleProvider = new GoogleAuthProvider();

export const signInWithGoogle = async (): Promise<{ isNewUser: boolean, user: FirebaseUser, userData?: User }> => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;
    
    // Check if user exists in firestore
    const userRef = doc(db, "users", user.uid);
    const userSnap = await getDoc(userRef);
    
    if (!userSnap.exists()) {
      // Create new user doc
      const newUser: Omit<User, 'id'> = {
        displayName: user.displayName || "New Soul",
        email: user.email || "",
        avatar: user.photoURL || "",
        role: "student", // default
        xp: 0,
        level: 1,
        streak: 0,
        lastJournalAt: null,
        onboardingComplete: false,
        preferences: {
          reminderTime: "20:00",
          anonymous: false,
          theme: "dark",
          journalGoal: "General wellbeing",
        },
        createdAt: serverTimestamp() as unknown as Timestamp,
      };
      
      await setDoc(userRef, newUser);
      return { isNewUser: true, user: result.user };
    }
    
    const existingUserData = userSnap.data() as User;
    return { isNewUser: !existingUserData.onboardingComplete, user: result.user, userData: existingUserData };
  } catch (error) {
    console.error("Error signing in with Google", error);
    throw error;
  }
}

export const signOut = () => {
  return firebaseSignOut(auth);
}

export const createAccountWithEmail = async (email: string, password: string): Promise<{ user: FirebaseUser }> => {
  try {
    const result = await firebaseCreateUser(auth, email, password);
    const user = result.user;
    
    // Create new user doc
    const userRef = doc(db, "users", user.uid);
    const newUser: Omit<User, 'id'> = {
      displayName: email.split("@")[0], // Fallback name
      email: user.email || email,
      avatar: "",
      role: "student", // default
      xp: 0,
      level: 1,
      streak: 0,
      lastJournalAt: null,
      onboardingComplete: false,
      preferences: {
        reminderTime: "20:00",
        anonymous: false,
        theme: "dark",
        journalGoal: "General wellbeing",
      },
      createdAt: serverTimestamp() as unknown as Timestamp,
    };
    
    await setDoc(userRef, newUser);
    return { user };
  } catch (error) {
    console.error("Registration error", error);
    throw error;
  }
}

export const signInWithEmail = async (email: string, password: string): Promise<{ isNewUser: boolean, user: FirebaseUser, userData?: User }> => {
  try {
    const result = await firebaseSignIn(auth, email, password);
    const user = result.user;
    
    const userRef = doc(db, "users", user.uid);
    const userSnap = await getDoc(userRef);
    
    if (userSnap.exists()) {
      const existingUserData = userSnap.data() as User;
      return { isNewUser: !existingUserData.onboardingComplete, user, userData: existingUserData };
    }
    
    return { isNewUser: true, user };
  } catch (error) {
    console.error("Sign in error", error);
    throw error;
  }
}
