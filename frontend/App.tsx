import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  Button,
  Image,
  Alert,
  ScrollView,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import { fetch } from "expo/fetch";
import { File } from "expo-file-system";
import BugResults, { type BugResult } from "./BugResults";
import { server, requestTimeout } from "./config";
import Bugs from "./History";

export default function App() {
  const [loading, setLoading] = useState(true);
  const [backend, setBackend] = useState("");
  const [error, setError] = useState("");
  const [photo, setPhoto] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState<BugResult | null>(null);
  const [showHistory, setShowHistory] = useState(false);

  async function preparePhoto(uri: string) {
    try {
      const image = await ImageManipulator.manipulate(uri, {
        maxWidth: 1500,
        maxHeight: 1500,
      }).renderAsync();

      const saved = await image.saveAsync({
        compress: 0.8,
        format: SaveFormat.JPEG,
      });
      setPhoto(saved.uri);
      setUploadResult(null);
    } catch (err) {
      console.log(err);
      Alert.alert(
        "An error occurred",
        "Could not prepare photo please try another",
      );
    }
  }

  async function pickImage() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
    });
    if (result.canceled) return;
    await preparePhoto(result.assets[0].uri);
  }

  async function takePhoto() {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (permission.granted === false) {
      Alert.alert(
        "Camera Access Denied",
        "Please allow access to camera from your phone's settings to take a photo",
      );
      return;
    }
    const result = await ImagePicker.launchCameraAsync();
    if (result.canceled) return;
    await preparePhoto(result.assets[0].uri);
  }

  async function uploadPhoto() {
    if (!photo) return;
    setUploading(true);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), requestTimeout);
    try {
      const response = await fetch(`${server}/photos`, {
        method: "POST",
        headers: { "Content-Type": "image/jpeg" },
        body: new File(photo),
        signal: controller.signal,
      });
      if (response.status === 429) {
        const data = await response.json();
        Alert.alert("An error occurred", data.error);
        return;
      }
      if (!response.ok) {
        throw new Error(`Server responded with ${response.status}`);
      }
      const data = await response.json();
      setUploadResult(data.answer);
    } catch (err) {
      console.log(err);
      Alert.alert("An error occurred", "Failed to upload photo");
    } finally {
      clearTimeout(timer);
      setUploading(false);
    }
  }

  useEffect(() => {
    async function getBackend() {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), requestTimeout);

      try {
        const response = await fetch(`${server}/health`, {
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error(`Server responded with ${response.status}`);
        }
        const data = await response.json();
        setBackend(data.status);
      } catch (err) {
        console.log(err);
        setError("failed to load backend server");
      } finally {
        clearTimeout(timer);
        setLoading(false);
      }
    }

    getBackend();
  }, []);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text>hey look bugs!</Text>
      <Text>
        Backend:{" "}
        {loading ? "Rousing the robots please give them a minute" : error ? error : backend}
      </Text>
      <Button title="Choose Image" onPress={pickImage} />
      <Button title="Take a new photo" onPress={takePhoto} />
      {photo && (
        <>
          <Image source={{ uri: photo }} style={{ width: 300, height: 300 }} />
          <Button
            title={uploading ? "Scanning..." : "Upload Photo"}
            onPress={uploadPhoto}
            disabled={uploading}
          />

          {uploadResult && <BugResults result={uploadResult} />}
        </>
      )}
      <Button
        title={showHistory ? "Hide history" : "Show history"}
        onPress={() => setShowHistory(!showHistory)}
      />
      {showHistory && <Bugs />}
      <StatusBar style="auto" />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    paddingVertical: 12,
    backgroundColor: "#90b1f7",
    alignItems: "center",
    justifyContent: "center",
  },
});
