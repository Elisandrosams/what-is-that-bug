import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

const server = "http://192.168.0.42:3000/health";

export default function App() {
  const [loading, setLoading] = useState(true);
  const [backend, setBackend] = useState("");
  const [error, setError] = useState("");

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
      <Text>Backend: {loading ? "checking status" : error ? error : backend}</Text>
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
