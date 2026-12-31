import { Text, View, StyleSheet } from "react-native";

export type BugResult = {
  bugFound: boolean;
  features: string[];
  matches: {
    commonName: string;
    scientificName: string;
    fictionalSource: string | null;
    confidence: "high" | "medium" | "low";
  }[];
};

export default function BugResults({ result }: { result: BugResult }) {
  if (!result.bugFound || result.matches.length === 0) {
    return (
      <Text>
        Can't find a bug in the photo please retake or upload another photo.
      </Text>
    );
  }

  const notSure = result.matches[0].confidence === "low";

  return (
    <View>
      <Text style={styles.heading}>
        {notSure ? "Hmmm I'm not sure, but it could be:" : "This looks like:"}
      </Text>
      {result.matches.map((match) => (
        <View key={match.commonName} style={styles.card}>
          <Text style={styles.commonName}>
            {match.commonName} ({match.confidence})
          </Text>
          <Text style={styles.scientificName}>{match.scientificName}</Text>
          {match.fictionalSource && <Text>From: {match.fictionalSource}</Text>}
        </View>
      ))}
      <View style={styles.card}>
        <Text style={styles.heading}>What I noticed:</Text>
        {result.features.map((feature) => (
          <Text key={feature}>• {feature}</Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  heading: { fontSize: 16, fontWeight: "bold", marginBottom: 4 },
  card: {
    padding: 12,
    marginBottom: 8,
    borderRadius: 8,
    backgroundColor: "#f2f2f2",
  },
  commonName: { fontSize: 18, fontWeight: "bold" },
  scientificName: { fontStyle: "italic" },
});
