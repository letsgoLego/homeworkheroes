// Speech to text, loaded only where the app build has it: a plain import would stop the app at launch elsewhere.
import { requireOptionalNativeModule } from "expo";
import { Platform } from "react-native";
import type * as SpeechModule from "expo-speech-recognition";

export const Speech: typeof SpeechModule | null = Platform.OS === "web" || requireOptionalNativeModule("ExpoSpeechRecognition") ? require("expo-speech-recognition") : null;

export const useSpeechRecognitionEvent: typeof SpeechModule.useSpeechRecognitionEvent = Speech?.useSpeechRecognitionEvent ?? (() => {});
