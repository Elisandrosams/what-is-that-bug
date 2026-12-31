import { Text, View } from "react-native";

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
        return <Text>Can't find a bug in the photo please retake or upload another photo.</Text>
    }

    const notSure = result.matches[0].confidence === "low";

    return (
        <View>
            <Text>{notSure ? "Hmmm I'm not sure, but it could be:" : "This looks like:"}</Text>
            {result.matches.map((match) => (
                <Text key={match.commonName}>{match.commonName} ({match.confidence})</Text>
            ))}
            <Text>What I noticed:</Text>
            {result.features.map((feature) => (
                <Text key={feature}>• {feature}</Text>
            ))}
        </View>
    )
}