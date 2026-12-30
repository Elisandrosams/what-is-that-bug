import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { StyleSheet, Text, View, Button, Image, Alert } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";

const server = "http://192.168.0.42:3000/health";

export default function App() {
  const [loading, setLoading] = useState(true);
  const [backend, setBackend] = useState("");
  const [error, setError] = useState("");
  const [photo, setPhoto] = useState<string | null>(null);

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

  useEffect(() => {
    async function getBackend() {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 5000);

      try {
        const response = await fetch(server, { signal: controller.signal });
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
    <View style={styles.container}>
      <Text>hey look bugs!</Text>
      <Text>
        Backend: {loading ? "checking status" : error ? error : backend}
      </Text>
      <Button title="Choose Image" onPress={pickImage} />
      <Button title="Take a new photo" onPress={takePhoto} />
      {photo && (
        <Image source={{ uri: photo }} style={{ width: 300, height: 300 }} />
      )}
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
});
