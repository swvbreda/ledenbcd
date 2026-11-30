import { useState, useEffect, useCallback } from "react";
import { Capacitor } from "@capacitor/core";
import { supabase } from "@/integrations/supabase/client";
import { useServerFn } from "@tanstack/react-start";
import { signInWithLoginAlias } from "@/lib/loginAlias.functions";
import { signInWithEmailPassword } from "@/lib/loginAlias";
import { passwordSignInDeps } from "@/lib/passwordSignIn";

const BiometryType = {
  NONE: 0,
  TOUCH_ID: 1,
  FACE_ID: 2,
  FINGERPRINT: 3,
  FACE_AUTHENTICATION: 4,
  IRIS_AUTHENTICATION: 5,
} as const;

type BiometryTypeValue = (typeof BiometryType)[keyof typeof BiometryType];
type NativeBiometricModule = typeof import("capacitor-native-biometric");

const loadNativeBiometric = async (): Promise<NativeBiometricModule["NativeBiometric"]> => {
  const module = await import("capacitor-native-biometric");
  return module.NativeBiometric;
};

const BIOMETRIC_SERVER = "leden.coffeeshopbond.nl";

interface BiometricState {
  /** Biometric hardware is available on this device */
  isAvailable: boolean;
  /** There are saved credentials we can use */
  hasCredentials: boolean;
  /** Type of biometry (faceId, touchId, etc.) */
  biometryType: BiometryTypeValue;
  /** Human-readable label for the biometry type */
  biometryLabel: string;
}

/**
 * Hook for native biometric authentication (Face ID / fingerprint).
 * Only works on native Capacitor platforms (iOS/Android).
 * On web, everything is a no-op.
 */
export function useBiometricAuth() {
  const aliasSignIn = useServerFn(signInWithLoginAlias);
  const isNative = Capacitor.isNativePlatform();

  const [state, setState] = useState<BiometricState>({
    isAvailable: false,
    hasCredentials: false,
    biometryType: BiometryType.NONE,
    biometryLabel: "",
  });
  const [loading, setLoading] = useState(false);

  // Check availability and stored credentials on mount
  useEffect(() => {
    if (!isNative) return;

    (async () => {
      try {
        const NativeBiometric = await loadNativeBiometric();
        const result = await NativeBiometric.isAvailable();
        const biometryType = result.biometryType;
        const label = biometryType === BiometryType.FACE_ID
          ? "Face ID"
          : biometryType === BiometryType.TOUCH_ID
          ? "Touch ID"
          : biometryType === BiometryType.FINGERPRINT
          ? "Vingerafdruk"
          : biometryType === BiometryType.FACE_AUTHENTICATION
          ? "Gezichtsherkenning"
          : biometryType === BiometryType.IRIS_AUTHENTICATION
          ? "Iris"
          : "Biometrisch";

        let hasCredentials = false;
        try {
          const creds = await NativeBiometric.getCredentials({ server: BIOMETRIC_SERVER });
          hasCredentials = !!(creds?.username && creds?.password);
        } catch {
          // No credentials stored yet
        }

        setState({
          isAvailable: result.isAvailable,
          hasCredentials,
          biometryType: biometryType as BiometryTypeValue,
          biometryLabel: label,
        });
      } catch {
        // Biometric not available
      }
    })();
  }, [isNative]);

  /**
   * Save login credentials for biometric unlock.
   * Call after a successful password login.
   */
  const saveCredentials = useCallback(async (email: string, password: string) => {
    if (!isNative) return;
    try {
      const NativeBiometric = await loadNativeBiometric();
      await NativeBiometric.setCredentials({
        username: email,
        password,
        server: BIOMETRIC_SERVER,
      });
      setState((prev) => ({ ...prev, hasCredentials: true }));
    } catch (err) {
      console.error("Failed to save biometric credentials:", err);
    }
  }, [isNative]);

  /**
   * Perform biometric verification and log in with stored credentials.
   * Returns true on success, false on failure.
   */
  const loginWithBiometric = useCallback(async (): Promise<{ success: boolean; error?: string }> => {
    if (!isNative) return { success: false, error: "Niet beschikbaar" };
    setLoading(true);
    try {
      const NativeBiometric = await loadNativeBiometric();
      // Prompt biometric verification
      await NativeBiometric.verifyIdentity({
        reason: "Log in met " + state.biometryLabel,
        title: "Inloggen",
        subtitle: "Verifieer je identiteit",
      });

      // Retrieve stored credentials
      const credentials = await NativeBiometric.getCredentials({ server: BIOMETRIC_SERVER });
      if (!credentials?.username || !credentials?.password) {
        setLoading(false);
        return { success: false, error: "Geen opgeslagen inloggegevens gevonden" };
      }

      // Sign in with Supabase
      const result = await signInWithEmailPassword(passwordSignInDeps(aliasSignIn), credentials.username, credentials.password);
      const error = result.error ? { message: result.error } : null;

      setLoading(false);
      if (error) {
        // If password changed, clear stored credentials
        if (result.invalidCredentials) {
          await deleteCredentials();
          return { success: false, error: "Opgeslagen wachtwoord is niet meer geldig. Log opnieuw in met je wachtwoord." };
        }
        return { success: false, error: error.message };
      }
      return { success: true };
    } catch (err: any) {
      setLoading(false);
      // User cancelled biometric prompt
      if (err?.message?.includes("cancel") || err?.code === "10") {
        return { success: false };
      }
      return { success: false, error: "Biometrische verificatie mislukt" };
    }
  }, [isNative, state.biometryLabel, aliasSignIn]);

  /**
   * Remove stored credentials (e.g. on logout).
   */
  const deleteCredentials = useCallback(async () => {
    if (!isNative) return;
    try {
      const NativeBiometric = await loadNativeBiometric();
      await NativeBiometric.deleteCredentials({ server: BIOMETRIC_SERVER });
      setState((prev) => ({ ...prev, hasCredentials: false }));
    } catch {
      // Ignore
    }
  }, [isNative]);

  return {
    ...state,
    isNative,
    loading,
    saveCredentials,
    loginWithBiometric,
    deleteCredentials,
  };
}
