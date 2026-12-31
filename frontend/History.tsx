import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import { server } from "./config";
import { confidenceLabels } from "./BugResults";

type History = {
  id: number;
  common_name: string;
  confidence: "high" | "medium" | "low";
  created_at: string;
};

export default function Bugs() {
  const [items, setItems] = useState<History[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const response = await fetch(`${server}/history`);
        if (!response.ok)
          throw new Error(`Server responded with ${response.status}`);
        const data = await response.json();
        setItems(data.history);
      } catch (err) {
        console.log(err);
        setError("Could not load history");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) return <Text>Loading your recent bugs...</Text>;
  if (error) return <Text>{error}</Text>;
  if (items.length === 0) return <Text>No bugs yet.</Text>;

  return (
    <View>
      {items.map((item) => (
        <View key={item.id}>
          <Text>{item.common_name} ({confidenceLabels[item.confidence]})</Text>
          <Text>{new Date(item.created_at).toLocaleDateString()}</Text>
        </View>
      ))}
    </View>
  );
}
