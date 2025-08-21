import { useState, useCallback } from "react";
import { View, Text, Image, Alert, TouchableOpacity } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
// If you have a typed param list, import it; otherwise keep `any`.
type Nav = NativeStackNavigationProp<any>;

export default function WelcomeScreen() {
  const navigation = useNavigation<Nav>();
  const [imageUri, setImageUri] = useState<string | null>(null);

  // Ask minimal permissions on screen focus (library is “granted” by default on Android 13+)
  useFocusEffect(
    useCallback(() => {
      (async () => {
        const { status: camStatus } =
          await ImagePicker.requestCameraPermissionsAsync();
        if (camStatus !== "granted") {
          // Don’t block, just inform; user can still upload from library
          console.log("Camera permission not granted");
        }
      })();
    }, []),
  );

  const handlePickFromLibrary = async () => {
    try {
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: false,
        quality: 0.9,
      });
      if (!res.canceled) setImageUri(res.assets[0].uri);
    } catch (e) {
      Alert.alert("Error", "Could not open photo library.");
    }
  };

  const handleTakePhoto = async () => {
    try {
      const res = await ImagePicker.launchCameraAsync({
        allowsEditing: false,
        quality: 0.9,
      });
      if (!res.canceled) setImageUri(res.assets[0].uri);
    } catch (e) {
      Alert.alert("Error", "Could not open camera.");
    }
  };

  const goToBoard = () => {
    if (!imageUri) {
      Alert.alert("No image", "Please take a photo or choose an image first.");
      return;
    }
    // Navigate to the Board (Main) screen with the image URI
    navigation.navigate("Board", { imageUri });
  };

  return (
    <View className="flex-1 bg-black px-5 pt-14">
      <View className="items-center mb-8">
        <Text className="text-white text-3xl font-bold">BoardScan</Text>
        <Text className="text-neutral-300 mt-2 text-base">
          Snap or upload a chess board to analyze.
        </Text>
      </View>

      {/* Preview */}
      <View className="flex-1 items-center justify-center">
        {imageUri ? (
          <Image
            source={{ uri: imageUri }}
            className="w-72 h-72 rounded-xl"
            resizeMode="cover"
          />
        ) : (
          <View className="w-72 h-72 rounded-xl border border-neutral-700 items-center justify-center">
            <Text className="text-neutral-500">No image selected</Text>
          </View>
        )}
      </View>

      {/* Actions */}
      <View className="gap-3 pb-8">
        <TouchableOpacity
          className="bg-white rounded-xl py-4 items-center"
          onPress={handleTakePhoto}
        >
          <Text className="text-black font-semibold">Take Photo</Text>
        </TouchableOpacity>

        <TouchableOpacity
          className="bg-neutral-800 rounded-xl py-4 items-center"
          onPress={handlePickFromLibrary}
        >
          <Text className="text-white font-semibold">Choose from Library</Text>
        </TouchableOpacity>

        <TouchableOpacity
          className="bg-indigo-600 rounded-xl py-4 items-center"
          onPress={goToBoard}
        >
          <Text className="text-white font-semibold">Open Editor</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
