import { useEffect, useState } from "react";
import {
  Text,
  View,
  Alert,
  Button,
  Pressable,
  StyleSheet,
  Image,
} from "react-native";
import { server, requestTimeout } from "./config";
import BugResults, { confidenceLabels, type BugResult } from "./BugResults";

type History = {
  id: number;
  common_name: string;
  confidence: "high" | "medium" | "low";
  created_at: string;
  photoUrl: string | null;
};

export default function Bugs() {
  const [items, setItems] = useState<History[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<BugResult | null>(null);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), requestTimeout);
      try {
        const response = await fetch(`${server}/history`, {
          signal: controller.signal,
        });
        if (!response.ok)
          throw new Error(`Server responded with ${response.status}`);
        const data = await response.json();
        setItems(data.history);
      } catch (err) {
        console.log(err);
        setError("Could not load history");
      } finally {
        setLoading(false);
        clearTimeout(timer);
      }
    }
    load();
  }, []);

  async function openHistory(id: number) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), requestTimeout);
    try {
      const response = await fetch(`${server}/history/${id}`, {
        signal: controller.signal,
      });
      if (!response.ok)
        throw new Error(`Server responded with ${response.status}`);
      const data = await response.json();
      setSelected(data.result);
      setPhotoUrl(data.photoUrl);
    } catch (err) {
      console.log(err);
      Alert.alert("An error occurred", "Could not open that bug");
    } finally {
      clearTimeout(timer);
    }
  }

  if (loading) return <Text>Loading your recent bugs...</Text>;
  if (error) return <Text>{error}</Text>;
  if (items.length === 0) return <Text>No bugs yet.</Text>;
  if (selected) {
    return (
      <View>
        <Button title="Back to list" onPress={() => setSelected(null)} />
        {photoUrl && <Image source={{ uri: photoUrl }} style={styles.photo} />}
        <BugResults result={selected} />
      </View>
    );
  }

  return (
    <View>
      {items.map((item) => (
        <Pressable
          key={item.id}
          onPress={() => openHistory(item.id)}
          style={styles.card}
        >
          {item.photoUrl && <Image source={{ uri: item.photoUrl }} style={styles.thumbnail} />}
          <Text style={styles.commonName}>
            {item.common_name} ({confidenceLabels[item.confidence]})
          </Text>
          <Text>{new Date(item.created_at).toLocaleDateString()}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 12,
    marginBottom: 8,
    borderRadius: 8,
    backgroundColor: "#f2f2f2",
  },
  commonName: { fontSize: 18, fontWeight: "bold", textAlign: "center" },
  photo: { width: 300, height: 300, alignSelf: "center", borderRadius: 8 },
  thumbnail: { width: 80, height: 80, alignSelf: "center", borderRadius: 4 }
});
