// The camera and photo library, loaded only where the app build has them: a plain import would stop the app at launch elsewhere.
import { requireOptionalNativeModule } from "expo";
import { Platform } from "react-native";
import type * as ImagePickerModule from "expo-image-picker";

export const ImagePicker: typeof ImagePickerModule | null = Platform.OS === "web" || requireOptionalNativeModule("ExponentImagePicker") ? require("expo-image-picker") : null;
